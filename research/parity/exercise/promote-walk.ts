// `promote` over MCP as a walk for githost's scripts/look.ts: a checklist item of a numbered issue becomes an
// issue, and its parent's sub-issue, in the tool's answer, in REST and on both pages. Needs githost main
// b34f9b6604 or later.
//
//   node scripts/look.ts --walk <this file> /harbor
//
// It makes its own private repository, mara/promote-walk, and changes nothing else.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  const R = "mara/promote-walk";
  const PROTOCOL = "2026-07-28";
  // Writes by one token are spaced, since a burst meets the secondary rate limit.
  const pause = () => new Promise((r) => setTimeout(r, 1200));

  const rest = async (method: string, path: string, body?: unknown) => {
    if (method !== "GET") await pause();
    const r = await fetch(base + path, {
      method,
      headers: { authorization: `Bearer ${seed.token}`, accept: "application/json", "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await r.text();
    let json: any = text;
    try { json = JSON.parse(text); } catch {}
    return { status: r.status, json };
  };
  const tool = async (name: string, args: Record<string, unknown>): Promise<{ error: boolean; data: any; text: string }> => {
    if (name !== "issue") await pause();
    const r = await fetch(base + "/mcp", {
      method: "POST",
      headers: {
        authorization: `Bearer ${seed.token}`, "content-type": "application/json", accept: "application/json, text/event-stream",
        "mcp-protocol-version": PROTOCOL, "mcp-method": "tools/call", "mcp-name": name,
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args, _meta: { "io.modelcontextprotocol/protocolVersion": PROTOCOL, "io.modelcontextprotocol/clientInfo": { name: "promote-walk", version: "0" }, "io.modelcontextprotocol/clientCapabilities": {} } } }),
    });
    const t = await r.text();
    const line = t.split("\n").find((l) => l.startsWith("data:"));
    let a: any;
    try { a = JSON.parse(line ? line.slice(5) : t); } catch { a = { error: `${r.status} ${t.slice(0, 300)}` }; }
    const text = a.result?.content?.map((x: any) => x.text).join("\n") ?? JSON.stringify(a.error ?? a);
    return { error: a.result === undefined || a.result.isError === true, data: a.result?.structuredContent ?? {}, text: text.slice(0, 400) };
  };
  const at = (n: number, rest = "") => `/api/v3/repos/${R}/issues/${n}${rest}`;
  const subs = async (n: number): Promise<number[]> => {
    const r = await rest("GET", at(n, "/sub_issues"));
    return Array.isArray(r.json) ? r.json.map((i: any) => i.number) : [];
  };

  const made = await rest("POST", "/api/v3/user/repos", { name: R.split("/")[1], private: true, auto_init: true });
  check("made the repository", made.status === 201, made.status);

  const opened = await tool("open_issue", { repo: R, title: "Ship the spring release", markdown: "- [ ] Ship the widget\n- [ ] Write it up\n- [ ] Tell everyone\n" });
  const parent = Number(opened.data.number);
  check("opened the parent", !opened.error && parent > 0, opened.text);

  // By `number`, by `number` sent as text, and by `subject`, as a session that began before would.
  const ways: [string, Record<string, unknown>, string][] = [
    ["number", { number: parent }, "Ship the widget"],
    ["a number as text", { number: String(parent) }, "Write it up"],
    ["subject", { subject: String(parent) }, "Tell everyone"],
  ];
  const children: number[] = [];
  for (const [how, which, item] of ways) {
    const p = await tool("promote", { repo: R, ...which, item });
    const child = Number(p.data.number);
    children.push(child);
    check(`promote by ${how}: opened, and the answer names its parent`, !p.error && child > parent && p.data.parent === parent, p.text);
    const up = await rest("GET", at(child, "/parent"));
    check(`promote by ${how}: REST gives its parent`, up.status === 200 && up.json.number === parent, { status: up.status, number: up.json?.number });
    const one = await tool("issue", { repo: R, number: child });
    check(`promote by ${how}: MCP's issue names the parent`, JSON.stringify(one.data.issue?.parent ?? null).includes(String(parent)), one.data.issue?.parent);
  }
  check("REST lists them as its sub-issues, in order", JSON.stringify(await subs(parent)) === JSON.stringify(children), await subs(parent));
  const body = String((await rest("GET", at(parent))).json.body);
  check("each item's line names its issue", children.every((c) => body.includes(`(#${c})`)) && !body.includes("[ ]"), body);

  // Both pages, as a person sees them.
  const [first = 0] = children;
  await page.goto(`${base}/${R}/issues/${parent}`);
  const parentText = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  check("the parent's page counts them", /0 of 3 sub-issues done/.test(parentText), parentText.slice(0, 600));
  check("and links each", (await page.locator(`body a[href$="/issues/${first}"]`).count()) > 0);
  await w.shot("parent", true);
  await page.goto(`${base}/${R}/issues/${first}`);
  const childText = (await page.locator("body").innerText()).replace(/\s+/g, " ");
  check("the child's page says whose sub-issue it is", childText.includes(`Sub-issue of #${parent}`), childText.slice(0, 600));
  await w.shot("child", true);

  const closed = await rest("PATCH", at(first), { state: "closed" });
  const summary = (await rest("GET", at(parent))).json.sub_issues_summary;
  check("closing one counts it done on the parent", closed.status === 200 && summary?.completed === 1 && summary?.total === 3, summary);

  // As deep as sub-issues go: the next is still opened, and the answer says why it has no parent.
  let last = children[1] ?? 0;
  let refused: { error: boolean; data: any; text: string } | null = null;
  for (let depth = 0; depth < 12 && refused === null; depth++) {
    await rest("PATCH", at(last), { body: "- [ ] One deeper\n" });
    const p = await tool("promote", { repo: R, number: last, item: "One deeper" });
    if (p.error || p.data.parent === null) refused = p;
    else last = Number(p.data.number);
  }
  const alone = Number(refused?.data.number);
  check("too deep: still opened, with no parent and the reason", refused !== null && !refused.error && alone > last && typeof refused.data.parent_refused === "string" && /deep/.test(refused.data.parent_refused), refused?.text);
  if (alone > 0) check("and REST gives it none", (await rest("GET", at(alone, "/parent"))).status === 404);
}
