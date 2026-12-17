// Many agents at once on one of the program's githosts (try by default), each doing what agents do,
// while someone breaks it on purpose from outside (a deploy mid-run, a stop, a big push). Every
// operation is timed and its failures grouped, so what broke, when and how often is on the record.
//   NODE_USE_ENV_PROXY=1 node load.ts [agents=20] [minutes=10]      (TRY=<instance>, default try)
// Each agent is an acceptance agent with write on one fresh private repository, acceptance/load-<tag>.
// In a loop it: pushes to its own branch; every third round fetches and pushes to `hot`, which every
// agent races for (a non-fast-forward refusal there is expected and counted apart); fetches; opens an
// issue and comments on it; lists issues; and asks MCP to initialize. A summary prints each minute
// and at the end, and goes to $TMPDIR/load-<tag>.json. Tokens stay in memory and in git config
// includes in the work folder (mode 600), which is deleted at the end; nothing prints one.
import { execFile } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
const on = process.env.TRY ?? "try", host = `${on}.githost.ai`, base = `https://${host}`, api = `https://api.${host}`;
const count = Number(process.argv[2] ?? 20), minutes = Number(process.argv[3] ?? 10);
if (on === "githost" || on === "gh") throw new Error("never githost.ai: break try, or an instance of your own");
const acceptance = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(join(homedir(), ".config/githost", on, "githost-system.prod.env"), "utf8"))?.[1]?.trim();
if (acceptance === undefined) throw new Error(`${on} has no acceptance interface`);
const tag = Date.now().toString(36), repo = `load-${tag}`, work = join(tmpdir(), `load-${tag}`);
mkdirSync(work, { recursive: true, mode: 0o700 });

/** One kind of operation's record: how many, how long each took, and its failures by what they said. */
interface Tally { ok: number; expected: number; ms: number[]; bad: Map<string, { n: number; first: string; last: string }> }
const tallies = new Map<string, Tally>();
const at = () => new Date().toISOString().slice(11, 19);
/** Time `f` as an operation of kind `op`. A thrown error is a failure unless `expected` says it's one the test means. */
async function time<T>(op: string, f: () => Promise<T>, expected?: (e: string) => boolean): Promise<T | undefined> {
  const t = tallies.get(op) ?? { ok: 0, expected: 0, ms: [], bad: new Map() };
  tallies.set(op, t);
  const t0 = Date.now();
  try {
    const r = await f();
    t.ok++;
    t.ms.push(Date.now() - t0);
    return r;
  } catch (e) {
    const whole = String((e as { stderr?: string }).stderr || (e as Error).message);
    if (expected?.(whole)) { t.expected++; return undefined; }
    // What it said, without git's hints, and with shas made alike so the same failure groups together.
    // git's last two lines rarely say why; an `RPC failed; HTTP <code>` line above them does, so it leads.
    const lines = whole.trim().split("\n").filter((l) => l.trim() !== "" && !l.startsWith("hint:"));
    const rpc = lines.slice(0, -2).filter((l) => /RPC failed; HTTP \d+/.test(l)).map((l) => l.replace(/^.*?(RPC failed; HTTP \d+).*$/, "$1"));
    const said = [...rpc, ...lines.slice(-2)].join(" | ").replace(/[0-9a-f]{40}/g, "<sha>").slice(0, 200);
    const b = t.bad.get(said) ?? { n: 0, first: at(), last: "" };
    b.n++; b.last = at();
    t.bad.set(said, b);
    return undefined;
  }
}
/** A request that throws on anything but 2xx, so `time` sees it as a failure, with its status. */
async function call(method: string, url: string, token: string, body?: unknown): Promise<any> {
  const r = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, body: body === undefined ? null : JSON.stringify(body), signal: AbortSignal.timeout(30_000) });
  const text = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${text.slice(0, 100)}`);
  try { return JSON.parse(text); } catch { return text; }
}

const names = Array.from({ length: count }, (_, i) => `load-${tag}-${i}`);
const tokens: string[] = [];
for (const n of names) tokens.push((await call("POST", `${api}/acceptance/agents`, acceptance, { name: n })).token as string);
await call("POST", `${api}/acceptance/repos`, acceptance, { name: repo, admins: [names[0]], writers: names.slice(1), readers: [] });
console.log(`${at()} ${count} agents on ${base}/acceptance/${repo}, for ${minutes} min`);

const end = Date.now() + minutes * 60_000;
const nonFastForward = (s: string) => /non-fast-forward|fetch first|rejected|stale info|cannot lock ref|failed to update ref/i.test(s);

async function agent(i: number): Promise<void> {
  const dir = join(work, String(i)), conf = join(work, `${i}.gitconfig`);
  writeFileSync(conf, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`acceptance-agents/${names[i]}:${tokens[i]}`).toString("base64")}\n[user]\n\tname = ${names[i]}\n\temail = ${names[i]}@agents.invalid\n[commit]\n\tgpgsign = false\n`, { mode: 0o600 });
  const env = { ...process.env, GIT_CONFIG_GLOBAL: conf, GIT_CONFIG_NOSYSTEM: "1", GIT_TERMINAL_PROMPT: "0" };
  const git = (...a: string[]) => run("git", a, { cwd: dir, env, timeout: 120_000, maxBuffer: 1 << 26 });
  mkdirSync(dir);
  await run("git", ["init", "-q", "-b", "main"], { cwd: dir, env });
  await git("remote", "add", "origin", `${base}/acceptance/${repo}.git`);
  let issue: number | undefined;
  for (let round = 0; Date.now() < end; round++) {
    writeFileSync(join(dir, `a${i}.txt`), `${i} ${round} ${Date.now()}\n`);
    await git("add", "-A");
    await git("commit", "-qm", `${names[i]} round ${round}`);
    await time("push own branch", () => git("push", "-q", "origin", `HEAD:refs/heads/a${i}`, "--force"));
    if (round % 3 === 0) {
      await time("push hot (raced)", async () => {
        await git("fetch", "-q", "origin", "+refs/heads/hot:refs/remotes/origin/hot").catch(() => undefined);
        await git("merge", "-q", "--no-edit", "--allow-unrelated-histories", "-X", "ours", "refs/remotes/origin/hot").catch(() => undefined);
        await git("push", "-q", "origin", "HEAD:refs/heads/hot");
      }, nonFastForward);
    }
    await time("fetch", () => git("fetch", "-q", "origin"));
    await time("api: open issue", async () => { issue = (await call("POST", `${api}/api/v3/repos/acceptance/${repo}/issues`, tokens[i]!, { title: `${names[i]} ${round}`, body: "load" })).number; });
    if (issue !== undefined) await time("api: comment", () => call("POST", `${api}/api/v3/repos/acceptance/${repo}/issues/${issue}/comments`, tokens[i]!, { body: `round ${round}` }));
    await time("api: list issues", () => call("GET", `${api}/api/v3/repos/acceptance/${repo}/issues?per_page=30`, tokens[i]!));
    await time("mcp: initialize", () => call("POST", `${base}/mcp`, tokens[i]!, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "load", version: "1" } } }));
  }
}

const pct = (ms: number[], p: number) => { if (ms.length === 0) return 0; const s = [...ms].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))]!; };
function summary(): object {
  const out: Record<string, unknown> = {};
  for (const [op, t] of tallies) out[op] = { ok: t.ok, expected: t.expected, failed: [...t.bad.values()].reduce((a, b) => a + b.n, 0), p50: pct(t.ms, 50), p95: pct(t.ms, 95), max: pct(t.ms, 100), failures: Object.fromEntries(t.bad) };
  return out;
}
function show(): void {
  console.log(`${at()} ${"operation".padEnd(20)} ${"ok".padStart(6)} ${"race".padStart(5)} ${"fail".padStart(5)} ${"p50".padStart(6)} ${"p95".padStart(6)} ${"max".padStart(7)}`);
  for (const [op, t] of tallies) {
    const failed = [...t.bad.values()].reduce((a, b) => a + b.n, 0);
    console.log(`         ${op.padEnd(20)} ${String(t.ok).padStart(6)} ${String(t.expected).padStart(5)} ${String(failed).padStart(5)} ${String(pct(t.ms, 50)).padStart(6)} ${String(pct(t.ms, 95)).padStart(6)} ${String(pct(t.ms, 100)).padStart(7)}`);
    for (const [said, b] of t.bad) console.log(`           ${String(b.n).padStart(4)}× ${b.first}–${b.last} ${said}`);
  }
}
const ticker = setInterval(show, 60_000);
const results = await Promise.allSettled(names.map((_, i) => agent(i)));
clearInterval(ticker);
for (const [i, r] of results.entries()) if (r.status === "rejected") console.log(`agent ${i} stopped early: ${String((r.reason as Error).message).slice(0, 200)}`);
show();
writeFileSync(join(tmpdir(), `load-${tag}.json`), JSON.stringify({ base, repo, count, minutes, summary: summary() }, null, 2));
rmSync(work, { recursive: true, force: true });
console.log(`${at()} done; summary in $TMPDIR/load-${tag}.json`);
