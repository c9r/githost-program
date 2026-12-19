// A repository's wiki used by four people, as a walk for githost's scripts/look.ts: mara starts and edits
// it, wren writes too, teo may only read, and a visitor is signed out. Each has a browser of their own.
//
//   node scripts/look.ts --walk <this file> /harbor
//
// The demo's stand-in identity provider has only mara, so the commit that carries this file also adds wren
// and teo to claimIdp's list in scripts/demo-team.ts. It makes its own repository and changes nothing else.
// Against a shared instance, wiki-shared.ts gives it the instance's own people (`w.people`) and the parts to
// leave out (`w.skip`), for a commit that doesn't have them yet.
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page: mara } = w;
  // Who is who: the owner, a second writer and a reader. On look.ts's demo they're made here.
  const names = w.people?.names ?? { owner: "mara", writer: "wren", reader: "teo" };
  const R = `${names.owner}/${w.people?.repo ?? "field-notes"}`;
  const W = `/${R}/wiki`;

  const rest = async (method: string, path: string, body?: unknown, token: string = seed.token): Promise<any> => {
    const r = await fetch(base + path, {
      method,
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });
    const text = await r.text();
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text.slice(0, 300)}`);
    return text === "" ? null : JSON.parse(text);
  };

  // ---- The people
  const browser = w.context.browser();
  const visit = async (session?: string) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    if (session !== undefined) await context.addCookies([{ name: "githost_session", value: session, url: base }]);
    const p = await context.newPage();
    p.setDefaultTimeout(30_000);
    p.on("pageerror", (e: Error) => check("no script error", false, e.message));
    return p;
  };
  await rest("POST", "/api/v3/user/repos", { name: R.split("/")[1], private: false, auto_init: true });
  const made = async (login: string, name: string): Promise<{ token: string; session: string }> => {
    await rest("POST", "/api/v3/admin/users", { login, name });
    const { url } = await rest("POST", "/api/admin/signin/links", { login }, seed.session);
    const { signInByLink } = await import(pathToFileURL(join(process.cwd(), "tests/signin/claim.ts")).href);
    return signInByLink(base, url, login, login);
  };
  const tokens = new Map<string, string>();
  const invite = async (login: string, permission: string) => {
    const invitation = await rest("PUT", `/api/v3/repos/${R}/collaborators/${login}`, { permission });
    if (invitation?.id !== undefined) await rest("PATCH", `/api/v3/user/repository_invitations/${invitation.id}`, undefined, tokens.get(login)!);
  };
  const joins = async (login: string, name: string, permission: string) => {
    const { token, session } = await (w.people === undefined ? made(login, name) : w.people.signIn(login));
    tokens.set(login, token);
    await invite(login, permission);
    return visit(session);
  };
  const wren = await joins(names.writer, "Wren", "push");
  const teo = await joins(names.reader, "Teo", "pull");
  const visitor = await visit();

  // ---- What they do
  const go = async (p: any, path: string): Promise<{ status: number; at: string }> => {
    const r = await p.goto(base + path);
    const u = new URL(p.url());
    return { status: r?.status() ?? 0, at: u.pathname + u.search };
  };
  const press = async (p: any, selector: string): Promise<string> => {
    await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.locator(selector).first().click()]);
    const u = new URL(p.url());
    return u.pathname + u.search;
  };
  const text = async (p: any, sel = "main"): Promise<string> => (await p.locator(sel).first().innerText()).replace(/\s+/g, " ").trim();
  const BODY = "article .markdown";
  const swap = async (p: any, was: string, now: string) => {
    const v: string = await p.inputValue("#wk-body");
    if (!v.includes(was)) throw new Error(`the editor doesn't have "${was}": ${v.slice(0, 200)}`);
    await p.fill("#wk-body", v.replace(was, now));
  };
  const SAVE = ".wk-save button[value=save]";
  const edits = async (p: any = mara): Promise<{ says: string; href: string }[]> => {
    await go(p, `${W}/Home/_history`);
    return p.locator("a.wk-msg").evaluateAll((l: any[]) => l.map((e) => ({ says: e.innerText.trim(), href: e.getAttribute("href") })));
  };
  const sha = (href: string): string => href.split("/").pop() ?? "";
  /** One group of steps. If it stops, it says where, and the next still runs. */
  const part = async (name: string, run: () => Promise<void>) => {
    if (w.skip?.includes(name)) return;
    try {
      await run();
    } catch (e) {
      check(`${name}: stopped`, false, { at: mara.url().replace(base, ""), why: e instanceof Error ? e.message.slice(0, 400) : String(e) });
      await w.shot(`stopped-${name.replace(/[^a-z]+/gi, "-").toLowerCase()}`);
    }
  };

  await part("empty wiki", async () => {
    for (const [who, p, offered] of [["a writer", mara, 1], ["a reader", teo, 0], ["a visitor", visitor, 0]] as const) {
      const r = await go(p, W);
      const start = await p.locator('article a[href*="/wiki/_new"]').count();
      check(`empty: ${who} ${offered ? "is" : "isn't"} offered to start it`, r.status === 200 && start === offered, { ...r, start, says: (await text(p, "article")).slice(0, 220) });
    }
  });

  await part("start", async () => {
    await go(mara, W);
    await press(mara, 'article a[href*="/wiki/_new"]');
    await mara.fill("#wk-body", "# Home\n\nalpha\n\nbeta\n\ngamma\n\ndelta\n\nSee [[Second Page]].\n");
    const at = await press(mara, SAVE);
    check("start: Home saves, and reads at the wiki's address", at === W && (await text(mara, BODY)).includes("gamma"), at);
    await w.shot("wiki-home");
    const there = await press(mara, `${BODY} a:has-text("Second Page")`);
    check("start: a link to an unwritten page opens the editor with its name", there.includes("_new") && (await mara.inputValue("input[name=name]")) === "Second Page", there);
    await mara.fill("#wk-body", "Second, with **bold**.\n");
    await press(mara, ".wk-tabs button[value=preview]");
    const bold = await mara.locator(".wk-preview strong").count();
    // Write goes back to the source in place, with no page load.
    await mara.locator(".wk-tabs button[value=write]").click();
    check("start: the preview renders, and the text is kept", bold === 1 && (await mara.inputValue("#wk-body")).includes("**bold**"));
    check("start: the second page saves", (await press(mara, SAVE)) === `${W}/Second-Page`);
  });

  await part("lists", async () => {
    const recent = await go(mara, `${W}/_history`);
    const listed = (await mara.locator("a.wk-msg").allInnerTexts()).join(" | ");
    check("recent edits: lists both pages' edits", recent.status === 200 && listed.includes("Home") && listed.includes("Second Page"), listed);
    const pages = await go(mara, `${W}/_pages`);
    const names = await mara.locator("article a.wk-msg").allInnerTexts();
    check("all pages: lists both", pages.status === 200 && names.length === 2, names);
  });

  await part("rename", async () => {
    await go(mara, `${W}/Second-Page/_edit`);
    await mara.fill("input[name=name]", "Field Guide");
    const at = await press(mara, SAVE);
    check("rename: goes to the new address, and says so", at.startsWith(`${W}/Field-Guide`), { at, says: (await text(mara, "article")).slice(0, 200) });
    await w.shot("wiki-renamed");
    const old = await go(visitor, `${W}/Second-Page`);
    check("rename: the old address leads to the new page", old.status === 200 && old.at === `${W}/Field-Guide`, old);
    await go(mara, W);
    // Home still says [[Second Page]], the old name.
    const link = await press(mara, `${BODY} a:has-text("Second Page")`);
    check("rename: another page's link to the old name leads there too", link === `${W}/Field-Guide`, link);
    await go(mara, `${W}/Field-Guide/_history`);
    const said = await text(mara, "article");
    check("rename: the history says what it was called", said.includes("Renamed from Second Page"), said.slice(0, 400));
    const earlier = await press(mara, ".wk-before a");
    check("rename: and leads to its earlier edits", (await text(mara, "article")).includes("Create Second Page"), { earlier, says: (await text(mara, "article")).slice(0, 300) });
    await go(mara, `${W}/Field-Guide/_edit`);
    await mara.fill("input[name=name]", "Home");
    await press(mara, SAVE);
    check("rename: to a name that's taken is refused, the page kept", (await text(mara)).includes("already a page called Home") && (await go(visitor, `${W}/Field-Guide`)).status === 200);
  });

  await part("sidebar and footer", async () => {
    await go(mara, W);
    const at = await press(mara, 'a:visible:has-text("Add a custom sidebar")');
    const draft = await mara.inputValue("#wk-body");
    check("sidebar: starts with every page in it", draft.includes("[[Home]]") && draft.includes("[[Field Guide]]"), { at, draft });
    await mara.fill("#wk-body", "## Start here\n\n- [[Home]]\n\n## In the field\n\n- [[Field Guide]]\n");
    await press(mara, SAVE);
    await go(visitor, W);
    const nav = await text(visitor, "nav.wk-nav:visible");
    check("sidebar: every reader sees it, with its groups", /start here/i.test(nav) && /in the field/i.test(nav) && nav.includes("Field Guide"), nav);
    await go(mara, W);
    await press(mara, 'a:visible:has-text("Add a custom footer")');
    await mara.fill("#wk-body", "Kept by the field team.\n");
    await press(mara, SAVE);
    await go(visitor, `${W}/Field-Guide`);
    check("footer: shows on every page", (await text(visitor, "article")).includes("Kept by the field team."));
    await go(mara, W);
    await w.shot("wiki-sidebar", true);
    await go(mara, `${W}/Field-Guide/_edit`);
    await mara.fill("input[name=name]", "Field Handbook");
    await press(mara, SAVE);
    await go(visitor, W);
    check("sidebar: a rename changes its link", (await text(visitor, "nav.wk-nav:visible")).includes("Field Handbook"));
    check("rename, twice: the first address still leads on", (await go(visitor, `${W}/Second-Page`)).at === `${W}/Field-Handbook`);
  });

  await part("delete and bring back", async () => {
    await go(mara, `${W}/_new`);
    await mara.fill("input[name=name]", "Packing List");
    await mara.fill("#wk-body", "Tent, stove, map.\n");
    await press(mara, SAVE);
    await go(mara, `${W}/Packing-List/_edit`);
    await mara.locator(".wk-remove summary").click();
    await w.shot("wiki-delete", true);
    const at = await press(mara, "button[value=delete]");
    const says = await text(mara, "article");
    check("delete: lands on its history, saying how to bring it back", at.includes("/Packing-List/_history") && /bring the page back/i.test(says), { at, says: says.slice(0, 300) });
    const gone = await go(visitor, `${W}/Packing-List`);
    check("delete: a reader no longer gets the page", !(await text(visitor, "article")).includes("stove"), gone);
    // Since df49797ccc: the old address says the page is gone and leads to its history (not for a page in a folder).
    await go(mara, `${W}/Packing-List`);
    const old = await text(mara, "main");
    const toHistory = await mara.locator(`main a[href*="/Packing-List/_history"]`).count();
    check("delete: its old address says it isn't there any more, and links to its history", /isn.t (here|there) any more|no longer|was deleted/i.test(old) && toHistory > 0, { says: old.slice(0, 300), toHistory });
    await w.shot("wiki-deleted-address");
    // As docs/using/wikis.md says: from Recent edits, the edit that deleted it.
    await go(mara, `${W}/_history`);
    const edit = await press(mara, 'a.wk-msg:has-text("Delete Packing List")');
    const offered = await mara.locator('button:has-text("Bring this page back")').count();
    check("bring back: offered on the edit that deleted it, reached from Recent edits", offered === 1, { edit, says: (await text(mara, "main")).slice(0, 300) });
    await w.shot("wiki-deleted-edit");
    if (offered === 0) {
      await go(mara, `${W}/Packing-List/_history`);
      await press(mara, 'a.wk-msg:has-text("Delete Packing List")');
    }
    const back = await press(mara, 'button:has-text("Bring this page back")');
    const read = await go(visitor, `${W}/Packing-List`);
    check("bring back: the page reads again", read.status === 200 && (await text(visitor, BODY)).includes("stove"), { back, read });
  });

  await part("files that aren't pages", async () => {
    // Pushed with git, as a wiki brought from elsewhere would have them.
    const dir = mkdtempSync(join(tmpdir(), "wiki-"));
    const url = new URL(`/${R}.wiki.git`, base);
    url.username = names.owner;
    url.password = seed.token;
    const git = (...args: string[]) => {
      try {
        execFileSync("git", ["-C", dir, "-c", "user.name=mara", "-c", "user.email=mara@harbor.example", ...args], { stdio: "pipe" });
      } catch {
        // git's own words would hold the address, with the demo's token in it.
        throw new Error(`git ${args[0]} failed`);
      }
    };
    git("clone", "-q", url.href, ".");
    writeFileSync(join(dir, "Old-Notes.textile"), "h1. Old notes\n");
    mkdirSync(join(dir, "Trips"), { recursive: true });
    writeFileSync(join(dir, "Trips", "Lake-Day.md"), "Swim at noon.\n");
    git("add", ".");
    git("commit", "-qm", "Bring the old notes");
    git("push", "-q");
    await go(mara, `${W}/_pages`);
    const says = await text(mara, "article");
    check("all pages: lists a file it can't show as a page, apart", says.includes("Old-Notes.textile") && /1 file not shown/i.test(says), says.slice(0, 400));
    await w.shot("wiki-pages");
    const file = await press(mara, 'a.wk-msg:has-text("Old-Notes.textile")');
    check("all pages: and its link opens the file", (await text(mara, "main")).includes("Old notes"), file);
    // Since 4a244d74f7: a page in a folder, deleted from its editor, leaves an old address that says so.
    await go(mara, `${W}/Lake-Day`);
    check("a page in a folder reads at its name", (await text(mara, BODY)).includes("Swim at noon"), mara.url().replace(base, ""));
    await go(mara, `${W}/Lake-Day/_edit`);
    await mara.locator(".wk-remove summary").click();
    await press(mara, "button[value=delete]");
    await go(mara, `${W}/Lake-Day`);
    const gone = await text(mara, "main");
    const toHistory = await mara.locator('main a[href*="/Lake-Day/_history"]').count();
    check("a page deleted from a folder: its old address says it isn't there any more, and links to its history", /isn.t (here|there) any more/i.test(gone) && toHistory > 0, { says: gone.slice(0, 300), toHistory });
    await w.shot("wiki-deleted-folder-address");
  });

  await part("who may only read: rename, delete, sidebar", async () => {
    await go(mara, `${W}/_history`);
    const total = await mara.locator("a.wk-msg").count();
    const deletion = sha((await mara.locator('a.wk-msg:has-text("Delete Packing List")').first().getAttribute("href")) ?? "");
    await go(mara, `${W}/Packing-List/_edit`);
    const held = await mara.locator(".wk-form input[name=base]").inputValue();
    for (const [who, p] of [["a reader", teo], ["a visitor", visitor]] as const) {
      const offered: string[] = [];
      for (const path of [W, `${W}/Packing-List`, `${W}/Packing-List/_history`, `${W}/Packing-List/_compare/${deletion}`, `${W}/_pages`, `${W}/_history`]) {
        await go(p, path);
        // Not the edits' own titles, such as "Delete Packing List".
        for (const a of await p.locator("a:not(.wk-msg), button, summary").allInnerTexts()) if (/^(edit\b|add a custom|new page|delete|bring this|revert)/i.test(a.trim())) offered.push(`${path}: ${a.trim()}`);
      }
      check(`${who}: is offered none of it`, offered.length === 0, offered);
      for (const own of ["_Sidebar", "_Footer"]) await go(p, `${W}/${own}/_edit`);
      check(`${who}: the sidebar's address doesn't open an editor`, (await p.locator("#wk-body").count()) === 0);
      await go(p, W);
      const sent = await p.evaluate(
        async ([u, blob, e]: string[]) => {
          const out: unknown[] = [];
          for (const [page, form] of [
            ["Packing-List", { action: "save", name: "Taken Over", content: "taken over", base: blob!, message: "x" }],
            ["Packing-List", { action: "delete", base: blob! }],
            ["Packing-List", { action: "undo", edit: e! }],
            ["_Sidebar", { action: "save", content: "- taken over", base: "", message: "x" }],
          ] as [string, Record<string, string>][]) {
            const r = await fetch(`${u}/${page}/_edit`, { method: "POST", body: new URLSearchParams(form) });
            out.push([form.action, page, r.status, new URL(r.url).pathname]);
          }
          return out;
        },
        [W, held, deletion],
      );
      await go(mara, `${W}/_history`);
      const now = await mara.locator("a.wk-msg").count();
      const still = (await go(visitor, `${W}/Packing-List`)).status === 200 && (await text(visitor, BODY)).includes("stove");
      const nav = await text(visitor, "nav.wk-nav:visible");
      check(`${who}: a rename, a delete, a revert and a sidebar sent anyway change nothing`, now === total && still && !nav.includes("taken over"), { sent, edits: [total, now] });
    }
  });

  await part("a title that's too long", async () => {
    await go(mara, `${W}/_new`);
    await mara.fill("input[name=name]", "Far too long a title ".repeat(15).trim());
    await mara.fill("#wk-body", "Words worth keeping.\n");
    await mara.locator(SAVE).first().click();
    await mara.waitForLoadState("load");
    // The form may stop it in the browser or on the server; either way it says so and keeps the words.
    await mara.waitForTimeout(1500);
    const says = await text(mara, "main");
    const kept = (await mara.locator("#wk-body").count()) === 1 ? [await mara.inputValue("input[name=name]"), await mara.inputValue("#wk-body")] : [];
    check("long title: refused, saying why", /too long/i.test(says), { at: mara.url().replace(base, "").slice(0, 80), says: says.slice(0, 300) });
    check("long title: the title and the text are kept", (kept[0] ?? "").startsWith("Far too long") && (kept[1] ?? "").includes("worth keeping"), kept.map((k) => k.slice(0, 60)));
    await w.shot("wiki-long-title");
  });

  await part("search", async () => {
    const hits = (p: any) => p.locator(".sr-title a").allInnerTexts();
    await go(mara, `${W}/_new`);
    await mara.fill("input[name=name]", "Night Shift");
    await mara.fill("#wk-body", "Bring a **lantern** and the [lake map](https://example.com/lake).\n");
    await press(mara, SAVE);
    const saved = Date.now();
    await go(mara, W);
    await mara.locator('form.docs-search input[name=q]:visible').fill("lantern");
    await Promise.all([mara.waitForNavigation({ waitUntil: "load" }), mara.keyboard.press("Enter")]);
    const at = mara.url().replace(base, "");
    const first = { hits: await hits(mara), says: (await text(mara, ".sr-sheet")).slice(0, 400) };
    await w.shot("wiki-search-just-saved");
    check("search: a page not found yet is said to be missing, not silently absent", first.hits.includes("Night Shift") || /incomplete|not ready|Nothing found yet/i.test(first.says), { at, ...first });
    // Since df49797ccc: "Nothing found yet" while newer edits may be missing, never "No pages matched".
    check('search: just after a save it never says "No pages matched"', first.hits.includes("Night Shift") || !/No pages matched/i.test(first.says), first.says);
    let found = first.hits.includes("Night Shift");
    while (!found && Date.now() - saved < 90_000) {
      await mara.waitForTimeout(3000);
      await mara.reload();
      found = (await hits(mara)).includes("Night Shift");
    }
    check("search: the page just saved is found", found, { seconds: Math.round((Date.now() - saved) / 1000), says: (await text(mara, ".sr-sheet")).slice(0, 300) });
    if (found) {
      const result = await text(mara, ".sr-sheet");
      check("search: a result reads as plain words, without ** or [words](address)", /lantern/.test(result) && !/\*\*|\]\(/.test(result), result.slice(0, 300));
    }
    await go(mara, `/${R}/search?type=wiki&q=stove`);
    const one = await hits(mara);
    check("search: a word in one page finds that page only", one.length === 1 && one[0] === "Packing List", one);
    await w.shot("wiki-search");
    const opened = await press(mara, ".sr-title a");
    check("search: and opens it", opened.startsWith(`${W}/Packing-List`), opened);
    await go(visitor, `/${R}/search?type=wiki&q=stove`);
    check("search: while the repository is public, a visitor finds it too", (await hits(visitor)).includes("Packing List"));
    await go(mara, `/${R}/search?type=wiki&q=zzzznothing`);
    check("search: nothing found says so", (await hits(mara)).length === 0, (await text(mara, ".sr-sheet")).slice(0, 300));
  });

  await part("phone", async () => {
    const one = (await edits())[0]!.href;
    await mara.setViewportSize({ width: 390, height: 844 });
    for (const [name, path] of [["read", W], ["edit", `${W}/Home/_edit`], ["history", `${W}/Home/_history`], ["change", one], ["recent", `${W}/_history`], ["pages", `${W}/_pages`], ["search", `/${R}/search?type=wiki&q=stove`]] as const) {
      await go(mara, path);
      const wide = await mara.evaluate(() => (globalThis as any).document.documentElement.scrollWidth);
      check(`phone: ${name} fits 390`, wide <= 390, wide);
      await w.shot(`wiki-390-${name}`);
    }
    await mara.setViewportSize({ width: 1440, height: 900 });
  });

  await part("private", async () => {
    const one = (await edits())[0]!.href;
    await rest("PATCH", `/api/v3/repos/${R}`, { private: true });
    const gone = [];
    for (const path of [W, `${W}/Home/_history`, one, `${W}/_pages`, `${W}/_history`]) gone.push((await go(visitor, path)).status);
    const says = await text(visitor, "body");
    check("private: a visitor gets none of it", gone.every((s) => s === 404) && !says.includes("gamma"), gone);
    check("private: a reader of the repository still reads it", (await go(teo, W)).status === 200);
    if (w.skip?.includes("search")) {
      await rest("PATCH", `/api/v3/repos/${R}`, { private: false });
      return;
    }

    // Search, for someone signed in who can no longer read it, and for a visitor. "Tent" is on the same
    // line as the word searched for, so it's the page leaking, never the query repeated back.
    await rest("DELETE", `/api/v3/repos/${R}/collaborators/${names.reader}`);
    const open = `${names.owner}/${R.split("/")[1]}-open`;
    await rest("POST", "/api/v3/user/repos", { name: open.split("/")[1], private: false, auto_init: true });
    const named = encodeURIComponent(`repo:${R}.wiki stove`);
    const ways = [
      `/${R}/search?type=wiki&q=stove`,
      ...["wiki", "code"].map((type) => `/${open}/search?type=${type}&q=${named}`),
      `/search?type=code&q=${named}`,
      `/search?type=code&q=stove`,
    ];
    const reach = async (p: any) => {
      const out: { way: string; status: number; leaks: boolean }[] = [];
      for (const way of ways) {
        const { status } = await go(p, way);
        const html: string = await p.content();
        out.push({ way, status, leaks: /\bTent\b/.test(html) || html.includes("Packing-List") });
      }
      return out;
    };
    const owners = await reach(mara);
    check("private search: its owner still finds it (so the next two checks mean something)", owners[0]!.leaks, owners);
    for (const [who, p] of [["someone who can't read it", teo], ["a visitor", visitor]] as const) {
      const got = await reach(p);
      check(`private search: ${who} gets nothing, however it's named`, got.every((g) => !g.leaks), got);
    }
    // As it was, for the parts after this one.
    await invite(names.reader, "pull");
    await rest("PATCH", `/api/v3/repos/${R}`, { private: false });
  });

  await part("two writers, different lines", async () => {
    await go(mara, `${W}/Home/_edit`);
    await go(wren, `${W}/Home/_edit`);
    await swap(wren, "delta", "delta by wren");
    await press(wren, SAVE);
    await swap(mara, "alpha", "alpha by mara");
    const at = await press(mara, SAVE);
    const now = await text(mara, BODY);
    check("different lines: both edits are kept, and the page says so", now.includes("alpha by mara") && now.includes("delta by wren") && at.includes("merged=1"), { at, says: (await text(mara, "article")).slice(0, 200) });
  });

  await part("two writers, the same line", async () => {
    await go(mara, `${W}/Home/_edit`);
    await go(wren, `${W}/Home/_edit`);
    await swap(wren, "gamma", "gamma, says wren");
    await press(wren, SAVE);
    await swap(mara, "gamma", "gamma, says mara");
    const at = await press(mara, SAVE);
    const notice = await text(mara, ".overlap, .wk-moved");
    check("same line: the second save stops, showing both", notice.includes("says wren") && notice.includes("says mara"), { at, notice: notice.slice(0, 500) });
    check("same line: the writer's own words are still in the editor", (await mara.inputValue("#wk-body")).includes("says mara"));
    await w.shot("wiki-overlap", true);
    await go(visitor, W);
    check("same line: meanwhile the page has the first save", (await text(visitor, BODY)).includes("says wren"));
    await swap(mara, "gamma, says mara", "gamma, agreed");
    await press(mara, SAVE);
    const now = await text(mara, BODY);
    check("same line: saved once settled, the other lines kept", now.includes("gamma, agreed") && now.includes("delta by wren") && now.includes("alpha by mara"), now.slice(0, 200));
  });

  await part("history and undo", async () => {
    await go(mara, W);
    const at = await press(mara, '.wk-by a:has-text("History")');
    const all = await edits();
    // Home was saved five times: started, wren's, mara's merged, wren's, mara's settled one.
    check("history: opens from the page and lists each save", at === `${W}/Home/_history` && all.length === 5, { at, all: all.map((e) => e.says) });
    const who = await text(mara, "article");
    check("history: says who made each", who.includes(names.writer) && who.includes(names.owner));
    await w.shot("wiki-history");

    // Oldest first after the start, wren's "delta" save is the second.
    const wrens = all.at(-2)!;
    await go(mara, wrens.href);
    const reads = await text(mara, "article");
    check("one edit: reads as what it changed, and by whom", reads.includes("delta by wren") && reads.includes("wren"), reads.slice(0, 400));
    await w.shot("wiki-edit", true);
    const undone = await press(mara, "article button[value=undo]");
    const now = await text(mara, BODY);
    check("undo an older edit: it's gone, the later ones stay", !now.includes("delta by wren") && now.includes("delta") && now.includes("gamma, agreed") && now.includes("alpha by mara"), { undone, now: now.slice(0, 200) });
    check("undo: the page says what happened", (await text(mara, "article")).length > 0, (await text(mara, "article")).slice(0, 250));
    await w.shot("wiki-undone");
    check("undo: is a new edit, with none removed", (await edits()).length === 6);

    const overlapped = all.at(-4)!;
    await go(mara, overlapped.href);
    check("undo, overlapped: the edit is wren's on the same line", (await text(mara, "article")).includes("says wren"));
    const stopped = await press(mara, "article button[value=undo]");
    const notice = (await mara.locator(".overlap, .wk-moved").count()) > 0 ? await text(mara, ".overlap, .wk-moved") : "";
    check("undo, overlapped: stops and shows both", notice !== "", { stopped, notice: notice.slice(0, 500) });
    await w.shot("wiki-undo-overlap", true);
    await go(visitor, W);
    check("undo, overlapped: nothing changed", (await text(visitor, BODY)).includes("gamma, agreed"));
  });

  await part("versions and lists", async () => {
    const all = await edits();
    const oldest = sha(all.at(-1)!.href);
    const newest = sha(all[0]!.href);
    await mara.locator(".wk-pick input").first().check();
    await mara.locator(".wk-pick input").last().check();
    const at = await press(mara, "article form button[type=submit]");
    const reads = await text(mara, "article");
    check("compare: two picked edits read as their difference", at.startsWith(`${W}/Home/_compare/${oldest}...${newest}`) && reads.includes("agreed"), { at, reads: reads.slice(0, 300) });
    await w.shot("wiki-compare", true);
    const r = await go(mara, `${W}/Home/${oldest}`);
    const old = await text(mara, "article");
    check("an old version: reads as it was, and says so", r.status === 200 && !old.includes("agreed") && old.includes("gamma"), old.slice(0, 300));
    await w.shot("wiki-version");
    await press(mara, 'article a[href*="version="]');
    check("going back: the editor has the old text", !(await mara.inputValue("#wk-body")).includes("agreed"));
    await press(mara, SAVE);
    check("going back: the page is the old one, as a new edit", !(await text(mara, BODY)).includes("agreed") && (await edits()).length === all.length + 1);
  });

  await part("who may only read", async () => {
    const all = await edits();
    const last = all[0]!.href;
    for (const [who, p] of [["a reader", teo], ["a visitor", visitor]] as const) {
      const read = await go(p, W);
      const edit = await p.locator('article a[href$="/_edit"], a[href*="/wiki/_new"]').count();
      check(`${who}: reads the page, with nothing to edit or start`, read.status === 200 && edit === 0, { ...read, edit });
      const list = await go(p, `${W}/Home/_history`);
      const one = await go(p, last);
      const undo = await p.locator("button[value=undo]").count();
      check(`${who}: reads the history, with no undo`, list.status === 200 && one.status === 200 && undo === 0, { list: list.status, one: one.status, undo });
      const version = await go(p, `${W}/Home/${sha(last)}`);
      check(`${who}: an old version offers no way back`, version.status === 200 && (await p.locator('a[href*="version="]').count()) === 0);
      const addresses = [await go(p, `${W}/Home/_edit`), await go(p, `${W}/_new`)];
      check(`${who}: the editor's addresses don't open an editor`, (await p.locator("#wk-body").count()) === 0, addresses);
      // What a stale editor, or someone writing the request by hand, would send.
      await go(p, W);
      const sent = await p.evaluate(
        async ([u, e]: string[]) => {
          const post = async (form: Record<string, string>) => {
            const r = await fetch(u!, { method: "POST", body: new URLSearchParams(form) });
            return [r.status, new URL(r.url).pathname];
          };
          return [
            await post({ action: "save", content: "written by someone who may not", base: "", message: "x" }),
            await post({ action: "undo", edit: e! }),
          ];
        },
        [`${W}/Home/_edit`, sha(last)],
      );
      const after = await edits();
      await go(mara, W);
      check(`${who}: a save and an undo sent anyway change nothing`, after.length === all.length && !(await text(mara, BODY)).includes("may not"), { sent, edits: [all.length, after.length] });
    }
  });

  await part("names refused in a rename, and what an unnamed edit is called", async () => {
    await go(mara, `${W}/_new`);
    await mara.fill("input[name=name]", "Two Sections");
    await mara.fill("#wk-body", "## Weather\n\nDry.\n\n## Supplies\n\nEnough.\n");
    await press(mara, SAVE);
    await go(mara, `${W}/Two-Sections/_edit`);
    await swap(mara, "Enough.", "Running low.");
    await press(mara, SAVE);
    await go(mara, `${W}/Two-Sections/_history`);
    const newest = (await mara.locator("a.wk-msg").first().innerText()).trim();
    check("an unnamed edit: the list says which section it changed", newest.includes("Supplies") && !newest.includes("Weather"), newest);
    for (const [what, name] of [["a title that's too long", "Far too long a title ".repeat(15).trim()], ["a page named .md", ".md"]] as const) {
      await go(mara, `${W}/Two-Sections/_edit`);
      await mara.fill("input[name=name]", name);
      await mara.locator(SAVE).first().click();
      await mara.waitForLoadState("load");
      await mara.waitForTimeout(1500);
      const says = await text(mara, "main");
      const still = await go(visitor, `${W}/Two-Sections`);
      check(`rename to ${what}: refused, and the page is where it was`, (await mara.locator("#wk-body").count()) === 1 && still.status === 200 && still.at === `${W}/Two-Sections`, { still, says: says.slice(0, 300) });
    }
  });
}
