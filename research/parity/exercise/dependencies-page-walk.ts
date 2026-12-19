// Issue dependencies on the issue page (githost/githost#185): Relationships in the sidebar, Blocked by and
// Blocking, added by number under Edit and taken off with ×, as a writer and as a reader who has no Edit.
// A walk for githost's scripts/look.ts, or for walk-here.ts on a running githost; main c3e3e7b7ff or later for
// the page, de6f22b746 or later for the loop's refusal.
//
// mara owns a public repository with four issues. As mara: #3 is marked blocked by #1 and blocking #4 from
// the page; the sidebar, the timeline and the Issues list say so; a loop (#1 blocked by #3) and a number
// that isn't there are refused, and what the page says is kept; × takes #1 off. As a reader: signed out,
// and, under walk-here.ts, rhea signed in with no role: the sidebar lists both, with no Edit and no ×.
// It makes its own repository and changes nothing else.
export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  const mara = seed.token as string;
  const R = "mara/deps-page";
  const short = (x: unknown, n = 300) => (typeof x === "string" ? x : JSON.stringify(x) ?? "").slice(0, n);
  const pause = () => new Promise((r) => setTimeout(r, 800));
  const rest = async (method: string, path: string, body?: unknown) => {
    await pause();
    const r = await fetch(`${base}${path}`, { method, headers: { authorization: `Bearer ${mara}`, accept: "application/json", "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body) });
    const t = await r.text();
    let json: any = t;
    try { json = JSON.parse(t); } catch { /* text */ }
    return { status: r.status, json };
  };
  const text = async (p: any) => (await p.locator("body").innerText()).replace(/\s+/g, " ");
  const side = (p: any) => p.locator("section, aside, div").filter({ has: p.locator("h2", { hasText: "Relationships" }) }).last();

  check("made the repository", (await rest("POST", "/api/v3/user/repos", { name: "deps-page", private: false, auto_init: true })).status === 201);
  for (const title of ["Lay the floor", "Paint the walls", "Move in", "Have friends over"]) await rest("POST", `/api/v3/repos/${R}/issues`, { title });
  const blockers = async (n: number, which: "blocked_by" | "blocking") => {
    const r = await rest("GET", `/api/v3/repos/${R}/issues/${n}/dependencies/${which}`);
    return Array.isArray(r.json) ? r.json.map((i: any) => i.number).sort() : r.status;
  };

  // As mara, a writer.
  const mark = async (label: "Mark as blocked by" | "Mark as blocking", n: string) => {
    await page.goto(`${base}/${R}/issues/3`);
    await page.locator("summary", { hasText: "Edit" }).filter({ has: page.locator(".sr-only", { hasText: "relationships" }) }).first().click();
    await page.getByLabel(`${label} issue number`).fill(n);
    await Promise.all([page.waitForLoadState("load"), page.getByRole("button", { name: label, exact: true }).click()]);
    await page.waitForTimeout(600);
  };
  await mark("Mark as blocked by", "1");
  check("from the page: #3 is blocked by #1", JSON.stringify(await blockers(3, "blocked_by")) === "[1]", await blockers(3, "blocked_by"));
  await mark("Mark as blocking", "#4");
  check("from the page, with a #: #3 blocks #4", JSON.stringify(await blockers(3, "blocking")) === "[4]", await blockers(3, "blocking"));
  await page.goto(`${base}/${R}/issues/3`);
  const s3 = await side(page).innerText().catch(() => "");
  check("the sidebar lists Blocked by #1 and Blocking #4", /Blocked by[\s\S]*Lay the floor[\s\S]*#1/.test(s3) && /Blocking[\s\S]*Have friends over[\s\S]*#4/.test(s3), short(s3, 400));
  const t3 = await text(page);
  check("the timeline says it was marked blocked by #1", /marked this as blocked by #1/.test(t3), short(t3.match(/.{0,60}blocked by.{0,60}/g) ?? [], 400));
  await w.shot("deps-writer", true);
  await page.goto(`${base}/${R}/issues/4`);
  const s4 = await side(page).innerText().catch(() => "");
  check("#4's sidebar lists Blocked by #3", /Blocked by[\s\S]*Move in[\s\S]*#3/.test(s4), short(s4, 300));
  await page.goto(`${base}/${R}/issues`);
  const row3 = await page.locator("li, tr, [role=row]").filter({ hasText: "Move in" }).first().innerText().catch(() => "");
  const row2 = await page.locator("li, tr, [role=row]").filter({ hasText: "Paint the walls" }).first().innerText().catch(() => "");
  check("the Issues list says #3 is Blocked, and not #2", /Blocked/.test(row3) && !/Blocked/.test(row2), { row3: short(row3, 200), row2: short(row2, 200) });
  await w.shot("deps-list", true);

  // A loop and a number that isn't there, from the page.
  await page.goto(`${base}/${R}/issues/1`);
  await page.locator("summary", { hasText: "Edit" }).filter({ has: page.locator(".sr-only", { hasText: "relationships" }) }).first().click();
  await page.getByLabel("Mark as blocked by issue number").fill("3");
  await Promise.all([page.waitForLoadState("load"), page.getByRole("button", { name: "Mark as blocked by", exact: true }).click()]);
  const loopSaid = await text(page);
  check("a loop from the page is refused", JSON.stringify(await blockers(1, "blocked_by")) === "[]", await blockers(1, "blocked_by"));
  check("and the page says why", /loop/i.test(loopSaid), short(loopSaid.match(/.{0,80}loop.{0,80}/i)?.[0] ?? loopSaid.slice(0, 200)));
  await w.shot("deps-loop", true);
  await mark("Mark as blocked by", "999");
  const unknown = await text(page);
  check("a number that isn't there is refused", JSON.stringify(await blockers(3, "blocked_by")) === "[1]", await blockers(3, "blocked_by"));
  check("and the page names the number", /999/.test(unknown), short(unknown.slice(0, 300)));
  await w.shot("deps-unknown", true);

  // As readers: signed out, and someone signed in with no role.
  const readers: [string, string | null][] = [["signed out", null]];
  if (typeof w.tokenOf === "function") readers.push(["rhea, with no role", w.tokenOf("rhea")]);
  for (const [who, token] of readers) {
    const ctx = await w.context.browser().newContext({ viewport: { width: 1440, height: 900 } });
    if (token !== null) await ctx.addCookies([{ name: "githost_session", value: token, url: base }]);
    const p = await ctx.newPage();
    await p.goto(`${base}/${R}/issues/3`);
    const s = await side(p).innerText().catch(() => "");
    check(`${who}: the sidebar lists both`, /Blocked by[\s\S]*#1/.test(s) && /Blocking[\s\S]*#4/.test(s), short(s, 300));
    const edit = await p.locator("summary .sr-only", { hasText: "relationships" }).count();
    const offs = await p.locator("button[aria-label^='Remove:']").count();
    check(`${who}: no Edit and no ×`, edit === 0 && offs === 0, { edit, offs });
    if (who === "signed out") await p.screenshot({ path: `${process.env.TMPDIR}/walks/deps-reader.png`, fullPage: true }).catch(() => {});
    await ctx.close();
  }

  // × takes #1 off, as mara.
  await page.goto(`${base}/${R}/issues/3`);
  await Promise.all([page.waitForLoadState("load"), page.locator("button[aria-label='Remove: #1 no longer blocks #3']").click()]);
  await page.waitForTimeout(600);
  check("× takes #1 off", JSON.stringify(await blockers(3, "blocked_by")) === "[]", await blockers(3, "blocked_by"));
  const after = await side(page).innerText().catch(() => "");
  check("and the sidebar no longer lists it", !/Lay the floor/.test(after), short(after, 300));
}
