#!/usr/bin/env python3
"""CPU seconds the whole serve tree (serve, wrangler, workerd, engine) spends from start to
stop, with or without one stock `git push` of <src>; load-independent, unlike wall time.
   python3 cpu.py <githost-dir> idle|push [<src-repo>]"""
import json, os, random, resource, signal, subprocess, sys, time, urllib.request
root, mode = sys.argv[1], sys.argv[2]
src = sys.argv[3] if len(sys.argv) > 3 else None
port, tok = int(os.environ.get("PORT") or random.randint(30000, 50000)), f"cpu{random.randint(0, 1 << 30)}"
env = {**os.environ, "PORT": str(port), "ACCEPTANCE_TOKEN": tok}
log = open(os.path.join(os.environ["TMPDIR"], "pp", f"cpu-{mode}.log"), "w")
p = subprocess.Popen(["node", "scripts/serve.mjs"], cwd=root, env=env, stdout=subprocess.PIPE, stderr=log, text=True)
for line in p.stdout:
    if "ready" in line:
        break
def admin(path, body):
    r = urllib.request.Request(f"http://127.0.0.1:{port}/acceptance/{path}", json.dumps(body).encode(), {"authorization": f"Bearer {tok}", "content-type": "application/json"})
    return json.load(urllib.request.urlopen(r))
time.sleep(3)
wall = None
if mode == "push":
    a = admin("agents", {"name": "w"})
    admin("repos", {"name": "c1", "writers": ["w"], "readers": []})
    t = time.time()
    subprocess.run(["git", "push", "-q", f"http://w:{a['token']}@127.0.0.1:{os.environ.get('VIA', port)}/c1.git", "main"], cwd=src, env={**os.environ, "GIT_CONFIG_GLOBAL": "/dev/null", "GIT_CONFIG_NOSYSTEM": "1"}, check=False, stderr=subprocess.DEVNULL)
    wall = time.time() - t
time.sleep(3)
p.send_signal(signal.SIGTERM)
p.wait()
ru = resource.getrusage(resource.RUSAGE_CHILDREN)
load = os.getloadavg()[0]
print(f"{mode}: serve tree cpu user {ru.ru_utime:.1f} s + sys {ru.ru_stime:.1f} s = {ru.ru_utime + ru.ru_stime:.1f} s" + (f"; push wall {wall:.1f} s" if wall else "") + f"; load {load:.0f}")
