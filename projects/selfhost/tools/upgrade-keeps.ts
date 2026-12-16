// Do the credentials made before a deploy still work after it, and how long is anything refused while it runs?
//   node upgrade-keeps.ts before | during <minutes> | after      (TRY=try picks the instance)
// `before` makes: an organization, a private repository, an agent with a token, a fine-grained token, a token that
// enrolls agents, an Actions secret (made up), and a CI job that reads the secret, waits 25 minutes and reads it again.
// The person's session and full token are the operator's. Kept in ~/.config/githost/<instance>/keeps.json (600);
// prints statuses and times, never a credential. `during` asks with each every 3 s, and pushes every 10 s.
import { execFile, execFileSync } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
const on = process.env.TRY ?? "try", host = `${on}.githost.ai`, base = `https://${host}`, api = `https://api.${host}/api/v3`, folder = join(homedir(), ".config/githost", on), file = join(folder, "keeps.json");
const env = readFileSync(join(folder, "operator.env"), "utf8"), of = (k: string): string => new RegExp(`^${k}=(.+)$`, "m").exec(env)![1]!;
const call = async (method: string, url: string, token: string, body?: unknown) => { const r = await fetch(url, { method, headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream" }, body: body === undefined ? null : JSON.stringify(body), signal: AbortSignal.timeout(20_000) }); const text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { json = undefined; } return { status: r.status, text, json }; };
const say = (s: string) => console.log(`${new Date().toISOString().slice(11, 19)} ${s}`);
const must = async (what: string, r: Promise<{ status: number; text: string; json: any }>) => { const x = await r; if (x.status >= 300) throw new Error(`${what}: ${x.status} ${x.text.slice(0, 400)}`); say(`${what}: ${x.status}`); return x.json; };
/** Connect a made-up app as the operator, with PKCE, as claude.ai does: its access and refresh tokens. */
const connect = async (session: string): Promise<{ access_token: string; refresh_token: string }> => {
  const client = `https://signin.${host}`, verifier = randomBytes(32).toString("base64url"), resource = `https://mcp.${host}/mcp`, redirect = `${client}/app-callback`;
  const r = await fetch(`${base}/oauth/authorize?${new URLSearchParams({ response_type: "code", client_id: `${client}/client.json`, redirect_uri: redirect, code_challenge: createHash("sha256").update(verifier).digest("base64url"), code_challenge_method: "S256", state: "st", scope: "mcp offline_access", resource })}`, { redirect: "manual" });
  const consent = new URL(r.headers.get("location") ?? `/none-${r.status}`, base);
  const p = await fetch(consent, { method: "POST", redirect: "manual", headers: { cookie: `__Host-githost_session=${session}`, origin: base }, body: new URLSearchParams({ req: consent.searchParams.get("req") ?? "", action: "approve" }) });
  const code = new URL(p.headers.get("location") ?? "http://none/", base).searchParams.get("code");
  if (code === null) throw new Error(`app: authorize ${r.status} to ${consent.pathname}, consent ${p.status}: ${(await p.text()).slice(0, 200)}`);
  const t = await fetch(`${base}/oauth/token`, { method: "POST", body: new URLSearchParams({ grant_type: "authorization_code", code, code_verifier: verifier, client_id: `${client}/client.json`, redirect_uri: redirect, resource }) });
  if (!t.ok) throw new Error(`app: token ${t.status} ${(await t.text()).slice(0, 200)}`);
  return (await t.json()) as { access_token: string; refresh_token: string };
};
const init = async (token: string) => (await call("POST", `https://mcp.${host}/mcp`, token, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "keeps", version: "1" } } })).status;
interface Kept { org: string; repo: string; agent: string; tokens: Record<string, string>; app: { access_token: string; refresh_token: string } }
const work = mkdtempSync(join(tmpdir(), "keeps-"));
const gitArgs = (k: Kept, who: string): string[] => { const conf = join(work, `${who}.conf`); writeFileSync(conf, `[http "${base}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`x:${k.tokens[who]}`).toString("base64")}\n`, { mode: 0o600 }); return ["-c", `include.path=${conf}`, "-c", "user.name=keeps", "-c", "user.email=keeps@agents.invalid", "-c", "commit.gpgsign=false"]; };
const quiet = { encoding: "utf8" as const, env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } };
/** One question per credential: who it says it is. */
const asks = (k: Kept): Record<string, () => Promise<number>> => ({
  ...Object.fromEntries(Object.entries(k.tokens).map(([n, t]) => [`api, ${n}`, async () => (await call("GET", `${api}/repos/${k.org}/${k.repo}`, t)).status])),
  "web, session": async () => (await fetch(`${base}/${k.org}/${k.repo}`, { headers: { cookie: `__Host-githost_session=${k.tokens["session"]}` }, redirect: "manual", signal: AbortSignal.timeout(20_000) })).status,
  "mcp, agent": () => init(k.tokens["agent"]!),
  "mcp, connected app": () => init(k.app.access_token),
});
const what = process.argv[2];
if (what === "before") {
  const tag = Date.now().toString(36), org = `keeps-${tag}`, session = of("OPERATOR_SESSION"), full = of("OPERATOR_TOKEN");
  await must("organization", call("POST", `${api}/admin/organizations`, session, { login: org }));
  await must("repository", call("POST", `${api}/orgs/${org}/repos`, session, { name: "kept", private: true }));
  const grant = { permissions: { metadata: "read", contents: "write", issues: "write" }, repositories: [`${org}/kept`] };
  const enroll = (await must("a token that enrolls agents", call("POST", `${api}/user/tokens`, session, { name: `enroll-${tag}`, organization: { login: org, permissions: { agents: "write" } }, ...grant })));
  const fine = (await must("a fine-grained token", call("POST", `${api}/user/tokens`, session, { name: `fine-${tag}`, ...grant })));
  const agent = (await must("an agent, made with the enrolling token", call("POST", `${api}/orgs/${org}/agents`, enroll.token, { name: "worker", grant: { ...grant, expires_at: new Date(Date.now() + 86_400_000).toISOString() } })));
  const k: Kept = { org, repo: "kept", agent: `${org}/worker`, tokens: { session, full, enroll: enroll.token, fine: fine.token, agent: agent.token }, app: await connect(session) };
  await must("the agent, on the repository", call("PUT", `${api}/repos/${org}/kept/collaborators/${encodeURIComponent(k.agent)}`, session, { permission: "push" }));
  writeFileSync(file, JSON.stringify(k), { mode: 0o600 });
  say(`kept: ${Object.entries(k.tokens).map(([n, t]) => `${n} ${t === undefined ? "MISSING" : "yes"}`).join(", ")}`);
  const value = `made-up-${tag}`;
  const cfg = join(work, "gh"); mkdirSync(cfg);
  execFileSync("gh", ["secret", "set", "KEPT", "--repo", `${host}/${org}/kept`], { ...quiet, input: value, env: { ...quiet.env, GH_CONFIG_DIR: cfg, GH_HOST: host, GH_ENTERPRISE_TOKEN: full } }); say("a made-up Actions secret: set");
  const w = join(work, "w"); mkdirSync(join(w, ".github/workflows"), { recursive: true });
  const look = `run: test "$KEPT" = "$(printf 'made-up-%s' '${tag}')" && echo "the secret reads as it was set"\n        env: { KEPT: "\${{ secrets.KEPT }}" }`;
  writeFileSync(join(w, ".github/workflows/kept.yml"), `name: kept\non: { push: { branches: [main] }, workflow_dispatch: {} }\npermissions: { contents: write }\njobs:\n  long:\n    if: github.event_name == 'push'\n    runs-on: ubuntu-latest\n    timeout-minutes: 60\n    steps:\n      - uses: actions/checkout@v4\n      - ${look}\n      - run: for i in $(seq 1 150); do sleep 10; done\n      - run: git fetch --depth=1 origin main && git push origin HEAD:refs/heads/from-the-job\n  short:\n    if: github.event_name == 'workflow_dispatch'\n    runs-on: ubuntu-latest\n    steps:\n      - ${look}\n`);
  const g = (...a: string[]) => execFileSync("git", ["-C", w, ...gitArgs(k, "agent"), ...a], { ...quiet, stdio: ["ignore", "pipe", "pipe"] });
  g("init", "-q", "-b", "main"); g("add", "-A"); g("commit", "-qm", "kept"); 
  try { g("push", "-q", `${base}/${org}/kept.git`, "main"); say("pushed, as the agent"); } catch (e) { say(`the agent's push: ${String((e as any).stderr).trim().split("\n").slice(-3).join(" | ")}`); for (const a of ["full"]) { execFileSync("git", ["-C", w, ...gitArgs(k, a), "push", "-q", `${base}/${org}/kept.git`, "main"], { ...quiet, stdio: ["ignore", "pipe", "pipe"] }); say(`pushed, with the ${a} token`); } }
}
const k = JSON.parse(readFileSync(file, "utf8")) as Kept;
const all = async () => { for (const [n, ask] of Object.entries(asks(k))) say(`${n}: ${await ask().catch((e) => (e as Error).message)}`); };
if (what === "before" || what === "after") await all();
if (what === "after") {
  await must("the enrolling token makes another agent", call("POST", `${api}/orgs/${k.org}/agents`, k.tokens["enroll"]!, { name: `later-${Date.now().toString(36)}`, grant: { permissions: { metadata: "read" }, repositories: [`${k.org}/${k.repo}`], expires_at: new Date(Date.now() + 86_400_000).toISOString() } })).catch((e) => say((e as Error).message));
  const fresh = await fetch(`${base}/oauth/token`, { method: "POST", body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: k.app.refresh_token, client_id: `https://signin.${host}/client.json`, resource: `https://mcp.${host}/mcp` }) }); const next = (await fresh.json()) as Kept["app"]; say(`the connected app's refresh: ${fresh.status}, then mcp ${fresh.ok ? await init(next.access_token) : "not asked"}`); if (fresh.ok) writeFileSync(file, JSON.stringify({ ...k, app: next }), { mode: 0o600 });
  for (const r of (await call("GET", `${api}/repos/${k.org}/${k.repo}/actions/runs`, k.tokens["full"]!)).json?.workflow_runs ?? []) for (const j of (await call("GET", `${api}/repos/${k.org}/${k.repo}/actions/runs/${r.id}/jobs`, k.tokens["full"]!)).json?.jobs ?? []) say(`run ${r.event} ${j.name}: ${j.status} ${j.conclusion ?? ""}; ${(j.steps ?? []).map((s: any) => `${s.name.slice(0, 24)} ${s.conclusion ?? s.status}`).join(", ")}`);
  say(`a job on the new version reads the secret: ${(await call("POST", `${api}/repos/${k.org}/${k.repo}/actions/workflows/kept.yml/dispatches`, k.tokens["full"]!, { ref: "main" })).status} asked`);
}
if (what === "during") {
  const end = Date.now() + Number(process.argv[3] ?? 15) * 60_000, seen = new Map<string, { n: number; bad: [string, string][] }>();
  const note = (n: string, r: string, ok: boolean) => { const s = seen.get(n) ?? { n: 0, bad: [] }; s.n++; if (!ok) { s.bad.push([new Date().toISOString().slice(11, 19), r]); } seen.set(n, s); };
  const run = promisify(execFile), w = join(work, "c");
  await run("git", [...gitArgs(k, "full"), "clone", "-q", `${base}/${k.org}/${k.repo}.git`, w], quiet);
  const pushes = (async () => { for (let i = 0; Date.now() < end; i++) { try { await run("git", ["-C", w, ...gitArgs(k, i % 2 ? "agent" : "full"), "commit", "-q", "--allow-empty", "-m", `${i} [skip ci]`], quiet); await run("git", ["-C", w, ...gitArgs(k, i % 2 ? "agent" : "full"), "push", "-q", "origin", "HEAD:refs/heads/during"], quiet); note("push", "ok", true); } catch (e) { note("push", String((e as any).stderr).trim().split("\n").slice(-2).join(" | ").slice(0, 160), false); } await new Promise((r) => setTimeout(r, 10_000)); } })();
  await Promise.all([pushes, ...Object.entries(asks(k)).map(async ([n, ask]) => { while (Date.now() < end) { const r = await ask().catch((e) => (e as Error).name); note(n, String(r), r === 200); await new Promise((x) => setTimeout(x, 3000)); } })]);
  for (const [n, s] of seen) say(`${n}: ${s.n} asked, ${s.bad.length} refused${s.bad.length > 0 ? `, ${s.bad[0]![0]} to ${s.bad.at(-1)![0]}: ${[...new Set(s.bad.map((b) => b[1]))].slice(0, 4).join("; ")}` : ""}`);
}
rmSync(work, { recursive: true, force: true });
