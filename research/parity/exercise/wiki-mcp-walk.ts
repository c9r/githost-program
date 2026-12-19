// A wiki over MCP as an agent outside it is told of it, and three of a page's limits, as a walk for githost's
// scripts/look.ts:
//
//   node scripts/look.ts --walk <this file> /harbor
//
// Needs githost main 4adaba61c9 or later. mara's agent writes a private repository's wiki; another of hers,
// whose grant names only another repository, is the outsider, beside a visitor signed out. What each is told
// of the wiki is held against what they're told of a repository that isn't there. It makes its own
// repositories and agents and changes nothing else.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed } = w;
  const mara = seed.token as string;
  const R = "mara/wiki-walk-mcp", OTHER = "mara/wiki-walk-other", NONE = "mara/wiki-walk-nowhere";
  const pause = () => new Promise((r) => setTimeout(r, 1200));
  const short = (x: unknown, n = 300) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").slice(0, n);
  const call = async (token: string | null, method: string, path: string, body?: unknown) => {
    if (method !== "GET") await pause();
    const r = await fetch(base + path, { method, headers: { ...(token === null ? {} : { authorization: `Bearer ${token}` }), accept: "application/json", "content-type": "application/json" }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    const t = await r.text();
    let json: any = t;
    try { json = JSON.parse(t); } catch {}
    return { status: r.status, json };
  };
  const PROTOCOL = "2026-07-28";
  const tool = async (token: string, name: string, args: Record<string, unknown>) => {
    await pause();
    const r = await fetch(base + "/mcp", {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json", accept: "application/json, text/event-stream", "mcp-protocol-version": PROTOCOL, "mcp-method": "tools/call", "mcp-name": name },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": PROTOCOL, "io.modelcontextprotocol/clientInfo": { name: "wiki-walk", version: "0" }, "io.modelcontextprotocol/clientCapabilities": {} } } }),
    });
    const t = await r.text();
    const line = t.split("\n").find((l) => l.startsWith("data:"));
    let a: any;
    try { a = JSON.parse(line ? line.slice(5) : t); } catch { a = { error: `${r.status} ${t.slice(0, 300)}` }; }
    return { error: a.result === undefined || a.result.isError === true, data: a.result?.structuredContent ?? {}, text: String(a.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(a.error ?? a)) };
  };

  for (const name of ["wiki-walk-mcp", "wiki-walk-other"]) check(`made ${name}`, (await call(mara, "POST", "/api/v3/user/repos", { name, private: true, auto_init: true })).status === 201);
  const agent = async (name: string, repo: string, level = "write") => {
    const a = await call(mara, "POST", "/api/v3/user/agents", { name, grant: { permissions: { contents: level, issues: level }, repositories: [repo] } });
    check(`made mara/${name}`, a.status === 201, a.status === 201 ? undefined : a.json);
    await call(mara, "PUT", `/api/v3/repos/${repo}/collaborators/mara/${name}`, { permission: level === "read" ? "pull" : "push" });
    return String(a.json.token?.token ?? a.json.token);
  };
  const writer = await agent("ww-writer", R);
  const outsider = await agent("ww-outsider", OTHER);
  const reader = await agent("ww-reader", R, "read");
  const same0 = (x: unknown, repo: string) => JSON.stringify(x).replaceAll(repo, "<repo>").replaceAll(repo.split("/")[1] ?? "", "<name>");

  // Before the wiki has a page: a reader hears there are none; the outsider, the same as of nothing there.
  const empty = await tool(reader, "wiki_pages", { repo: R });
  check("no page yet: a reader's wiki_pages answers none", !empty.error && empty.data.pages?.length === 0, short(empty.text, 200));
  const [e1, e2] = [await tool(outsider, "wiki_pages", { repo: R }), await tool(outsider, "wiki_pages", { repo: NONE })];
  check("no page yet: the outsider is told the same as of a repository that isn't there", same0(e1, R) === same0(e2, NONE), { here: short(same0(e1, R), 200), nowhere: short(same0(e2, NONE), 200) });

  const s = await tool(writer, "save_wiki_page", { repo: R, page: "Home", content: "# Home\n\nalpha\n", base: null, message: "Start the wiki" });
  check("the writer starts the wiki", !s.error && s.data.saved === true, short(s.text));

  // What someone who can't read it is told: the same as of a repository that isn't there.
  const same = (x: unknown, repo: string) => JSON.stringify(x).replaceAll(repo, "<repo>").replaceAll(repo.split("/")[1] ?? "", "<name>");
  const look = async (token: string, repo: string) => ({
    wiki_pages: await tool(token, "wiki_pages", { repo }),
    read_file: await tool(token, "read_file", { repo: `${repo}.wiki`, path: "Home.md" }),
    list_tree: await tool(token, "list_tree", { repo: `${repo}.wiki` }),
    log: await tool(token, "log", { repo: `${repo}.wiki` }),
    search: await tool(token, "search", { repo: `${repo}.wiki`, query: "alpha" }),
    save_wiki_page: await tool(token, "save_wiki_page", { repo, page: "Home", content: "planted\n", base: null }),
  });
  const here = await look(outsider, R), nowhere = await look(outsider, NONE);
  for (const k of Object.keys(here) as (keyof typeof here)[])
    check(`the outsider is told the same as of a repository that isn't there: ${k}`, same(here[k], R) === same(nowhere[k], NONE), { here: short(same(here[k], R), 200), nowhere: short(same(nowhere[k], NONE), 200) });
  for (const who of [["the outsider", outsider], ["signed out", null]] as const)
    for (const p of ["", "/contents/Home.md"]) {
      const a = await call(who[1], "GET", `/api/v3/repos/${R}.wiki${p}`), b = await call(who[1], "GET", `/api/v3/repos/${NONE}.wiki${p}`);
      check(`${who[0]}, REST ${p || "the repository"}: the same`, a.status === b.status && same(a.json, R) === same(b.json, NONE), [a.status, b.status]);
    }
  check("the planted page wasn't saved", !(await tool(writer, "read_file", { repo: `${R}.wiki`, path: "Home.md" })).text.includes("planted"));

  // REST answers 404 for owner/x.wiki even to its writer, as GitHub does; MCP and git still read it.
  check("REST: the writer gets 404 for the wiki", (await call(writer, "GET", `/api/v3/repos/${R}.wiki`)).status === 404);
  check("MCP: the writer reads it", (await tool(writer, "read_file", { repo: `${R}.wiki`, path: "Home.md" })).text.includes("alpha"));

  // A page's limits.
  const long = await tool(writer, "save_wiki_page", { repo: R, page: "x".repeat(256), content: "too long a name\n", base: null });
  check("a page named over 255 bytes is refused", long.error, short(long.text, 200));
  const bare = await tool(writer, "save_wiki_page", { repo: R, page: ".md", content: "no name\n", base: null });
  check("`.md` alone isn't a page", bare.error, short(bare.text, 200));
  const blob = (await tool(writer, "read_file", { repo: `${R}.wiki`, path: "Home.md" })).data.sha;
  const commits = async () => { const l = await tool(writer, "log", { repo: `${R}.wiki` }); return JSON.stringify(l.data).match(/"sha"/g)?.length ?? 0; };
  const before = await commits();
  const again = await tool(writer, "save_wiki_page", { repo: R, page: "Home", content: "# Home\n\nalpha\n", base: blob });
  check("saving a page as it is makes no commit, and says so", !again.error && again.data.unchanged === true && (await commits()) === before, short(again.text, 200));
  const listed = await tool(writer, "wiki_pages", { repo: R });
  check("the wiki lists only Home", JSON.stringify(listed.data.pages?.map((p: any) => p.name)) === '["Home"]', listed.data.pages?.map((p: any) => p.name));
}
