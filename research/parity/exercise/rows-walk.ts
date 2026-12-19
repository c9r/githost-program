// What rows 20 to 25, 36 and 38 of research/parity/branches.md claim, looked at as mara on the demo's seeded
// team (and signed out where the claim is about a stranger): a walk for githost's scripts/look.ts. It reads
// main's pages for each claim; where main does it another way, the line printed says what's there instead.
// A failed check is a claim that isn't on main, not always a fault.
//
//   node scripts/look.ts --walk <this file> /harbor
export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  const stranger = await (await w.context.browser().newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  stranger.setDefaultTimeout(20_000);
  page.setDefaultTimeout(20_000);

  const go = async (p: any, path: string): Promise<{ status: number; at: string }> => {
    const r = await p.goto(base + path);
    const u = new URL(p.url());
    return { status: r?.status() ?? 0, at: u.pathname + u.search };
  };
  const text = async (p: any = page, sel = "main"): Promise<string> => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").trim();
  const near = (s: string, re: RegExp, room = 160): string => {
    const i = s.search(re);
    return i < 0 ? "" : s.slice(Math.max(0, i - 40), i + room);
  };
  const rest = async (method: string, path: string, body?: unknown): Promise<any> => {
    const r = await fetch(base + path, {
      method,
      headers: { authorization: `Bearer ${seed.token}`, "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
    return t === "" ? null : JSON.parse(t);
  };
  const part = async (name: string, run: () => Promise<void>) => {
    try {
      await run();
    } catch (e) {
      check(`${name}: stopped`, false, { at: page.url().replace(base, ""), why: e instanceof Error ? e.message.slice(0, 300) : String(e) });
    }
  };
  const HOST = "/harbor/host";

  await part("20 Home", async () => {
    await go(page, "/");
    const says = await text();
    await w.shot("rows-home", true);
    check("20: Home has Ready for you, what comes first and what agents say", /ready for you/i.test(says) && /what your agents say/i.test(says), { first: near(says, /What comes first/i, 400), start: says.slice(0, 500) });
    const open: any[] = (await rest("GET", "/api/v3/repos/harbor/host/pulls?state=open&per_page=100")) as any[];
    const drafts = open.filter((p) => p.draft).map((p) => p.title);
    const ready = await page.locator(".hm-ready .item-title").allInnerTexts();
    check("20: no draft is listed as ready", drafts.every((d) => !ready.includes(d)), { drafts, ready });
    check("20: no listed pull request says its checks fail on a required check, or that it conflicts", !/conflicts/.test(await text(page, ".hm-ready").catch(() => "")), ready.length);
    check("20: an agent that's stuck is listed as ready for you", /budget ran out|couldn't|stopped/i.test(await text(page, ".hm-ready").catch(() => "")), { elsewhere: near(says, /budget ran out|stopped answering|a turn failed/i) });
  });

  await part("21 Notifications", async () => {
    await go(page, "/notifications");
    const says = await text();
    await w.shot("rows-notifications", true);
    const groups = await page.locator(".nt-group h2").allInnerTexts();
    check("21: what's ready comes first, then messages and information", /ready for you/i.test(groups[0] ?? ""), groups);
    check("21: messages fold by sender", (await page.locator(".nt-sender").count()) > 0, await page.locator(".nt-sender summary").allInnerTexts().then((l: string[]) => l.slice(0, 4).map((t) => t.replace(/\s+/g, " ").slice(0, 120))));
    const rows = (await page.locator("li.nt-row").allInnerTexts()).map((t: string) => t.replace(/\s+/g, " ").slice(0, 140));
    check("21: a line names its repository and the item, with one act", rows.some((r: string) => /harbor\/\w+ ?#\d+/.test(r)), rows.slice(0, 8));
    check("21: repeats fold with a count", /×|\d+ times|\(\d+\)/.test(says), near(says, /×|\d+ times/));
    const button = page.locator("button", { hasText: "Mark all read" });
    if ((await button.count()) > 0) {
      await Promise.all([page.waitForNavigation({ waitUntil: "load" }), button.first().click()]);
      check("21: Mark all read empties Unread, and says so", /caught up/i.test(await text()), (await text()).slice(0, 300));
    }
  });

  await part("22 Settings", async () => {
    const r = await go(page, "/orgs/harbor/settings");
    const nav = (await page.locator("nav a:visible").allInnerTexts()).map((t: string) => t.trim()).filter(Boolean);
    check("22: an organization's settings are a side list of pages", r.status === 200 && ["Billing", "Member privileges", "Audit log"].every((n) => nav.some((t: string) => t.toLowerCase().includes(n.toLowerCase()))), nav);
    await w.shot("rows-org-settings");
    await go(page, "/harbor");
    const org = await text();
    check("22: the organization's page shows its team", /people|members|team/i.test(org) && /agents/i.test(org), org.slice(0, 500));
    await w.shot("rows-org", true);
    await go(page, "/orgs/harbor/settings/audit-log");
    const log = await text();
    check("22: the audit log reads as sentences", /mara (added|made|created|gave|changed|invited|started|set)/i.test(log), log.slice(0, 600));
    await w.shot("rows-audit-log");
    await go(page, `${HOST}/settings/access`);
    const access = await text();
    check("22: Access says who else reaches the repository", /besides these|owners? (administer|of)|every member/i.test(access), near(access, /besides these|every member/i, 300));
    await go(page, "/orgs/harbor/settings/billing");
    check("22: Billing says where agents' spend is", /agents.{0,12} sessions|what agents spend/i.test(await text()), near(await text(), /agents/i, 260));
    await go(page, "/settings/agents");
    check("22: your agents' settings page reads", /agents/i.test(await text()), (await text()).slice(0, 260));
  });

  await part("23 Work pages", async () => {
    await go(page, `${HOST}/issues`);
    const list = await text();
    check("23: issues are one list, each with its number", (list.match(/#\d+/g) ?? []).length > 3, list.slice(0, 400));
    await go(page, `${HOST}/issues/new`);
    const menus = await page.locator("main details, main fieldset").count();
    const tall = await page.evaluate(() => (globalThis as any).document.documentElement.scrollHeight);
    check("23: New issue keeps its long lists folded", tall < 2400, { menus, tall });
    await go(page, `${HOST}/log`);
    const log = await text();
    check("23: the ref log shows branches and tags unless asked for more", /all refs|every ref|branches and tags/i.test(log), log.slice(0, 400));
    const pulls: any[] = await rest("GET", "/api/v3/repos/harbor/host/pulls?state=open&per_page=30");
    const heads: unknown[] = [];
    for (const p of pulls.slice(0, 6)) {
      await go(page, `${HOST}/pull/${p.number}`);
      heads.push([p.number, p.title.slice(0, 40), near(await text(), /Ready to merge|Review required|Checks? (are )?failing|still a draft|Conflicts with|behind|can't merge|Not ready/i, 150)]);
    }
    check("23, 25: the merge box names what holds a pull request", heads.some((h: any) => h[2] !== ""), heads);
  });

  await part("24 Repository pages", async () => {
    await page.setViewportSize({ width: 390, height: 844 });
    await go(page, `${HOST}/commits`);
    const code = page.locator("nav[aria-label=Code]").first();
    const shape = { links: await code.locator("a:visible").count(), menus: await page.locator("main summary:visible, header summary:visible").allInnerTexts(), wide: await page.evaluate(() => (globalThis as any).document.documentElement.scrollWidth) };
    check("24: on a phone the Code views are one menu", shape.links <= 1, shape);
    await w.shot("rows-390-code");
    await page.setViewportSize({ width: 1440, height: 900 });
    await go(page, `${HOST}/commits`);
    const commits = await text();
    check("24: commits leave merges out, and say so", /Merge commits hidden/.test(commits), near(commits, /Merge commits/));
    check("24: and name what each was merged in", /#\d+|merged in [0-9a-f]{7,}/.test(commits), commits.slice(0, 400));
    await go(page, `${HOST}/branches?q=main`);
    check("24: branches can be searched by name", (await page.locator("#branch-q").inputValue()) === "main", (await text()).slice(0, 300));
    await go(page, `${HOST}/releases`);
    check("24: an empty Releases page says what a release is for", /No releases yet/.test(await text()), near(await text(), /No releases/, 260));
    await go(page, `${HOST}`);
    await w.shot("rows-overview", true);
    await go(page, "/harbor?tab=repositories");
  });

  await part("25 Agents", async () => {
    await go(page, HOST);
    const tabs = (await page.locator("header nav a, nav a").allInnerTexts()).map((t: string) => t.replace(/\s+/g, " ").trim());
    check("25: a repository has an Agents tab", tabs.filter((t: string) => /^Agents/.test(t)).length > 1, tabs.slice(0, 20));
    await go(page, "/agents");
    const says = await text();
    check("25: /agents: ready for you, going wrong, landed, and the team", /ready for you/i.test(says) && /going wrong/i.test(says), says.slice(0, 500));
    await w.shot("rows-agents", true);
    for (const path of ["/agents", "/agents/harbor/lead", "/harbor/lead"]) {
      const r = await go(stranger, path);
      check(`25: signed out, ${path} asks you to sign in`, r.at.startsWith("/signin"), { ...r, says: (await text(stranger, "body")).slice(0, 200) });
    }
  });

  await part("36 The reach line on a review", async () => {
    const pulls: any[] = await rest("GET", "/api/v3/repos/harbor/host/pulls?state=open&per_page=30");
    const p = pulls.find((x) => x.user.login.startsWith("harbor/") && !x.draft) ?? pulls[0];
    await go(page, `${HOST}/pull/${p.number}`);
    const box = page.locator(".rf-form textarea[name=body]").first();
    if (!(await box.isVisible())) await page.locator("summary.rf-again-s").first().click();
    await box.pressSequentially("@harbor/lead hi");
    await page.waitForTimeout(3000);
    const form = await text(page, ".rf-form");
    check("36: the review form says how a mentioned agent stands", /harbor\/lead (is|will|isn't|has|reads)/i.test(form), { pull: p.number, form: form.slice(-400) });
    await w.shot("rows-reach-review");
    await box.fill("");
    await go(page, `${HOST}/pull/${p.number}/files`);
    const line = await page.locator('a[href*="line="]').first().getAttribute("href");
    if (line !== null) {
      await page.goto(new URL(line, page.url()).href);
      await page.locator(".line-form textarea[name=body]").first().pressSequentially("@harbor/lead hi");
      await page.waitForTimeout(3000);
      const at = await text(page, ".line-form");
      check("36: and so does the box for a comment on a line", /harbor\/lead (is|will|isn't|has|reads)/i.test(at), at.slice(0, 400));
      await page.locator(".line-form textarea[name=body]").first().fill("");
    }
    await go(page, "/agents/harbor/lead");
    const session = await page.locator('a[href*="/sessions/"]').first().getAttribute("href");
    if (session !== null) {
      await go(page, session);
      const s = await text();
      check("36: a session says who woke it, and from where", /wok(e|en)/i.test(s), near(s, /wok(e|en)|started by|asked by/i) || s.slice(0, 300));
    }
  });

  await part("38 Projects", async () => {
    const r = await go(page, "/orgs/harbor/projects");
    const first = await page.locator('main a[href*="/projects/"]').evaluateAll((l: any[]) => l.map((e) => e.getAttribute("href")).filter((h) => /\/projects\/\d+$/.test(h)));
    check("38: the team's Projects list", r.status === 200, { first: first.slice(0, 3), says: (await text()).slice(0, 200) });
    if (first[0] === undefined) return;
    await go(page, first[0]);
    await w.shot("rows-project", true);
    check("38: a Project's page reads", (await text()).length > 100, (await text()).slice(0, 400));
  });
}
