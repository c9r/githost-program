// Two proofs on a deployed instance, in one private scratch repository:  node live-kept.ts
// 1. A commit forced away: a reader can't list the kept tip but can still fetch its SHA; once an admin
//    removes it, nobody can fetch or open it. Timed.
// 2. A webhook to the instance's own api host: what its delivery records (selfhost-lead's test of
//    whether a Worker's fetch to its own zone reaches the Worker).
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join } from "node:path";
const BASE = process.env.BASE ?? "https://githost.ai", API = process.env.API ?? "https://api.githost.ai";
const key = /^ACCEPTANCE_TOKEN=(.+)$/m.exec(readFileSync(process.env.SECRETS_ENV ?? join(homedir(), ".config/githost-prod/githost.ai/githost-system.prod.env"), "utf8"))![1]!.trim();
const call = async (method: string, url: string, token?: string, body?: unknown) => { const r = await fetch(url, { method, redirect: "manual", headers: { ...(token !== undefined ? { authorization: `Bearer ${token}` } : {}), ...(body !== undefined ? { "content-type": "application/json" } : {}) }, ...(body !== undefined ? { body: JSON.stringify(body) } : {}) }); const text = await r.text(); let json: any; try { json = JSON.parse(text); } catch { /* a page */ } return { status: r.status, text, json }; };
const say = (ok: boolean | null, what: string) => { console.log(`${new Date().toISOString().slice(11, 19)} ${ok === null ? "    " : ok ? "ok  " : "FAIL"} ${what}`); if (ok === false) process.exitCode = 1; };
const tag = Date.now().toString(36), repo = `acceptance/live-kept-${tag}`, v3 = `${API}/api/v3/repos/${repo}`, dir = mkdtempSync(join(tmpdir(), "live-kept-"));
const who = async (name: string) => { const token = (await call("POST", `${API}/acceptance/agents`, key, { name })).json.token as string; const conf = join(dir, name); writeFileSync(conf, `[http "${BASE}/"]\n\textraHeader = Authorization: Basic ${Buffer.from(`acceptance-agents/${name}:${token}`).toString("base64")}\n[user]\n\tname = live kept\n\temail = proof@agents.invalid\n[commit]\n\tgpgsign = false\n`, { mode: 0o600 }); return { name, token, git: (at: string, ...a: string[]) => { try { return { ok: true, out: execFileSync("git", ["-C", at, "-c", `include.path=${conf}`, ...a], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, GIT_TERMINAL_PROMPT: "0" } }).trim() }; } catch (e) { return { ok: false, out: String((e as { stderr?: string }).stderr ?? e).trim().split("\n").at(-1)! }; } } }; };
const boss = await who(`kept-admin-${tag}`), reader = await who(`kept-reader-${tag}`), writer = await who(`kept-writer-${tag}`);
const made = await call("POST", `${API}/acceptance/repos`, key, { name: repo.split("/")[1], admins: [boss.name], writers: [writer.name], readers: [reader.name] }); if (made.status >= 300) throw new Error(made.text);
console.log(`in ${repo}`);
try {
  const w = join(dir, "w"); execFileSync("git", ["init", "-q", "-b", "main", w]); const g = (...a: string[]) => { const r = boss.git(w, ...a); if (!r.ok) throw new Error(`git ${a[0]}: ${r.out}`); return r.out; };
  g("remote", "add", "origin", `${BASE}/${repo}.git`); writeFileSync(join(w, "a"), "kept\n"); g("add", "-A"); g("commit", "-qm", "first"); writeFileSync(join(w, "a"), "to be taken away\n"); g("commit", "-qam", "gone"); const gone = g("rev-parse", "HEAD");
  g("push", "-q", "origin", "main"); g("reset", "-q", "--hard", "HEAD~1"); g("push", "-q", "--force", "origin", "main"); say(true, "a commit forced away");
  const fetches = (p: typeof boss) => { const d = mkdtempSync(join(dir, "f-")); execFileSync("git", ["init", "-q", d]); return p.git(d, "fetch", "-q", "--depth", "1", `${BASE}/${repo}.git`, gone); };
  const list = async (p: typeof boss) => await call("GET", `${v3}/archived-refs`, p.token);
  const l = await list(boss), rows = (Array.isArray(l.json) ? l.json : Object.values(l.json ?? {}).find(Array.isArray)) as Record<string, unknown>[] | undefined;
  say(l.status === 200 && (rows?.length ?? 0) > 0, `the admin lists kept tips: ${l.status}, ${rows?.length ?? 0}; fields ${Object.keys(rows?.[0] ?? {}).join(",")}`);
  say((await list(writer)).status === 200, `a writer lists them: ${(await list(writer)).status}`); const r1 = await list(reader); say(r1.status >= 400, `a reader is refused the list: ${r1.status}`);
  say(null, `before removal, the reader fetches the old SHA: ${fetches(reader).ok ? "yes" : "no"}; opens it by API: ${(await call("GET", `${v3}/commits/${gone}`, reader.token)).status}`);
  const archive = String(rows?.[0]?.archive ?? rows?.[0]?.archive_ref ?? rows?.[0]?.name ?? "");
  say((await call("DELETE", `${v3}/archived-refs?archive=${encodeURIComponent(archive)}`, writer.token)).status >= 400, "a writer may not remove it"); say((await call("DELETE", `${v3}/archived-refs`, boss.token)).status === 422, "naming neither one nor all is refused");
  const t0 = Date.now(), d = await call("DELETE", `${v3}/archived-refs?archive=${encodeURIComponent(archive)}`, boss.token); say(d.status < 300, `the admin removes it: ${d.status} ${d.text.slice(0, 160)}`);
  let left = ""; for (;;) { const apis = await Promise.all([boss, reader].map(async (p) => [(await call("GET", `${v3}/commits/${gone}`, p.token)).status, (await call("GET", `${v3}/git/commits/${gone}`, p.token)).status, (await call("GET", `${v3}/contents/a?ref=${gone}`, p.token)).status])); const gits = [boss, reader].map((p) => fetches(p)); left = `API admin ${apis[0]}, reader ${apis[1]}; git admin ${gits[0]!.ok ? "fetched" : gits[0]!.out.slice(0, 90)}, reader ${gits[1]!.ok ? "fetched" : "refused"}`; const done = gits.every((x) => !x.ok) && apis.flat().every((s) => s >= 400); if (done || Date.now() - t0 > 120_000) { say(done, `${done ? "gone" : "STILL THERE"} ${((Date.now() - t0) / 1000).toFixed(1)} s after: ${left}`); break; } await new Promise((r) => setTimeout(r, 1000)); }
  const page = await call("GET", `${BASE}/${repo}/commit/${gone}`, reader.token), main = await call("GET", `${BASE}/${repo}/commit/${g("rev-parse", "HEAD")}`, reader.token); say(null, `the web's commit page with a bearer token: removed ${page.status}, main's own ${main.status} (a page reads a session, so this tells nothing unless main's is 200)`);
  const back = join(dir, "back"); const c = reader.git(dir, "clone", "-q", `${BASE}/${repo}.git`, back); say(c.ok && reader.git(back, "fsck", "--full", "--strict").ok, "a clone afterwards passes fsck");

  for (const url of ["https://api.githost.ai/healthz", "https://api.githost.ai/api/v3/user"]) { const h = await call("POST", `${v3}/hooks`, boss.token, { name: "web", active: true, events: ["push"], config: { url, content_type: "json" } }); await call("POST", `${v3}/hooks/${h.json?.id}/pings`, boss.token); await new Promise((r) => setTimeout(r, 12_000)); const ds = await call("GET", `${v3}/hooks/${h.json?.id}/deliveries`, boss.token), one = ds.json?.[0]; const full = one === undefined ? undefined : (await call("GET", `${v3}/hooks/${h.json.id}/deliveries/${one.id}`, boss.token)).json; say(null, `webhook to ${url}: hook ${h.status}; delivery ${one?.status_code} ${one?.status}; server ${full?.response?.headers?.server ?? full?.response?.headers?.Server ?? "?"}; body ${JSON.stringify(full?.response?.payload ?? "").slice(0, 200)}`); }
} finally {
  if (process.exitCode === undefined) await call("PATCH", v3, boss.token, { archived: true });
  rmSync(dir, { recursive: true, force: true });
}
