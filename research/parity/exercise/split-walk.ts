// Split view on a pull request's files (githost/githost#294 part 2, main 8d0154e39a or later). A walk for
// walk-here.ts, as ines. A public pull request of mara's changes one line of a file and adds another.
// Signed in, Unified and Split are a pair of radio buttons that post to /-/diff-view, are remembered, and put
// ?diff=split in the address. At 1440 a pair's old and new sit side by side, and at 390 they stack. A comment
// opened from a line's number in split view has its form under that pair, and is kept on the side it was
// opened on. Signed out, Split is a link, and ?w=1&diff=split keeps both. The walk puts mara's choice back to
// Unified at the end.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  const mara = seed.token as string;
  const R = "mara/split-walk";
  const short = (x: unknown, n = 300) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").replace(/\s+/g, " ").slice(0, n);
  const pause = () => new Promise((r) => setTimeout(r, 700));
  const call = async (token: string | null, method: string, path: string, body?: unknown) => {
    await pause();
    const r = await fetch(`${base}${path}`, { method, headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), accept: "application/json", "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await r.text();
    let json: any = t;
    try { json = JSON.parse(t); } catch { /* text */ }
    return { status: r.status, json };
  };
  const put = (repo: string, path: string, content: string, branch: string, sha?: string) =>
    call(mara, "PUT", `/api/v3/repos/${repo}/contents/${path}`, { message: `Change ${path}`, content: Buffer.from(content).toString("base64"), branch, ...(sha ? { sha } : {}) });

  check("made the repository", (await call(mara, "POST", "/api/v3/user/repos", { name: "split-walk", private: false, auto_init: true })).status === 201);
  await put(R, "words.md", "The first line.\nThe old second line.\nThe third line.\n", "main");
  const main = (await call(mara, "GET", `/api/v3/repos/${R}/git/ref/heads/main`)).json?.object?.sha;
  await call(mara, "POST", `/api/v3/repos/${R}/git/refs`, { ref: "refs/heads/edit", sha: main });
  const sha = (await call(mara, "GET", `/api/v3/repos/${R}/contents/words.md?ref=edit`)).json?.sha;
  await put(R, "words.md", "The first line.\nThe new second line.\nThe third line.\nA fourth line.\n", "edit", sha);
  const pr = await call(mara, "POST", `/api/v3/repos/${R}/pulls`, { title: "Change the second line", head: "edit", base: "main" });
  check("opened the pull request", pr.status === 201, pr.status);
  const n = pr.json?.number;
  const files = `${base}/${R}/pull/${n}/files`;

  // The pair holding old line 2 and new line 2, and where its two code cells sit.
  const pairOf = (p: any) => p.locator("table.code.split tr.pair", { hasText: "The old second line." });
  const sides = async (p: any) => {
    const row = pairOf(p);
    const l = await row.locator("td.code:not(.r)").boundingBox();
    const r = await row.locator("td.code.r").boundingBox();
    return { left: await row.locator("td.code:not(.r)").innerText().catch(() => ""), right: await row.locator("td.code.r").innerText().catch(() => ""), l, r };
  };

  // Signed in, at 1440.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(files);
  const unified = page.getByRole("radio", { name: "Unified" });
  const split = page.getByRole("radio", { name: "Split" });
  check("signed in: Unified and Split are radio buttons beside Hide whitespace, Unified chosen", (await unified.count()) === 1 && (await split.count()) === 1 && (await unified.isChecked()) && (await page.getByLabel("Hide whitespace").count()) === 1);
  check("unified: no split table", (await page.locator("table.code.split").count()) === 0);
  await Promise.all([page.waitForURL(/[?&]diff=split/), split.check()]);
  let s = await sides(page);
  check("chose Split: the address says diff=split, and old line 2 is beside new line 2", /The old second line/.test(s.left) && /The new second line/.test(s.right) && s.l !== null && s.r !== null && s.r.x > s.l.x + s.l.width - 1 && Math.abs(s.r.y - s.l.y) < 2, { url: page.url(), left: s.left, right: s.right, l: s.l, r: s.r });
  const added = page.locator("table.code.split tr.pair", { hasText: "A fourth line." });
  check("an added line has an empty old side", (await added.locator("td.code.none").count()) === 1 && (await added.locator("td.code.r.add").count()) === 1);
  await w.shot("split-1440", true);
  await page.goto(files);
  check("remembered: the page without ?diff is still split", (await page.locator("table.code.split").count()) > 0 && (await page.getByRole("radio", { name: "Split" }).isChecked()));

  // A line comment in split view: from new line 2's number, and from old line 2's.
  for (const [side, label, words] of [["RIGHT", "Comment on new line 2 of words.md", "On the new second line, from split view."], ["LEFT", "Comment on old line 2 of words.md", "On the old second line, from split view."]] as const) {
    const plus = page.getByRole("link", { name: label });
    check(`${label}: a link on its number`, (await plus.count()) === 1, await plus.count());
    await Promise.all([page.waitForURL(/[?&]line=/), plus.click()]);
    const form = page.locator("form.line-form");
    const under = await page.evaluate(() => {
      const f = document.querySelector("form.line-form");
      const prev = f?.closest("tr")?.previousElementSibling;
      return { pair: prev?.classList.contains("pair") ?? false, text: prev?.textContent?.replace(/\s+/g, " ").trim().slice(0, 120) ?? "" };
    });
    check(`${side === "RIGHT" ? "new" : "old"} line 2: the form opens under its pair, still split`, (await form.count()) === 1 && under.pair && /second line/.test(under.text) && (await page.locator("table.code.split").count()) > 0, { url: page.url(), under });
    await form.locator("textarea").fill(words);
    await Promise.all([page.waitForLoadState("load"), form.getByRole("button", { name: "Add single comment" }).click()]);
    await page.waitForTimeout(1500);
    const got = ((await call(mara, "GET", `/api/v3/repos/${R}/pulls/${n}/comments`)).json ?? []).find((c: any) => c.body === words);
    check(`REST has it on line 2, side ${side}`, got?.line === 2 && got?.side === side && got?.path === "words.md", short(got && { line: got.line, side: got.side, path: got.path }, 200));
  }
  await page.goto(files);
  const notes = await page.evaluate(() => [...document.querySelectorAll("table.code.split tr.note")].map((t) => ({ after: t.previousElementSibling?.classList.contains("pair") || t.previousElementSibling?.classList.contains("note"), text: t.textContent?.replace(/\s+/g, " ").trim().slice(0, 80) })));
  check("split view shows both comments under the pair", notes.filter((x) => /from split view/.test(x.text ?? "") && x.after).length === 2, notes);
  await w.shot("split-comments", true);

  // At 390, the pair stacks: new under old.
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(files);
  s = await sides(page);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth);
  check("at 390: old and new stack, new under old, and the page doesn't scroll sideways", s.l !== null && s.r !== null && s.r.y >= s.l.y + s.l.height - 1 && wide <= 391, { l: s.l, r: s.r, scrollWidth: wide });
  await w.shot("split-390", true);
  await page.setViewportSize({ width: 1440, height: 900 });

  // Signed out: links, and ?w=1&diff=split kept together.
  const out = await w.context.browser().newContext({ viewport: { width: 1440, height: 900 } });
  const op = await out.newPage();
  await op.goto(`${base}/${R}/pull/${n}/files`);
  const link = op.getByRole("link", { name: "Split", exact: true });
  check("signed out: Split is a link, with no radio buttons", (await link.count()) === 1 && (await op.getByRole("radio").count()) === 0, { links: await link.count() });
  await Promise.all([op.waitForURL(/[?&]diff=split/), link.click()]);
  check("signed out: following it shows the pair side by side", (await op.locator("table.code.split").count()) > 0, op.url());
  const hide = op.getByRole("link", { name: "Hide whitespace" });
  await Promise.all([op.waitForURL(/[?&]w=1/), hide.click()]);
  check("and Hide whitespace then keeps split: ?w=1 and diff=split together", /[?&]diff=split/.test(op.url()) && (await op.locator("table.code.split").count()) > 0, op.url());
  check("and offers Unified back", (await op.getByRole("link", { name: "Unified", exact: true }).count()) === 1);
  await out.close();

  // Put mara's choice back.
  await page.goto(files);
  await Promise.all([page.waitForURL(/[?&]diff=unified|^(?!.*diff=split)/), page.getByRole("radio", { name: "Unified" }).check()]);
  await page.waitForTimeout(800);
  await page.goto(files);
  check("put back: mara's files are unified again", (await page.locator("table.code.split").count()) === 0);
}
