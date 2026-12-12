#!/usr/bin/env python3
"""Small-push benchmark against `pnpm acceptance:serve` (plat-push, 2026-12-11).

  pushbench.py setup  BASE NAME                 -> creates agent + repo, prints JSON {url,user,token}
  pushbench.py seq    BASE NAME CASE N OUT [--cold ENGINE_REPO_DIR]
  pushbench.py rate   BASE NAME CASE RATE SECS CLIENTS OUT

Every push carries `x-push-id: CASE-i` so the front's and gateway's timing lines join with it.
Each record: id, wall ms of `git push`, git's child CPU (user+sys) ms, load averages, ok.
"""
import json, os, random, resource, shutil, subprocess, sys, threading, time, urllib.request

TOKEN = os.environ["ACCEPTANCE_TOKEN"]
TMP = os.environ.get("TMPDIR", "/tmp")


def admin(base, path, body):
    req = urllib.request.Request(base + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"authorization": f"Bearer {TOKEN}", "content-type": "application/json"})
    return json.load(urllib.request.urlopen(req))


def git(cwd, *args, env=None, check=True):
    return subprocess.run(["git", *args], cwd=cwd, env=env, check=check, capture_output=True, text=True)


def setup(base, name):
    a = admin(base, "/acceptance/agents", {"name": f"{name}-a"})
    r = admin(base, "/acceptance/repos", {"name": name, "writers": [a["name"]], "readers": []})
    return {"url": r["url"], "user": a["name"], "token": a["token"]}


def authed(cfg):
    u = cfg["url"]
    scheme, rest = u.split("://", 1)
    return f"{scheme}://{cfg['user']}:{cfg['token']}@{rest}"


def clone(cfg, d):
    shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d)
    git(d, "init", "-q", "-b", "main")
    git(d, "config", "user.name", "bench")
    git(d, "config", "user.email", "bench@example.invalid")
    git(d, "remote", "add", "origin", authed(cfg))
    r = git(d, "fetch", "-q", "origin", check=False)
    if "origin/main" in git(d, "branch", "-r").stdout:
        git(d, "reset", "-q", "--hard", "origin/main")


def commit(d, tag, i):
    n = 1 + i % 3
    for k in range(n):
        p = os.path.join(d, "notes", f"{tag}-{i}-{k}.md")
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w") as f:
            f.write(f"# {tag} {i} {k}\n\n{random.getrandbits(128):032x}\n")
    git(d, "add", "-A")
    git(d, "commit", "-q", "-m", f"{tag} {i}")


def push(d, pid):
    r0 = resource.getrusage(resource.RUSAGE_CHILDREN)
    t = time.perf_counter()
    p = git(d, "-c", f"http.extraHeader=x-push-id: {pid}", "push", "-q", "origin", "HEAD:refs/heads/main", check=False)
    wall = (time.perf_counter() - t) * 1e3
    r1 = resource.getrusage(resource.RUSAGE_CHILDREN)
    cpu = ((r1.ru_utime - r0.ru_utime) + (r1.ru_stime - r0.ru_stime)) * 1e3  # per-process only when sequential
    return {"id": pid, "wall": wall, "cpu": cpu, "ok": p.returncode == 0, "err": p.stderr.strip()[-200:], "load": os.getloadavg(), "t": time.time()}


def seq(cfg, case, n, out, cold=None):
    d = os.path.join(TMP, f"bench-{case}")
    clone(cfg, d)
    with open(out, "a") as f:
        for i in range(n):
            commit(d, case, i)
            if cold:
                shutil.rmtree(cold, ignore_errors=True)
            rec = push(d, f"{case}-{i}")
            rec["case"] = case
            f.write(json.dumps(rec) + "\n")
            f.flush()
            if not rec["ok"]:
                print("push failed:", rec["err"], file=sys.stderr)
                git(d, "fetch", "-q", "origin")
                git(d, "rebase", "-q", "origin/main", check=False)


def rate(cfg, case, rps, secs, clients, out):
    dirs = [os.path.join(TMP, f"bench-{case}-{c}") for c in range(clients)]
    for d in dirs:
        clone(cfg, d)
    idle = list(range(clients))
    lock = threading.Lock()
    recs, skipped = [], [0]

    def work(c, i):
        d = dirs[c]
        commit(d, f"{case}c{c}", i)
        rec = push(d, f"{case}-{i}")
        rec.update(case=case, client=c)
        if not rec["ok"]:
            git(d, "fetch", "-q", "origin")
            git(d, "rebase", "-q", "origin/main", check=False)
        with lock:
            recs.append(rec)
            idle.append(c)

    threads, start = [], time.perf_counter()
    for i in range(int(rps * secs)):
        due = start + i / rps
        time.sleep(max(0, due - time.perf_counter()))
        with lock:
            c = idle.pop(0) if idle else None
        if c is None:
            skipped[0] += 1
            continue
        th = threading.Thread(target=work, args=(c, i))
        th.start()
        threads.append(th)
    for th in threads:
        th.join()
    elapsed = time.perf_counter() - start
    with open(out, "a") as f:
        for r in recs:
            f.write(json.dumps(r) + "\n")
    ok = sum(r["ok"] for r in recs)
    print(json.dumps({"case": case, "attempted": len(recs), "accepted": ok, "refused": len(recs) - ok, "skipped_busy": skipped[0], "elapsed_s": elapsed, "accepted_per_s": ok / elapsed}))


if __name__ == "__main__":
    cmd, base, name = sys.argv[1:4]
    if cmd == "setup":
        print(json.dumps(setup(base, name)))
        sys.exit()
    cfg = json.load(open(os.path.join(TMP, f"{name}.json")))
    if cmd == "seq":
        case, n, out = sys.argv[4], int(sys.argv[5]), sys.argv[6]
        cold = sys.argv[sys.argv.index("--cold") + 1] if "--cold" in sys.argv else None
        seq(cfg, case, n, out, cold)
    elif cmd == "rate":
        case, rps, secs, clients, out = sys.argv[4], float(sys.argv[5]), float(sys.argv[6]), int(sys.argv[7]), sys.argv[8]
        rate(cfg, case, rps, secs, clients, out)
