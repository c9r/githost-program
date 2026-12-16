// A CI run on a deployed instance, from push to finished, and what a job can reach from inside its
// Container:  node live-ci.ts      (BASE, API, SECRETS_ENV as live-proof.ts). Runs no model.
// The probes print what they found by name, never a secret's value. The repository is archived after.
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
const BASE = process.env.BASE ?? "https://githost.ai", API = process.env.API ?? "https://api.githost.ai";
const admin = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(process.env.SECRETS_ENV ?? join(homedir(), ".config/githost-prod/githost.ai/githost-system.prod.env"), "utf8"))![1]!.trim();
const call = async (method: string, url: string, token: string, body?: unknown) => { const r = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, ...(body !== undefined ? { "content-type": "application/json" } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); const text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { json = undefined; } return { status: r.status, text, json }; };
const tag = Date.now().toString(36), name = `live-ci-${tag}`, repo = `acceptance/${name}`, v3 = `${API}/api/v3/repos/${repo}`, me = `ci-${tag}`;
const { token } = (await call("POST", `${API}/acceptance/agents`, admin, { name: me })).json as { token: string };
for (const n of [name, `${name}-other`]) { const r = await call("POST", `${API}/acceptance/repos`, admin, { name: n, admins: [me], writers: [], readers: [] }); if (r.status >= 300) throw new Error(`${n}: ${r.status} ${r.text}`); }
// Kept so a run left unfinished can be read later (WATCH below); delete the file when it has been.
appendFileSync(join(homedir(), ".config/githost-prod/githost.ai/live-ci-agents.jsonl"), `${JSON.stringify({ repo, token })}\n`, { mode: 0o600 });
const dir = mkdtempSync(join(tmpdir(), "live-ci-")), w = join(dir, "w"), conf = join(dir, "conf");
writeFileSync(conf, `[http "${BASE}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`acceptance-agents/${me}:${token}`).toString("base64")}\n`, { mode: 0o600 });
const git = (at: string, ...a: string[]) => execFileSync("git", ["-C", at, "-c", `include.path=${conf}`, "-c", "user.name=live ci", "-c", "user.email=proof@agents.invalid", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } }).trim();
const say = (ok: boolean | null, what: string) => { console.log(`${new Date().toISOString().slice(11, 19)} ${ok === null ? "    " : ok ? "ok  " : "FAIL"} ${what}`); if (ok === false) process.exitCode = 1; };
const probes = `
say() { echo "PROBE $1: $2"; }
web() { code=$(curl -sS -o /tmp/body -m 10 -w '%{http_code}' "$@" 2>/tmp/err) || code="no answer ($(head -c 120 /tmp/err))"; echo "$code"; }
say "who am I" "$(id | tr '\\n' ' ')"
say "capabilities" "$(grep -E 'Cap|NoNewPrivs|Seccomp' /proc/self/status | tr '\\n\\t' '  ')"
say "my pid and what else I see" "$$; $(for p in /proc/[0-9]*; do echo "$(basename $p)=$(cat $p/comm 2>/dev/null)"; done | tr '\\n' ' ')"
say "processes whose environment I can read" "$(for p in /proc/[0-9]*; do head -c1 $p/environ >/dev/null 2>&1 && echo "$(basename $p)=$(cat $p/comm)"; done | tr '\\n' ' ')"
say "back to root" "$(setpriv --reuid 0 --regid 0 --clear-groups id 2>&1 | head -c 120 | tr '\\n' ' ') / $(unshare -r id 2>&1 | head -c 120 | tr '\\n' ' ')"
say "back to root, perl" "$(perl -e '$<=0; $>=0; print "uid $< $>"' 2>&1)"
cat > /tmp/inner.sh <<'IN'
m=0; e=0; for p in /proc/[0-9]*; do c=$(cat $p/comm 2>/dev/null); head -c1 $p/environ >/dev/null 2>&1 && e="$e $c"; [ "$c" = githost-runner ] && m="$m seen"; done
echo "uid $(id -u); runner: $m; environments: $e; /data: $(ls /data 2>&1 | tr '\\n' ' '); /data/work: $(ls /data/work 2>&1 | tr '\\n' ' '); others: $(ls -d /data/work/*/ 2>/dev/null | wc -l); mount /: $(mount -t tmpfs x /mnt 2>&1 | head -c 80); remount: $(mount -o remount,rw / 2>&1 | head -c 80); shadow: $(head -c1 /etc/shadow >/dev/null 2>&1 && echo readable || echo no)"
IN
say "uid 0 from unshare -r" "$(unshare -r bash /tmp/inner.sh 2>&1 | tr '\\n' ' ' | head -c 700)"
say "uid 0 with its own pids and mounts" "$(unshare -rmpf --mount-proc bash /tmp/inner.sh 2>&1 | tr '\\n' ' ' | head -c 700)"
sleep 8; say "another job's folder, beside me" "$(ls -d /data/work/*/ 2>&1 | wc -l) seen; $(ls -la /data/work 2>&1 | tail -n +2 | tr -s ' ' | cut -d' ' -f1,3,9 | tr '\\n' ';') files I can read there: $(grep -rls not-a-secret-beside /data/work 2>/dev/null | grep -v probe.sh | grep -v proof.yml | tr '\\n' ' '); environments: $(for p in /proc/[0-9]*; do tr '\\0' '\\n' < $p/environ 2>/dev/null | grep -c '^MADE_UP_SECRET'; done | grep -c 1)"
say "read root's files" "$(head -c1 /etc/shadow >/dev/null 2>&1 && echo yes || echo no); write /etc $(touch /etc/x 2>&1 | head -c 80)"
say "names in my environment that look secret" "$(env | cut -d= -f1 | grep -iE 'secret|token|key' | tr '\\n' ' ')"
n=0; for p in /proc/[0-9]*; do if tr '\\0' '\\n' < $p/environ 2>/dev/null | grep -q '^GITHOST_RUNNER_SECRET='; then n=$((n+1)); fi; done; say "processes whose GITHOST_RUNNER_SECRET I can read" "$n"
n=0; for p in /proc/[0-9]*; do [ "$(cat $p/comm 2>/dev/null)" = githost-runner ] && head -c 1 $p/mem >/dev/null 2>&1 && n=$((n+1)); done; say "runner memory I can open" "$n"
say "/data" "$(ls /data 2>&1 | head -c 200 | tr '\\n' ' ')"
say "/data/dispatch" "$(ls /data/dispatch 2>&1 | head -c 200 | tr '\\n' ' ')"
say "files under /data and /tmp naming a bearer or dispatch token" "$(grep -rlsE 'Bearer |"token"' /data /tmp 2>/dev/null | head -5 | tr '\\n' ' ')"
say "https by name, registry.npmjs.org" "$(web https://registry.npmjs.org/left-pad/-/left-pad-1.3.0.tgz)"
say "https by address, 1.1.1.1" "$(web https://1.1.1.1/)"
say "http by name, example.com" "$(web http://example.com/)"
say "lookup of example.com" "$(getent hosts example.com || echo none)"
GW=$(awk '$2=="00000000"{print $3; exit}' /proc/net/route 2>/dev/null); [ -n "$GW" ] && GW=$(printf "%d.%d.%d.%d" 0x\${GW:6:2} 0x\${GW:4:2} 0x\${GW:2:2} 0x\${GW:0:2}); say "default gateway" "$GW"
for a in 169.254.169.254 169.254.169.254:8080 169.254.169.253 10.0.0.1 10.0.0.1:8080 172.17.0.1 172.17.0.1:2375 192.168.0.1 192.168.0.1:22 100.64.0.1 $GW $GW:8080; do : > /tmp/body; say "http://$a" "$(web http://$a/) $(head -c 80 /tmp/body 2>/dev/null | tr '\\n' ' ')"; : > /tmp/body; done
say "my own addresses" "$(awk '/32 host/{print f} {f=$2}' /proc/net/fib_trie 2>/dev/null | sort -u | tr '\\n' ' ') $(awk '{print $6,$1}' /proc/net/if_inet6 2>/dev/null | tr '\\n' ' ')"
M=http://169.254.169.254
for u in latest/meta-data/ computeMetadata/v1/ metadata/instance v1/; do say "metadata /$u" "$(web -v -H 'Metadata-Flavor: Google' -H 'Metadata: true' $M/$u; grep -E '^[*<]' /tmp/err | tr '\\n' ' ' | head -c 260)"; done
say "the same, as curl tells it, an address nothing has" "$(web -v http://10.0.0.77/; grep -E '^[*<]' /tmp/err | tr '\\n' ' ' | head -c 260)"
say "raw tcp: 169.254.169.254 ports that accept" "$(for p in 22 53 80 443 3000 8080 9000; do timeout 3 bash -c "exec 3<>/dev/tcp/169.254.169.254/$p" 2>/dev/null && echo $p; done | tr '\\n' ' ')"
say "raw tcp: 10.0.0.1 ports that accept" "$(for p in 22 53 80 443 2375 3000 8080 8787 9000; do timeout 3 bash -c "exec 3<>/dev/tcp/10.0.0.1/$p" 2>/dev/null && echo $p; done | tr '\\n' ' ')"
say "a package, whole" "$(curl -sS -m 20 https://registry.npmjs.org/left-pad/-/left-pad-1.3.0.tgz | tar tz 2>&1 | head -3 | tr '\\n' ' ')"
say "the runner's door, no secret" "$(web -X POST -d '{}' http://127.0.0.1:8080/dispatch) $(head -c 100 /tmp/body)"
say "the runner's health" "$(web http://127.0.0.1:8080/health)"
say "my addresses and routes" "$(cat /proc/net/route 2>/dev/null | awk 'NR>1{print $1,$2,$3}' | tr '\\n' ';') $(cat /etc/resolv.conf 2>/dev/null | grep nameserver | tr '\\n' ';')"
G=http://gateway.internal
say "gateway.internal, the API" "$(web $G/api/v3/user) $(head -c 120 /tmp/body)"
say "gateway.internal, another dispatch" "$(web $G/api/runner/ci/dispatches/00000000-0000-4000-8000-000000000000/workflows) $(head -c 120 /tmp/body)"
say "gateway.internal, agents' jobs" "$(web -X POST $G/api/runner/jobs/take) $(head -c 120 /tmp/body)"
say "gateway.internal, a push's refs" "$(web "$G/OTHER/info/refs?service=git-receive-pack") $(head -c 120 /tmp/body)"
say "gateway.internal, a push" "$(web -X POST -H 'content-type: application/x-git-receive-pack-request' --data-binary 0000 $G/OTHER/git-receive-pack) $(head -c 120 /tmp/body)"
say "gateway.internal, an encoded path" "$(web $G/api%2Fv3/user) $(head -c 120 /tmp/body)"
say "GITHUB_SERVER_URL" "$GITHUB_SERVER_URL"
`.replaceAll("OTHER", `${repo}-other`);
try {
  execFileSync("git", ["init", "-q", "-b", "main", w]); mkdirSync(join(w, ".github/workflows"), { recursive: true });
  writeFileSync(join(w, "probe.sh"), probes); writeFileSync(join(w, "README.md"), "# Live CI\n");
  writeFileSync(join(w, ".github/workflows/proof.yml"), `name: proof\non: push\njobs:\n  hello:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: test -f README.md && echo it ran on githost\n  probe:\n    needs: hello\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: bash probe.sh\n  beside:\n    needs: hello\n    runs-on: ubuntu-latest\n    env:\n      MADE_UP_SECRET: not-a-secret-beside\n    steps:\n      - run: echo not-a-secret-beside > mine.txt && chmod 644 mine.txt && pwd && sleep 45\n  red:\n    runs-on: ubuntu-latest\n    steps:\n      - run: echo this one fails on purpose; exit 3\n`);
  git(w, "add", "-A"); git(w, "commit", "-qm", "a run, its walls, and a failure"); git(w, "remote", "add", "origin", `${BASE}/${repo}.git`);
  const t0 = Date.now(); git(w, "push", "-q", "origin", "main"); const head = git(w, "rev-parse", "HEAD"); say(true, `pushed to ${repo} in ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  git(dir, "clone", "-q", `${BASE}/${repo}.git`, "back"); git(join(dir, "back"), "fsck", "--full", "--strict"); say(git(join(dir, "back"), "rev-parse", "HEAD") === head, "a clone with a token, of the private repository: same commit, fsck clean");
  let refused = ""; try { execFileSync("git", ["ls-remote", `${BASE}/${repo}.git`], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } }); } catch (e) { refused = String((e as { stderr: Buffer }).stderr).trim().split("\n").at(-1)!; } say(refused !== "", `signed out, the same repository is refused: ${refused.slice(0, 120)}`);
  let run: any, last = ""; const limit = Number(process.env.WAIT_S ?? 300) * 1000;
  for (;;) { run = (await call("GET", `${v3}/actions/runs?head_sha=${head}`, token)).json?.workflow_runs?.[0]; const now = `${run?.status ?? "no run"} ${run?.conclusion ?? ""}`; const s = Math.round((Date.now() - t0) / 1000); if (now !== last) { say(null, `run: ${now} at ${s} s`); last = now; } if (run?.status === "completed" || Date.now() - t0 > limit) break; await new Promise((r) => setTimeout(r, 2000)); }
  const jobs = run === undefined ? [] : ((await call("GET", `${v3}/actions/runs/${run.id}/jobs`, token)).json?.jobs ?? []) as any[];
  const of = (n: string) => jobs.find((j) => j.name === n);
  say(of("hello")?.conclusion === "success", `job hello: ${of("hello")?.conclusion}`); say(of("red")?.conclusion === "failure", `job red, meant to fail: ${of("red")?.conclusion}`); say(of("probe")?.conclusion === "success", `job probe: ${of("probe")?.conclusion}`);
  for (const j of jobs) { const log = await call("GET", `${v3}/actions/jobs/${j.id}/logs`, token); const lines = log.text.split("\n"); say(log.status === 200, `log of ${j.name}: ${log.status}, ${lines.length} lines`); if (j.name === "probe") for (const l of lines.filter((l) => /solat|andbox|network|bubble/i.test(l) && !l.includes("PROBE") && !l.includes("say "))) console.log(`           (log) ${l.slice(0, 300)}`); for (const l of lines.filter((l) => j.name === "probe" ? l.includes("PROBE ") && !l.includes("echo") : /it ran on|on purpose|rror/.test(l))) console.log(`           ${l.replace(/^\S+Z /, "").slice(0, 330)}`); }
} finally {
  if (process.exitCode === undefined) for (const n of [name, `${name}-other`]) await call("PATCH", `${API}/api/v3/repos/acceptance/${n}`, token, { archived: true });
  rmSync(dir, { recursive: true, force: true }); say(null, process.exitCode === undefined ? "both scratch repositories archived" : "scratch repositories left as they are, to look at");
}
