// A repository's wiki used by four people, as a walk for githost's scripts/look.ts: mara starts and edits
// it, wren writes too, teo may only read, and a visitor is signed out. Each has a browser of their own.
//
//   node scripts/look.ts --walk <this file> /harbor
//
// The demo's stand-in identity provider has only mara, so the commit that carries this file also adds wren
// and teo to claimIdp's list in scripts/demo-team.ts. It makes its own repository and changes nothing else.
// The same steps against a shared instance of the geo story: wiki-pages.ts.
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page: mara } = w;
  const { signInByLink } = await import(pathToFileURL(join(process.cwd(), "tests/signin/claim.ts")).href);
  const R = "mara/field-notes";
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
  await rest("POST", "/api/v3/user/repos", { name: "field-notes", private: false, auto_init: true });
  const joins = async (login: string, name: string, permission: string) => {
    await rest("POST", "/api/v3/admin/users", { login, name });
    const { url } = await rest("POST", "/api/admin/signin/links", { login }, seed.session);
    const { token, session } = await signInByLink(base, url, login, login);
    const invitation = await rest("PUT", `/api/v3/repos/${R}/collaborators/${login}`, { permission });
    if (invitation?.id !== undefined) await rest("PATCH", `/api/v3/user/repository_invitations/${invitation.id}`, undefined, token);
    return visit(session);
  };
  const wren = await joins("wren", "Wren", "push");
  const teo = await joins("teo", "Teo", "pull");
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
    await press(mara, ".wk-tabs button[value=write]");
    check("start: the preview renders, and the text is kept", bold === 1 && (await mara.inputValue("#wk-body")).includes("**bold**"));
    check("start: the second page saves", (await press(mara, SAVE)) === `${W}/Second-Page`);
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
    const notice = await text(mara, ".wk-moved");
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
    check("history: says who made each", who.includes("wren") && who.includes("mara"));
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
    const notice = (await mara.locator(".wk-moved").count()) > 0 ? await text(mara, ".wk-moved") : "";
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
    const recent = await go(mara, `${W}/_history`);
    check("recent edits: lists both pages' edits", recent.status === 200 && (await mara.locator("a.wk-msg").count()) >= 8, (await text(mara, "article")).slice(0, 300));
    const pages = await go(mara, `${W}/_pages`);
    const names = await mara.locator("article a.wk-msg").allInnerTexts();
    check("all pages: lists both", pages.status === 200 && names.length === 2, names);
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

  await part("phone", async () => {
    const one = (await edits())[0]!.href;
    await mara.setViewportSize({ width: 390, height: 844 });
    for (const [name, path] of [["read", W], ["edit", `${W}/Home/_edit`], ["history", `${W}/Home/_history`], ["change", one], ["recent", `${W}/_history`], ["pages", `${W}/_pages`]] as const) {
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
  });
}
