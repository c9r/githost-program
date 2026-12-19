// save_wiki_page and wiki_pages as agents use them, on a private repository of ines's own: a writer and a
// second writer, a reader, and an outsider whose grant names another repository. What the outsider and rhea
// (another person) are told is held against what they're told about a repository that isn't there.
// Tokens for ines and rhea come first: see agent-kit.ts.
import { B, check, done, gql, has, keep, part, rest, say, short, tokenOf, tool } from "./agent-kit.ts";
import { execFileSync } from "node:child_process";

const N = process.env.NAME ?? "pf-wiki";
const R = `ines/${N}`;
const OTHER = `ines/${N}-other`;
const NONE = `ines/${N}-nowhere`;
const W = `${R}.wiki`;
const A = `ines/${N}-writer`, A2 = `ines/${N}-writer2`, RD = `ines/${N}-reader`, OUT = `ines/${N}-outsider`;
const id = (a: string) => a.split("/")[1]!;
const [w, w2, rd, out] = [A, A2, RD, OUT].map(id) as [string, string, string, string];

await part("setup", async () => {
  for (const name of [N, `${N}-other`]) {
    const r = await rest("ines", "POST", "/api/v3/user/repos", { name, private: true, auto_init: true });
    check(`made ${name}`, r.status === 201 || r.status === 422, r.status);
  }
  const agent = async (login: string, level: string, repo: string) => {
    if (has(id(login))) return;
    const r = await rest("ines", "POST", "/api/v3/user/agents", { name: id(login), grant: { permissions: { contents: level, issues: level, pull_requests: level }, repositories: [repo] } });
    const token = r.json.token?.token ?? r.json.token;
    check(`made ${login}`, r.status === 201 && typeof token === "string", r.status === 201 ? Object.keys(r.json) : r.json);
    if (typeof token === "string") keep(id(login), token);
    // A grant is the most an agent may do; one a person made also needs a role on the repository.
    const c = await rest("ines", "PUT", `/api/v3/repos/${repo}/collaborators/${login}`, { permission: level === "read" ? "pull" : "push" });
    check(`${login} has its role`, c.status < 300, c.status < 300 ? c.status : c.json);
  };
  await agent(A, "write", R); await agent(A2, "write", R); await agent(RD, "read", R); await agent(OUT, "write", OTHER);
});

/** An answer with the repository's own name taken out, so two can be compared. */
const same = (x: unknown, repo: string) => JSON.stringify(x).replaceAll(repo, "<repo>").replaceAll(repo.split("/")[1]!, "<name>");
const asOutsider = async (who: string) => {
  const look = async (repo: string) => ({
    pages: await tool(who, "wiki_pages", { repo }, 250),
    read: await tool(who, "read_file", { repo: `${repo}.wiki`, path: "Home.md" }, 250),
    tree: await tool(who, "list_tree", { repo: `${repo}.wiki` }, 250),
    log: await tool(who, "log", { repo: `${repo}.wiki` }, 250),
    search: await tool(who, "search", { repo: `${repo}.wiki`, query: "alpha" }, 250),
    save: await tool(who, "save_wiki_page", { repo, page: "Home", content: "planted\n", base: null }, 250),
    rest: await Promise.all([`/api/v3/repos/${repo}.wiki`, `/api/v3/repos/${repo}.wiki/contents/Home.md`, `/api/v3/repos/${repo}.wiki/commits`, `/api/v3/repos/${repo}`].map(async (p) => { const r = await rest(who, "GET", p); return [r.status, r.json]; })),
    page: await fetch(`${B}/${repo}/wiki`, { headers: { cookie: `githost_session=${tokenOf(who)}` }, redirect: "manual" }).then((r) => r.status),
    gql: await gql(who, "query($o:String!,$n:String!){repository(owner:$o,name:$n){id name}}", { o: repo.split("/")[0], n: `${repo.split("/")[1]}.wiki` }),
  });
  const here = await look(R), nowhere = await look(NONE);
  for (const k of Object.keys(here) as (keyof typeof here)[])
    check(`${who} is told the same of the wiki as of a repository that isn't there: ${k}`, same(here[k], R) === same(nowhere[k], NONE), same(here[k], R) === same(nowhere[k], NONE) ? undefined : { here: same(here[k], R).slice(0, 220), nowhere: same(nowhere[k], NONE).slice(0, 220) });
};
const pages = async (who = w) => (await tool(who, "wiki_pages", { repo: R }, 900)).data as any;
const blobOf = async (name: string) => (await pages()).pages.find((p: any) => p.name === name)?.blob as string;
const read = async (path = "Home.md", who = w) => (await tool(who, "read_file", { repo: W, path }, 400)).data as any;
const textOf = (d: any): string => d.content ?? d.text ?? JSON.stringify(d);

await part("before there's a wiki", async () => {
  const p = await pages();
  check("no pages yet, and says how to start", p.pages?.length === 0 && p.commit === null);
  await asOutsider(out);
  check("a reader can't start it", (await tool(rd, "save_wiki_page", { repo: R, page: "Home", content: "by a reader\n", base: null })).error);
  check("nothing was made", (await pages()).commit === null);
});

const HOME = "# Home\n\nalpha\n\nbeta\n\ngamma\n\ndelta\n\nSee [[On Call]].\n";
let first = "";
await part("the first page makes the wiki", async () => {
  const s = await tool(w, "save_wiki_page", { repo: R, page: "Home", content: HOME, base: null, message: "Start the wiki" });
  check("saved", !s.error && s.data.saved === true, s.data);
  first = await blobOf("Home");
  const f = await read();
  check("read_file's sha is the blob wiki_pages gives", f.sha === first, { sha: f.sha, first });
  check("the text is as written", textOf(f).includes("gamma"));
  const l = await tool(w, "log", { repo: W }, 700);
  check("the commit is the agent's, with its message", l.text.includes("Start the wiki") && JSON.stringify(l.data).includes(w));
  const link = await fetch(String(s.data.page), { headers: { cookie: `githost_session=${tokenOf("ines")}` } });
  const html = await link.text();
  check("its link opens the page for ines", link.status === 200 && html.includes("gamma"), { link: s.data.page, status: link.status });
});

await part("who else can tell there's a wiki now", async () => {
  await asOutsider(out);
  await asOutsider("rhea");
  const anon = await rest(null, "GET", `/api/v3/repos/${W}/contents/Home.md`);
  check("signed out: not found", anon.status === 404 || anon.status === 401, anon.status);
  for (const who of [out, w, rd]) {
    let said = "";
    try { said = execFileSync("git", ["-c", `http.extraHeader=Authorization: Basic ${Buffer.from(`x:${tokenOf(who)}`).toString("base64")}`, "-c", "credential.helper=", "ls-remote", `${B}/${W}.git`], { encoding: "utf8", env: { ...process.env, GIT_TERMINAL_PROMPT: "0" }, stdio: "pipe", timeout: 30000 }); } catch (e) { said = "refused: " + String((e as any).stderr).replaceAll(tokenOf(who), "<token>"); }
    check(`git ls-remote as ${who}`, who === out ? said.startsWith("refused") : said.includes("refs/heads/"), short(said, 200));
  }
  const listed = await tool(out, "repos", {}, 300);
  check("the outsider's repos leave it out", !listed.text.includes(`${N}.wiki`) && !JSON.stringify(listed.data).includes(`"${R}"`));
  const p = await pages(rd);
  check("a reader lists the pages", p.pages.length === 1);
  check("a reader can't save", (await tool(rd, "save_wiki_page", { repo: R, page: "Home", content: "by a reader\n", base: first })).error);
  check("Home is unchanged by any of it", (await blobOf("Home")) === first);
});

await part("two agents, different lines", async () => {
  const base = await blobOf("Home");
  await tool(w2, "save_wiki_page", { repo: R, page: "Home", content: HOME.replace("delta", "delta by two"), base });
  const s = await tool(w, "save_wiki_page", { repo: R, page: "Home", content: HOME.replace("alpha", "alpha by one"), base });
  check("merged, and says so", s.data.saved === true && s.data.merged === true);
  const t = textOf(await read());
  check("both edits are there", t.includes("alpha by one") && t.includes("delta by two"));
});

await part("two agents, the same line", async () => {
  const base = await blobOf("Home"), was = textOf(await read());
  await tool(w2, "save_wiki_page", { repo: R, page: "Home", content: was.replace("gamma", "gamma, says two"), base });
  const at = (await pages()).commit;
  const s = await tool(w, "save_wiki_page", { repo: R, page: "Home", content: was.replace("gamma", "gamma, says one").replace("beta", "beta by one"), base }, 1500);
  say("  fields:", short(s.data, 1500));
  check("not saved, with both versions", s.error && s.data.saved === false && JSON.stringify(s.data.passages).includes("says one") && JSON.stringify(s.data.passages).includes("says two"));
  check("nothing was written", (await pages()).commit === at);
  const settled = String(s.data.draft).replace("gamma, says one", "gamma, agreed");
  check("the draft has the caller's version and no conflict markers", settled.includes("gamma, agreed") && settled.includes("beta by one") && !/^[<=>]{7}/m.test(settled));
  const t = await tool(w, "save_wiki_page", { repo: R, page: "Home", content: settled, base: (s.data.current as any).blob });
  check("saved once settled", t.data.saved === true && t.data.merged !== true);
});

await part("two saves at the same moment", async () => {
  const base = await blobOf("Home"), was = textOf(await read());
  const r = await Promise.all([tool(w, "save_wiki_page", { repo: R, page: "Home", content: was.replace("# Home", "# Home, at once"), base }), tool(w2, "save_wiki_page", { repo: R, page: "Home", content: was + "\nlast line\n", base })]);
  const t = textOf(await read());
  check("both are kept", r.every((x) => x.data.saved === true) && t.includes("at once") && t.includes("last line"));
});

await part("bases that don't fit", async () => {
  const now = await blobOf("Home");
  const again = await tool(w, "save_wiki_page", { repo: R, page: "Home", content: "# Someone else's Home\n", base: null }, 900);
  check("a new page over one that's there doesn't replace it", again.data.saved !== true && (await blobOf("Home")) === now, again.data);
  check("a base that isn't a blob id is refused", (await tool(w, "save_wiki_page", { repo: R, page: "Home", content: "x", base: "abc" })).error);
  check("a base the wiki never had is refused", (await tool(w, "save_wiki_page", { repo: R, page: "Home", content: "x", base: "a".repeat(40) })).error);
  check("no base at all is refused", (await tool(w, "save_wiki_page", { repo: R, page: "Home", content: "x" })).error);
  check("Home is as it was", (await blobOf("Home")) === now);
  const nothing = await tool(w, "save_wiki_page", { repo: R, page: "Home", content: textOf(await read()), base: now });
  say("  the same text saved again:", nothing.data);
});

await part("names, folders, sidebar", async () => {
  for (const page of ["On Call", "ops/Release-Process.md", "_Sidebar", "Ünïcode Page"]) {
    const s = await tool(w, "save_wiki_page", { repo: R, page, content: `- [[Home]]\n\n${page}\n`, base: null });
    check(`saved ${page}`, s.data.saved === true, s.data);
  }
  const p = await pages();
  say("  pages:", p.pages.map((x: any) => `${x.name} (${x.path})`), "sidebar:", p.sidebar, "footer:", p.footer);
  const b = p.pages.find((x: any) => x.name === "Release-Process")?.blob;
  const s = await tool(w, "save_wiki_page", { repo: R, page: "Release-Process", content: "found by its name\n", base: b ?? null });
  check("a page in a folder is found by its name", s.data.path === "ops/Release-Process.md", s.data);
  for (const page of ["../out", "/etc/passwd.md", ".git/config.md", "a\nb", ".md", "x".repeat(300), "Diagram.png"]) {
    const r = await tool(w, "save_wiki_page", { repo: R, page, content: "x\n", base: null }, 250);
    say(`  ${JSON.stringify(page.slice(0, 20))}:`, r.error ? "refused" : `saved at ${String(r.data.path)}`);
  }
  check("over 1 MiB is refused", (await tool(w, "save_wiki_page", { repo: R, page: "Big", content: "x".repeat(1024 * 1024 + 1), base: null }, 250)).error);
});

await part("a page deleted since it was read", async () => {
  const b = await blobOf("On-Call");
  const d = await rest("ines", "DELETE", `/api/v3/repos/${W}/contents/On-Call.md`, { message: "Delete On Call", sha: b });
  check("ines deletes it", d.status === 200, d.status === 200 ? undefined : d.json);
  const s = await tool(w, "save_wiki_page", { repo: R, page: "On-Call", content: "still here\n", base: b });
  check("not saved, and says it was deleted", s.error && s.text.includes("deleted"));
  check("saved as a new page", (await tool(w, "save_wiki_page", { repo: R, page: "On-Call", content: "back\n", base: null })).data.saved === true);
});

await part("access taken away", async () => {
  const g = await rest("ines", "DELETE", `/api/v3/repos/${R}/collaborators/${RD}`);
  check("the reader's role is taken away", g.status < 300, g.status);
  const t = Date.now();
  let p: any;
  do { p = await tool(rd, "wiki_pages", { repo: R }, 160); if (p.error || p.data.pages?.length === 0) break; await new Promise((r) => setTimeout(r, 5000)); } while (Date.now() - t < 75000);
  check("it no longer lists the pages", p.error || p.data.pages.length === 0, `after ${Math.round((Date.now() - t) / 1000)} s`);
  check("nor reads one", (await tool(rd, "read_file", { repo: W, path: "Home.md" })).error);
});
done();
