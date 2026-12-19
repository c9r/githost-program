import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
const R = resolve(process.env.GITHOST!);
const base = process.argv[2]!;
const seed = JSON.parse(readFileSync(process.argv[3]!, "utf8"));
const { signInAgain } = await import(join(R, "tests/signin/claim.ts"));
type Who = { name: string; session?: string; token?: string };
const ines: Who = { name: "ines", session: seed.session, token: seed.token };
const person = async (login: string): Promise<Who> => {
  const session = await signInAgain(base, login);
  const r = await fetch(`${base}/api/v3/admin/users/${login}/authorizations`, { method: "POST", headers: { authorization: `Bearer ${session}`, "content-type": "application/json" }, body: JSON.stringify({ scopes: ["repo", "admin:org"], note: "access" }) });
  return { name: login, session, token: ((await r.json()) as any).token };
};
const rhea = await person("rhea"), sam = await person("reviewer-sam");
const stranger: Who = { name: "stranger" };
let bad = 0, good = 0;
const must = (ok: boolean, s: string) => { ok ? good++ : bad++; console.log(`${ok ? "ok  " : "FAIL"} ${s}`); };
const info = (s: string) => console.log(`     ${s}`);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Each request from an address of its own, so a limit meant for one address never answers for the access rule. */
let asked = 0;
const address = () => { asked++; return `10.${80 + ((asked >> 16) & 63)}.${(asked >> 8) & 255}.${asked & 255}`; };
const SHED = /rate limit|too many requests|begins at most|serves at most/i;
/** A request a limit refused says nothing about access: wait and ask again, and stop the step if it never answers. */
const answered = async (path: string, init: RequestInit & { headers: Record<string, string> }) => {
  for (let i = 0; ; i++) {
    const r = await fetch(`${base}${path}`, { ...init, redirect: "manual", headers: { ...init.headers, "cf-connecting-ip": address() } });
    const text = await r.text();
    if (r.status !== 429 && !(r.status === 403 && SHED.test(text)) && !(r.status === 200 && /<title>Too many requests/i.test(text))) return { status: r.status, text, location: r.headers.get("location") ?? "" };
    if (i === 8) throw new Error(`UNTESTED: ${init.method} ${path} is still refused by a limit (${r.status})`);
    const wait = Math.min(65, Number(r.headers.get("retry-after")) || 15); info(`a limit answered ${init.method} ${path} (${r.status}); again in ${wait} s`); await sleep(wait * 1000);
  }
};
/** git's own words for "you can't", apart from a limit or a fault, which say nothing about access. */
const REFUSED = /not found|Authentication failed|could not read (?:Username|Password)|error: 40[134]|Permission|denied|read-only|archived/i;
const gitRun = async (...a: string[]): Promise<boolean> => {
  for (let i = 0; ; i++) {
    try { execFileSync("git", ["-c", "credential.helper=", "-c", "user.name=x", "-c", "user.email=x@x.test", "-c", `http.extraHeader=cf-connecting-ip: ${address()}`, ...a], { env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_ASKPASS: "/usr/bin/false", LC_ALL: "C" }, stdio: "pipe", timeout: 60_000 }); return true; }
    catch (e) {
      const said = String((e as any).stderr ?? e);
      if (!/429/.test(said) && !SHED.test(said)) { if (REFUSED.test(said)) return false; throw new Error(`UNTESTED: git failed for another reason: ${said.replaceAll(/:[^:@/]+@/g, ":…@").slice(0, 300)}`); }
      if (i === 8) throw new Error("UNTESTED: git is still refused by a limit");
      info("a limit answered git; again in 12 s"); await sleep(12_000);
    }
  }
};
const api = async (w: Who, method: string, path: string, body?: unknown) => {
  const r = await answered(path, { method, headers: { ...(w.token ? { authorization: `Bearer ${w.token}` } : {}), ...(body === undefined ? {} : { "content-type": "application/json" }) }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  let json: any = null; try { json = JSON.parse(r.text); } catch {}
  return { ...r, json };
};
const web = (w: Who, path: string, form?: Record<string, string>) =>
  answered(path, { method: form ? "POST" : "GET", headers: { accept: "text/html", ...(w.session ? { cookie: `githost_session=${w.session}` } : {}), ...(form ? { origin: base, "content-type": "application/x-www-form-urlencoded" } : {}) }, ...(form ? { body: new URLSearchParams(form).toString() } : {}) });
/** An agent's tool, called as `w`. */
const tool = (w: Who, name: string, args: object) => {
  const V = "2026-07-28";
  return answered("/mcp", { method: "POST", headers: { ...(w.token ? { authorization: `Bearer ${w.token}` } : {}), accept: "application/json, text/event-stream", "content-type": "application/json", "mcp-protocol-version": V, "mcp-method": "tools/call", "mcp-name": name }, body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": V, "io.modelcontextprotocol/clientCapabilities": {} } } }) });
};
const remoteOf = (w: Who, repo: string) => { const u = new URL(`${base}/${repo}.git`); if (w.token) { u.username = w.name; u.password = w.token; } return u.href; };
const clones = async (w: Who, repo: string): Promise<boolean> => {
  const dir = mkdtempSync(join(tmpdir(), "acc-"));
  try { return await gitRun("clone", "-q", remoteOf(w, repo), join(dir, "c")); } finally { rmSync(dir, { recursive: true, force: true }); }
};
/** A public repository whose code search can name another repository's wiki. */
const pub = `geo/acc-${Date.now().toString(36).slice(-4)}-pub`;
{ const r = await api(ines, "POST", "/api/v3/orgs/geo/repos", { name: pub.split("/")[1], private: false, auto_init: true }); must(r.status === 201, `a public repository to search from (${r.status})`); }
/** Every way to the wiki's words: which show them, and what each answers. */
const probe = async (w: Who, repo: string, word: string) => {
  const q = (s: string) => encodeURIComponent(s);
  const W = `${repo}.wiki`;
  const gets: [string, Promise<{ status: number; text: string; location?: string }>][] = [
    ["page", web(w, `/${repo}/wiki`)], ["page by name", web(w, `/${repo}/wiki/Home`)], ["editor", web(w, `/${repo}/wiki/Home/_edit`)],
    ["wiki repo page", web(w, `/${W}`)], ["blob page", web(w, `/${W}/blob?path=Home.md`)], ["raw", web(w, `/${W}/raw?path=Home.md`)], ["commits page", web(w, `/${W}/commits`)],
    ["REST repo", api(w, "GET", `/api/v3/repos/${W}`)], ["REST contents", api(w, "GET", `/api/v3/repos/${W}/contents/Home.md`)], ["REST commits", api(w, "GET", `/api/v3/repos/${W}/commits`)],
    ["code search", api(w, "GET", `/api/v3/search/code?q=${q(`${word} repo:${W}`)}`)], ["commit search", api(w, "GET", `/api/v3/search/commits?q=${q(`${word} repo:${W}`)}`)],
    ["search page", web(w, `/search?q=${q(`${word} repo:${W}`)}&type=code`)], ["MCP search", tool(w, "search", { repo, query: word })], ["MCP search of the wiki by name", tool(w, "search", { repo: W, query: word })], ["MCP wiki_pages", tool(w, "wiki_pages", { repo })], ["MCP read_file", tool(w, "read_file", { repo: W, path: "Home.md" })], ["wiki search", web(w, `/${repo}/search?q=${q(word)}&type=wiki`)], ["named from another repository", web(w, `/${pub}/search?q=${q(`${word} repo:${W}`)}&type=code`)], ["named in another's wiki search", web(w, `/${pub}/search?q=${q(`${word} repo:${W}`)}&type=wiki`)], ["repo search", api(w, "GET", `/api/v3/search/repositories?q=${q(repo.split("/")[1]!)}`)],
  ];
  const out: Record<string, { status: number; shows: boolean }> = {};
  for (const [k, p] of gets) {
    const r = await p;
    // The search page says the query back, so only text around the word counts there.
    const shows = k === "repo search" ? ((r as any).json?.items ?? []).some((i: any) => i.full_name === W) : r.text.replace(/<[^>]+>/g, "").includes(`${word} is the word`) || (k === "commit search" && ((r as any).json?.total_count ?? 0) > 0) || (k === "commits page" || k === "REST commits" ? r.text.includes(`says ${word}`) : false) || (k === "REST contents" && r.status === 200) || (k === "REST repo" && r.status === 200) || (k === "MCP wiki_pages" && r.text.includes("Home.md"));
    out[k] = { status: r.status, shows };
  }
  const g = await clones(w, W); out["git clone"] = { status: g ? 200 : 404, shows: g };
  return out;
};
const showing = (p: Awaited<ReturnType<typeof probe>>) => Object.entries(p).filter(([, v]) => v.shows).map(([k]) => k);
const none = await probe(stranger, "geo/never-was", "nothing");
/** `w` gets nothing of the wiki, at once; and, for a stranger, the answers a repository that never was gives. */
const closed = async (w: Who, repo: string, word: string, when: string) => {
  let p = await probe(w, repo, word); const now = showing(p);
  if (now.length > 0) { await sleep(8000); p = await probe(w, repo, word); }
  must(now.length === 0, `${when}: ${w.name} gets nothing of the wiki${now.length ? ` -- SHOWS by ${now.join(", ")}; 8 s later by ${showing(p).join(", ") || "none"}` : ""}`);
  if (w === stranger) {
    const differ = Object.keys(p).filter((k) => p[k]!.status !== none[k]!.status).map((k) => `${k} ${p[k]!.status} not ${none[k]!.status}`);
    must(differ.length === 0, `${when}: a stranger's answers are those of a repository that never was${differ.length ? ` -- ${differ.join(", ")}` : ""}`);
  }
};
const open = async (w: Who, repo: string, word: string, when: string) => {
  const need = ["page", "page by name", "raw", "git clone", ...(w.token ? ["MCP wiki_pages", "MCP read_file"] : [])];
  let p = await probe(w, repo, word); let miss = need.filter((k) => !p[k]!.shows); const first = miss;
  if (miss.length) { await sleep(8000); p = await probe(w, repo, word); miss = need.filter((k) => !p[k]!.shows); }
  must(first.length === 0, `${when}: ${w.name} reads the wiki${first.length ? ` -- NOT by ${first.map((k) => `${k} (${p[k]!.status})`).join(", ")}; 8 s later not by ${miss.join(", ") || "none"}` : ""}`);
  return p;
};
let n = 0;
const write = async (w: Who, repo: string, can: boolean, when: string) => {
  const at = `/${repo}/wiki/Page-${++n}`;
  const r = await web(w, `/${repo}/wiki/_new`, { action: "save", name: `Page ${n}`, base: "", message: "m", content: "x\n" });
  const dir = mkdtempSync(join(tmpdir(), "acc-")); let g = false;
  try {
    const c = join(dir, "c");
    g = (await gitRun("clone", "-q", remoteOf(w, `${repo}.wiki`), c)) && (await gitRun("-C", c, "commit", "-q", "--allow-empty", "-m", "push")) && (await gitRun("-C", c, "push", "-q", "origin", "HEAD"));
  } finally { rmSync(dir, { recursive: true, force: true }); }
  const saved = r.status === 303 && r.location.startsWith(at);
  must(saved === can && g === can, `${when}: ${w.name} ${can ? "can" : "can't"} write the wiki (browser ${saved ? "saved" : `refused ${r.status}`}, git push ${g ? "landed" : "refused"})`);
};
const settingsShut = async (w: Who, repo: string, when: string) => {
  const r = await api(w, "PATCH", `/api/v3/repos/${repo}`, { has_wiki: false });
  must(r.status >= 400, `${when}: ${w.name} can't change its settings (${r.status})`);
};
const role = async (repo: string, w: Who, permission: string | null) => {
  const at = `/api/v3/repos/${repo}/collaborators/${w.name}`;
  const r = permission === null ? await api(ines, "DELETE", at) : await api(ines, "PUT", at, { permission });
  if (r.status === 201) await api(w, "PATCH", `/api/v3/user/repository_invitations/${r.json.id}`);
  info(`${w.name} on ${repo}: ${permission ?? "removed"} (${r.status})`);
};
const change = async (repo: string, body: object, say: string) => { const r = await api(ines, "PATCH", `/api/v3/repos/${repo}`, body); must(r.status === 200, `${say}: the change answers ${r.status}${r.status === 200 ? "" : ` ${r.text.slice(0, 160)}`}`); return r; };
const make = async (name: string, priv: boolean, word: string) => {
  const r = await api(ines, "POST", "/api/v3/orgs/geo/repos", { name, private: priv });
  const repo = `geo/${name}`;
  const s = await web(ines, `/${repo}/wiki/_new`, { action: "save", name: "Home", base: "", message: `Home says ${word}`, content: `# Home\n\n${word} is the word.\n` });
  must(r.status === 201 && s.status === 303, `made ${repo}, ${priv ? "private" : "public"}, with a wiki (${r.status}, ${s.status})`);
  return repo;
};
const step = async (title: string, f: () => Promise<void>) => { if (!title.includes(process.argv[4] ?? "")) return; console.log(`\n## ${title}`); try { await f(); } catch (e) { must(false, `${title} stopped: ${(e as Error).message}`); } };
const t = Date.now().toString(36).slice(-4);

await step("public made private", async () => {
  const word = `quokka${t}a`, repo = await make(`acc-${t}-a`, false, word);
  await role(repo, rhea, "push"); await role(repo, sam, "pull");
  const p = await open(stranger, repo, word, "public"); info(`search shows it while public: ${showing(p).filter((k) => /search/.test(k)).join(", ") || "not yet"}`);
  // Found while it's public, so finding nothing once it's private means something.
  const ways = ["wiki search", "named from another repository"]; let found: string[] = [];
  for (let i = 0; i < 12 && ways.some((k) => !found.includes(k)); i++) { await sleep(5000); found = showing(await probe(stranger, repo, word)); }
  const last = await probe(stranger, repo, word);
  must(ways.every((k) => found.includes(k)), `public: search finds it, by ${found.filter((k) => /search|named/.test(k)).join(", ") || "nothing"}${ways.filter((k) => !found.includes(k)).map((k) => ` (not by ${k}: ${last[k]!.status})`).join("")}`);
  const told = showing(await probe(sam, repo, word)); must(told.includes("MCP search") && told.includes("MCP search of the wiki by name"), `public: an agent's search of the repository finds its wiki's page (${told.filter((k) => /MCP/.test(k)).join(", ") || "nothing"})`);
  await write(stranger, repo, false, "public"); await write(sam, repo, false, "public"); await write(rhea, repo, true, "public");
  const made = await change(repo, { private: true }, "made private");
  await closed(stranger, repo, word, "made private"); await write(stranger, repo, false, "made private");
  if (made.status === 503) { const again = await api(ines, "PATCH", `/api/v3/repos/${repo}`, { private: true }); info(`asked again: ${again.status}`); await closed(stranger, repo, word, "made private, asked again"); }
  await open(sam, repo, word, "made private"); await open(rhea, repo, word, "made private"); await open(ines, repo, word, "made private");
  await write(sam, repo, false, "made private"); await write(rhea, repo, true, "made private"); await settingsShut(rhea, repo, "made private");
  await role(repo, rhea, "pull"); await write(rhea, repo, false, "rhea lowered to read"); await open(rhea, repo, word, "rhea lowered to read");
  await role(repo, sam, null); await closed(sam, repo, word, "sam's role removed");
  await role(repo, sam, "push"); await open(sam, repo, word, "sam given write"); await write(sam, repo, true, "sam given write");
});
await step("private made public", async () => {
  const word = `quokka${t}b`, repo = await make(`acc-${t}-b`, true, word);
  await closed(stranger, repo, word, "private"); await closed(sam, repo, word, "private, no role");
  await change(repo, { private: false }, "made public"); await open(stranger, repo, word, "made public"); await write(stranger, repo, false, "made public");
  await change(repo, { private: true }, "made private again"); await closed(stranger, repo, word, "made private again");
});
await step("renamed, then made private", async () => {
  const word = `quokka${t}c`, old = await make(`acc-${t}-c`, false, word), repo = `${old}2`;
  await change(old, { name: `acc-${t}-c2` }, "renamed"); await open(stranger, repo, word, "renamed, at its new address");
  const r = await web(stranger, `/${old}/wiki`); info(`the old address answers ${r.status} ${r.location}`);
  await change(repo, { private: true }, "renamed, made private"); await closed(stranger, repo, word, "renamed, made private"); await closed(stranger, old, word, "renamed, made private, by its old address");
});
await step("made public and private at once, by the wiki's own address", async () => {
  const word = `quokka${t}d`, repo = await make(`acc-${t}-d`, true, word);
  for (const body of [{ private: false }, { visibility: "public" }]) { const r = await api(ines, "PATCH", `/api/v3/repos/${repo}.wiki`, body); info(`PATCH the wiki itself ${JSON.stringify(body)}: ${r.status}`); await closed(stranger, repo, word, "the wiki alone made public"); }
  const c = await api(ines, "PUT", `/api/v3/repos/${repo}.wiki/collaborators/reviewer-sam`, { permission: "pull" }); info(`a role on the wiki alone: ${c.status}`); if (c.status === 201) await api(sam, "PATCH", `/api/v3/user/repository_invitations/${c.json.id}`);
  await closed(sam, repo, word, "a role asked for on the wiki alone");
});
for (const priv of [true, false]) await step(`a ${priv ? "private" : "public"} one deleted, restored, and gone for good`, async () => {
  const word = `quokka${t}${priv ? "e" : "f"}`, name = `acc-${t}-${priv ? "e" : "f"}`, repo = await make(name, priv, word);
  await role(repo, rhea, "push");
  const id = (await api(ines, "GET", `/api/v3/repos/${repo}`)).json.id;
  if (!priv) await open(stranger, repo, word, "before");
  const d = await api(ines, "DELETE", `/api/v3/repos/${repo}`); must(d.status === 204, `deleted (${d.status})`);
  for (const w of [stranger, rhea, ines]) await closed(w, repo, word, "deleted");
  for (const at of ["contents/README.md", "commits"]) info(`a stranger asking for ${at}: the deleted repository ${(await api(stranger, "GET", `/api/v3/repos/${repo}/${at}`)).status}, its wiki ${(await api(stranger, "GET", `/api/v3/repos/${repo}.wiki/${at}`)).status}, one that never was ${(await api(stranger, "GET", `/api/v3/repos/geo/never-was/${at}`)).status}`);
  const r = await api(ines, "POST", `/api/v3/deleted-repos/${id}/restore`, {}); must(r.status < 300, `restored (${r.status} ${r.status < 300 ? "" : r.text.slice(0, 140)})`);
  await open(ines, repo, word, "restored"); await open(rhea, repo, word, "restored"); await write(rhea, repo, true, "restored");
  if (priv) await closed(stranger, repo, word, "restored, private"); else await open(stranger, repo, word, "restored, public");
  await api(ines, "DELETE", `/api/v3/repos/${repo}`);
  const g = await fetch(`${base}/api/v3/deleted-repos/${id}`, { method: "DELETE", headers: { authorization: `Bearer ${ines.session}` } }); info(`gone for good: ${g.status}`);
  for (const w of [stranger, rhea, ines]) await closed(w, repo, word, "gone for good");
  let m = await api(ines, "POST", "/api/v3/orgs/geo/repos", { name, private: false }); for (let i = 0; i < 10 && m.status !== 201; i++) { await sleep(3000); m = await api(ines, "POST", "/api/v3/orgs/geo/repos", { name, private: false }); }
  info(`a new repository by the same name: ${m.status}`); if (m.status === 201) await closed(ines, repo, word, "a new, public repository by the same name");
});
await step("by a team, by being a member, and leaving", async () => {
  const word = `quokka${t}g`, repo = await make(`acc-${t}-g`, true, word), slug = `acc-${t}`;
  const org = async (permission: string) => { const r = await api(ines, "PATCH", "/api/v3/orgs/geo", { default_repository_permission: permission }); must(r.status === 200, `members' base permission: ${permission} (${r.status})`); };
  const was = (await api(ines, "GET", "/api/v3/orgs/geo")).json?.default_repository_permission; info(`base permission was ${was}`);
  await org("none"); await closed(sam, repo, word, "before, no role");
  const mk = await api(ines, "POST", "/api/v3/orgs/geo/teams", { name: slug, privacy: "closed" }); must(mk.status === 201, `a team (${mk.status})`);
  const j = await api(ines, "PUT", `/api/v3/orgs/geo/memberships/${sam.name}`, { role: "member" }); if (j.json?.state === "pending") await api(sam, "PATCH", "/api/v3/user/memberships/orgs/geo", { state: "active" });
  const on = await api(ines, "PUT", `/api/v3/orgs/geo/teams/${slug}/memberships/${sam.name}`, { role: "member" }); must(j.status === 200 && on.status === 200, `sam joins the organization and the team (${j.status}, ${on.status}${on.status === 200 ? "" : ` ${on.text.slice(0, 160)}`})`);
  await closed(sam, repo, word, "a member whose team has no role here");
  const give = async (permission: string | null) => { const at = `/api/v3/orgs/geo/teams/${slug}/repos/${repo}`; const r = permission ? await api(ines, "PUT", at, { permission }) : await api(ines, "DELETE", at); must(r.status === 204, `the team's role: ${permission ?? "removed"} (${r.status})`); };
  await give("pull"); await open(sam, repo, word, "team given read"); await write(sam, repo, false, "team given read");
  await give("push"); await write(sam, repo, true, "team given write");
  await give(null); await closed(sam, repo, word, "team's role removed");
  await org("read"); await open(sam, repo, word, "members may read"); await write(sam, repo, false, "members may read"); await closed(stranger, repo, word, "members may read");
  await org("write"); await write(sam, repo, true, "members may write");
  const out = await api(ines, "DELETE", `/api/v3/orgs/geo/members/${sam.name}`); must(out.status === 204, `sam leaves the organization (${out.status})`);
  await closed(sam, repo, word, "left the organization"); await write(sam, repo, false, "left the organization");
  if (typeof was === "string") await org(was);
});
await step("an agent that made a repository, retired", async () => {
  const word = `quokka${t}h`, name = `acc-${t}-h`;
  const mk = await api(ines, "POST", "/api/v3/user/agents", { name: `acc-${t}` }); must(mk.status === 201, `ines makes an agent (${mk.status}${mk.status === 201 ? "" : ` ${mk.text.slice(0, 160)}`})`);
  const agent: Who = { name: mk.json.login, token: mk.json.token };
  const made = await api(agent, "POST", "/api/v3/user/repos", { name, private: true }); must(made.status === 201, `it makes a private repository (${made.status}${made.status === 201 ? "" : ` ${made.text.slice(0, 160)}`})`);
  const repo: string = made.json.full_name; info(`which is ${repo}, its owner ${made.json.owner?.login}`);
  const s = await web(ines, `/${repo}/wiki/_new`, { action: "save", name: "Home", base: "", message: `Home says ${word}`, content: `# Home\n\n${word} is the word.\n` }); must(s.status === 303, `its owner starts the wiki (${s.status})`);
  // An agent has no browser session, so by REST and git.
  const reads = async (w: Who) => ({ rest: (await api(w, "GET", `/api/v3/repos/${repo}.wiki/contents/Home.md`)).status, commits: (await api(w, "GET", `/api/v3/repos/${repo}.wiki/commits`)).status, clone: await clones(w, `${repo}.wiki`) });
  const pushes = async (w: Who): Promise<boolean> => { const dir = mkdtempSync(join(tmpdir(), "acc-")), c = join(dir, "c"); try { return (await gitRun("clone", "-q", remoteOf(w, `${repo}.wiki`), c)) && (await gitRun("-C", c, "commit", "-q", "--allow-empty", "-m", "push")) && (await gitRun("-C", c, "push", "-q", "origin", "HEAD")); } finally { rmSync(dir, { recursive: true, force: true }); } };
  const before = await reads(agent); must(before.clone, `the agent reads the wiki (${JSON.stringify(before)})`); must(await pushes(agent), "the agent pushes to the wiki");
  // A clone made while it could: its next push is the one that matters.
  const kept = mkdtempSync(join(tmpdir(), "acc-")), c = join(kept, "c"); await gitRun("clone", "-q", remoteOf(agent, `${repo}.wiki`), c); await gitRun("-C", c, "commit", "-q", "--allow-empty", "-m", "late");
  const gone = await api(ines, "POST", `/api/v3/users/${agent.name}/retire`, {}); must(gone.status === 202, `it's retired (${gone.status}${gone.status === 202 ? "" : ` ${gone.text.slice(0, 160)}`})`);
  const late = await gitRun("-C", c, "push", "-q", "origin", "HEAD"); rmSync(kept, { recursive: true, force: true }); must(!late, "a push from the clone it kept is refused at once");
  const after = await reads(agent); must(after.rest >= 400 && after.commits >= 400 && !after.clone, `retired, it gets nothing of the wiki (${JSON.stringify(after)})`);
  await sleep(10_000); const now = await api(ines, "GET", `/api/v3/repos/${repo}`); info(`10 s later ${repo} answers ${now.status}, its owner ${now.json?.owner?.login}`);
  await open(ines, repo, word, "after the agent's retirement"); await write(ines, repo, true, "after the agent's retirement"); await closed(stranger, repo, word, "after the agent's retirement");
});
console.log(`\n${good} ok, ${bad} FAIL`);
process.exit(bad === 0 ? 0 : 1);
