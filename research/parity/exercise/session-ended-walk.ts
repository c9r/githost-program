// A card moved after the session ended, on a file-backed board and on a database Project's board, as mara on the
// demo's seeded team: a walk for githost's scripts/look.ts. She signs out in a second tab, drags a card in the
// first, reads what the page says, and follows "Sign in again" back to the board. Each board is tried in Chrome,
// then in WebKit (Safari's engine) where this machine can start one; where it can't, a line says so.
//
// It makes what it needs: mara/board-check with three issue files, and a Project of mara's with three drafts.
//
//   node scripts/look.ts --walk <this file>
import { join } from "node:path";
import { pathToFileURL } from "node:url";

interface Kind {
  name: string;
  at: string;
  board: string;
  list: string;
  item: string;
  flash: string;
  live: string;
  /** What names a list, and the box around it that takes a drop. */
  key: string;
  box: string;
}

export default async function walk(w: any): Promise<void> {
  const { base, check, seed, page } = w;
  // On a shared server (session-ended-shared.ts) someone else does it, through that server's provider.
  const who: string = w.who ?? "mara";
  const sso: string = w.sso ?? "Harbor SSO";
  const repo: string = w.repo ?? "board-check";
  const rest = async (method: string, path: string, body: unknown): Promise<any> => {
    const r = await fetch(base + path, {
      method,
      headers: { authorization: `Bearer ${seed.token}`, "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 200)}`);
    return t === "" ? null : JSON.parse(t);
  };
  const gql = async (query: string, variables: Record<string, unknown> = {}): Promise<any> => {
    const r = await rest("POST", "/api/graphql", { query, variables });
    if (r.errors !== undefined) throw new Error(JSON.stringify(r.errors).slice(0, 300));
    return r.data;
  };

  await rest("POST", "/api/v3/user/repos", { name: repo, private: true });
  const CARDS = [["pack", "Pack the crates", "todo"], ["label", "Label the crates", "todo"], ["ship", "Ship the crates", "doing"]] as const;
  for (const [i, [file, title, state]] of CARDS.entries()) {
    const text = `---\nstate: ${state}\nrank: ${i + 1}\n---\n# ${title}\n`;
    await rest("PUT", `/api/v3/repos/${who}/${repo}/contents/issues/${file}.md`, { message: `File "${title}"`, content: Buffer.from(text).toString("base64") });
  }
  const { viewer } = await gql("{viewer{id}}");
  const { createProjectV2: made } = await gql("mutation($o:ID!){createProjectV2(input:{ownerId:$o,title:\"Crates\"}){projectV2{id number}}}", { o: viewer.id });
  for (const [, title] of CARDS) await gql("mutation($p:ID!,$t:String!){addProjectV2DraftIssue(input:{projectId:$p,title:$t}){projectItem{id}}}", { p: made.projectV2.id, t: title });

  const KINDS: Kind[] = [
    { name: "database Project", at: `/users/${who}/projects/${made.projectV2.number}/views/1?layout=board`, board: "[data-pj-board]", list: "[data-pj-list]", item: "[data-pj-item]", flash: "[data-pj-flash]", live: "#pj-live", key: "data-name", box: "[data-pj-drop]" },
    { name: "file-backed board", at: `/${who}/${repo}/projects/board`, board: "[data-board]", list: "[data-column]", item: "[data-path][data-movable]", flash: "[data-board-flash]", live: "#board-live", key: "data-column", box: "[data-col]" },
  ];
  const TITLE = "Pack the crates";
  const tidy = (s: string): string => s.replace(/\s+/g, " ").trim();

  /** One board in one browser, whose `p` is signed in as mara with a session of its own. */
  const ended = async (p: any, k: Kind, engine: string, pictures: boolean): Promise<void> => {
    const say = (what: string, ok: boolean, saw?: unknown) => check(`${k.name}, ${engine}: ${what}`, ok, saw);
    const shot = async (name: string) => { if (pictures) await w.shot(`${k.name.startsWith("file") ? "file" : "project"}-${name}`); };
    const card = p.locator(`${k.board} ${k.item}`, { hasText: TITLE }).first();
    const where = async (): Promise<string | null> => card.evaluate((e: any, [list, key]: [string, string]) => e.closest(list)?.getAttribute(key) ?? null, [k.list, k.key]);
    const read = async (sel: string): Promise<string> => tidy(await p.locator(sel).first().innerText().catch(() => ""));
    try {
      await p.goto(base + k.at);
      const before = await where();
      const from = p.url().replace(base, "");
      const lists: (string | null)[] = await p.locator(`${k.board} ${k.list}`).evaluateAll((l: any[], key: string) => l.map((e) => e.getAttribute(key)), k.key);
      const to = lists.indexOf(before) + 1;
      say("the board shows the card, with a column beside it", before !== null && to < lists.length, { before, lists });

      // Signing out in a second tab, by the account menu's own form (its menu is a popover, which WebKit was slow
      // to open here, and the menu isn't what's checked).
      const tab = await p.context().newPage();
      await tab.goto(`${base}/`);
      await Promise.all([tab.waitForURL((u: URL) => u.pathname === "/signin"), tab.locator('form[action="/signin/out"]').first().evaluate((f: any) => f.requestSubmit())]);
      // A private board answers a stranger with 404, so ask for a page that only a signed-in person has.
      await tab.goto(`${base}/notifications`);
      say("signed out in a second tab", new URL(tab.url()).pathname === "/signin", new URL(tab.url()).pathname);
      await tab.close();
      const posts: string[] = [];
      p.on("requestfinished", (q: any) => { if (q.method() === "POST") posts.push(`${new URL(q.url()).pathname} answered`); });
      p.on("requestfailed", (q: any) => { if (q.method() === "POST") posts.push(`${new URL(q.url()).pathname} failed: ${q.failure()?.errorText ?? ""}`); });

      const c = await card.boundingBox();
      const t = await p.locator(`${k.board} ${k.list}`).nth(to).evaluateHandle((e: any, box: string) => e.closest(box) ?? e, k.box).then((h: any) => h.asElement().boundingBox());
      if (c === null || t === null) throw new Error("no box for the card or the column beside it");
      let held: string | null;
      if (engine === "WebKit") {
        // Playwright's mouse in WebKit didn't lift a card here: the boards' keyboard drag, a person's way too.
        await card.locator(".pj-card-t, .board-card-t").first().focus();
        await p.keyboard.press("Space");
        await p.keyboard.press("ArrowRight");
        held = await where();
        await p.keyboard.press("Space");
      } else {
        await p.mouse.move(c.x + 20, c.y + c.height / 2);
        await p.mouse.down();
        await p.mouse.move(c.x + 50, c.y + c.height / 2 + 8, { steps: 5 });
        await p.mouse.move(t.x + t.width / 2, t.y + 60, { steps: 15 });
        held = await where();
        await p.mouse.up();
      }
      await p.waitForTimeout(4000);
      const flash = await read(k.flash);
      const aloud = tidy((await p.locator(k.live).first().textContent()) ?? "");
      const after = await where();
      say("the drag carried the card to the column beside, and posted it", held !== null && held !== before && posts.length > 0, { before, held, posts });
      say('the page says "Your session ended, so this wasn\'t saved"', /Your session ended, so this wasn.t saved/.test(flash), { flash, aloud });
      say("the card doesn't look moved without a word on the page", after === before || flash !== "", { before, after, flash });
      say("the page keeps its own address", !p.url().includes("/signin"), p.url().replace(base, ""));
      await shot("session-ended");

      const link = p.locator(k.flash).getByRole("link", { name: "Sign in again" });
      const offered = (await link.count()) > 0;
      say("Sign in again is offered", offered);
      if (offered) {
        await (engine === "WebKit" ? link.tap() : link.click());
        await p.waitForURL((u: URL) => u.pathname === "/signin");
        say("the sign-in page says the session ended", /session .*ended/i.test(await read("body")), (await read("body")).slice(0, 200));
        await shot("sign-in-again");
      } else {
        // Not offered: signing in by hand, and where it leads.
        await p.goto(`${base}/signin?next=${encodeURIComponent(from)}`);
      }
      const provider = p.getByRole("button", { name: `Continue with ${sso}` });
      await (engine === "WebKit" ? provider.tap() : provider.click());
      // The mock provider asks whom to continue as only the first time.
      const as = p.getByRole("button", { name: `Continue as ${who}` });
      if (await as.waitFor({ timeout: 15_000 }).then(() => true, () => false)) await (engine === "WebKit" ? as.tap() : as.click());
      await p.waitForURL((u: URL) => u.href.startsWith(base) && !u.pathname.startsWith("/signin"));
      const back = p.url().replace(base, "");
      say("signing in comes back to the board", back === from, { from, back });
      if (back !== from) await p.goto(base + from);
      const now = await where();
      say("the card is where it was before", now === before, { before, now });
      await shot("back");
    } catch (e) {
      say("stopped", false, { at: p.url().replace(base, "").split("?")[0], why: e instanceof Error ? e.message.slice(0, 300) : "no reason given" });
    }
  };

  const { signInAgain } = await import(pathToFileURL(join(process.cwd(), "tests/signin/claim.ts")).href);
  /** A fresh session in `context`, so one board's sign-out, or a step that stopped, can't spoil the next. */
  const fresh = async (context: any): Promise<void> => {
    await context.clearCookies();
    await context.addCookies([{ name: "githost_session", value: await signInAgain(base, who), url: base }]);
  };

  for (const k of KINDS) {
    await fresh(page.context());
    await ended(page, k, "Chrome", true);
  }

  // Headless WebKit on a Mac puts a mouse click somewhere else (a Playwright bug), so WebKit taps: its
  // context has touch, at desktop size. One browser at a time where the machine is shared.
  await w.beforeWebkit?.();
  const webkit = w.webkit ?? (await import("playwright-core")).webkit;
  const endpoint = process.env.PROGRAM_WEBKIT ?? "";
  // The error isn't printed: a connection's holds the address, with a credential in it.
  const safari = await (endpoint === "" ? webkit.launch() : webkit.connect(endpoint, { timeout: 120_000 })).catch(() => undefined);
  if (safari === undefined) {
    console.log("WebKit: not run, this machine couldn't start it");
    return;
  }
  try {
    for (const k of KINDS) {
      const context = await safari.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: true });
      await fresh(context);
      const p = await context.newPage();
      p.setDefaultTimeout(30_000);
      await ended(p, k, "WebKit", false);
      await context.close();
    }
  } finally {
    await safari.close();
  }
}
