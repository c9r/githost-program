// A repository's wiki in a browser: ines starts and edits it, rhea writes too, pat may only read, and a
// stranger is signed out. Each on a page of their own, at 1400 and 390 wide. Prints evidence.
//
// GITHOST_TREE is the githost checkout the demo runs from: its tests/signin/claim.ts signs rhea and pat in
// through the demo's stand-in identity provider, which takes whoever it's told. Set CHECK_REPO to a name
// not used before: it needs a repository that has no wiki yet.
import { api, B, browser, must, R, repo, row, say, seed, V } from "./collab-pages.ts";
import { writeFileSync } from "node:fs";
const { signInAgain } = await import(`${process.env.GITHOST_TREE}/tests/signin/claim.ts`);
await repo();

/** Someone's own browser: their session cookie, or none for a stranger. */
async function as(session: string | null, width = 1400) {
  const ctx = await browser.newContext({ viewport: { width, height: 1000 } });
  if (session !== null) await ctx.addCookies([{ name: "githost_session", value: session, url: B }]);
  const p = await ctx.newPage();
  p.on("pageerror", (e: Error) => console.log("PAGEERROR", e.message));
  return p;
}
async function frame(p: any, name: string) {
  const cdp = await p.context().newCDPSession(p);
  const data = await new Promise<string>((ok) => {
    cdp.on("Page.screencastFrame", (f: { data: string }) => ok(f.data));
    void cdp.send("Page.startScreencast", { format: "png", maxWidth: 1400, maxHeight: 1000 });
  });
  await cdp.send("Page.stopScreencast");
  writeFileSync(`${process.env.TMPDIR}/frames/${name}.png`, Buffer.from(data, "base64"));
  say("frame:", name);
}
const main = async (p: any, max = 500) => (await p.innerText("main")).replace(/\s+/g, " ").slice(0, max);
const go = async (p: any, path: string) => ({ status: (await p.goto(B + path))?.status(), at: new URL(p.url()).pathname + new URL(p.url()).search });
const press = async (p: any, sel: string) => { await Promise.all([p.waitForNavigation({ waitUntil: "load" }), p.locator(sel).first().click()]); return new URL(p.url()).pathname + new URL(p.url()).search; };
const SAVE = ".wk-save button[value=save]";
const W = `/${R}/wiki`;

/** A person added to the repository with `permission`, having accepted. */
async function join(login: string, permission: string): Promise<string> {
  const session = await signInAgain(B, login);
  const invitation: any = (await api("PUT", `${V}/collaborators/${login}`, { permission })).json;
  if (invitation?.id !== undefined) {
    const p = await as(session);
    await go(p, `/${R}/invitations`);
    const at = await press(p, 'main button:has-text("Accept")');
    say(`${login} accepted, and went to`, at);
    await p.context().close();
  }
  return session;
}
const ines = await as(seed.session);
const rhea = await as(await join("rhea", "push"));
const patSession = await join("pat", "pull");
const pat = await as(patSession);
const stranger = await as(null);

await row("An empty wiki, to a writer, a reader and a stranger", async () => {
  const out: Record<string, unknown> = {};
  for (const [who, p] of Object.entries({ ines, pat, stranger })) out[who] = { ...(await go(p, W)), says: await main(p, 250), start: await p.getByRole("link", { name: "Start Home" }).count() };
  return out;
});
await row("Start the wiki", async () => {
  await go(ines, `${W}`);
  await press(ines, 'a:has-text("Start Home")');
  await ines.fill("#wk-body", "# Home\n\nalpha\n\nbeta\n\ngamma\n\ndelta\n\nSee [[Second Page]].\n");
  const at = await press(ines, SAVE);
  await frame(ines, "wiki-home");
  return { at, says: await main(ines) };
});
await row("Preview keeps the text, and a link to a missing page starts it", async () => {
  await press(ines, '.markdown a:has-text("Second Page")');
  const at = new URL(ines.url()).pathname + new URL(ines.url()).search;
  await ines.fill("#wk-body", "Second, with **bold**.\n");
  await press(ines, ".wk-tabs button[value=preview]");
  const bold = await ines.locator(".wk-preview strong").count();
  await press(ines, ".wk-tabs button[value=write]");
  const kept = await ines.inputValue("#wk-body");
  return { at, bold, kept, saved: await press(ines, SAVE) };
});
await row("Two people edit different lines", async () => {
  await go(ines, `${W}/Home/_edit`);
  await go(rhea, `${W}/Home/_edit`);
  await rhea.fill("#wk-body", (await rhea.inputValue("#wk-body")).replace("delta", "delta by rhea"));
  const first = await press(rhea, SAVE);
  await ines.fill("#wk-body", (await ines.inputValue("#wk-body")).replace("alpha", "alpha by ines"));
  const second = await press(ines, SAVE);
  const says = await main(ines, 900);
  return { first, second, both: says.includes("alpha by ines") && says.includes("delta by rhea"), says };
});
await row("Two people edit the same line", async () => {
  await go(ines, `${W}/Home/_edit`);
  await go(rhea, `${W}/Home/_edit`);
  await rhea.fill("#wk-body", (await rhea.inputValue("#wk-body")).replace("gamma", "gamma, says rhea"));
  await press(rhea, SAVE);
  await ines.fill("#wk-body", (await ines.inputValue("#wk-body")).replace("gamma", "gamma, says ines"));
  const at = await press(ines, SAVE);
  await frame(ines, "wiki-overlap");
  const notice = (await ines.locator(".wk-moved").innerText()).replace(/\s+/g, " ");
  await go(rhea, W);
  const before = (await main(rhea, 900)).includes("says rhea");
  await ines.fill("#wk-body", (await ines.inputValue("#wk-body")).replace(/gamma, says \w+/, "gamma, agreed"));
  const then = await press(ines, SAVE);
  return { at, notice, rheasStandsMeanwhile: before, then, now: (await main(ines, 900)).includes("gamma, agreed") };
});
/** Home's edits as its history lists them, newest first: each one's words and address. */
const edits = async (p: any): Promise<{ says: string; href: string }[]> => {
  await go(p, `${W}/Home/_history`);
  return p.$$eval("a.wk-msg", (l: Element[]) => l.map((e) => ({ says: (e as HTMLElement).innerText.trim(), href: e.getAttribute("href")! })));
};
/** The edit whose change holds `words`, the newest of them. */
async function editWith(p: any, words: string): Promise<string | undefined> {
  for (const e of await edits(p)) {
    await go(p, e.href);
    if ((await main(p, 4000)).includes(words)) return e.href;
  }
}
await row("A page's history, opened from the page", async () => {
  await go(ines, W);
  const at = await press(ines, '.wk-by a:has-text("History")');
  await frame(ines, "wiki-history");
  return { at, edits: await edits(ines), says: await main(ines, 700) };
});
await row("One edit, then undo it: later edits stay", async () => {
  const href = await editWith(ines, "delta by rhea");
  if (href === undefined) return "rhea's edit isn't in the history";
  await frame(ines, "wiki-edit");
  const before = (await edits(ines)).length;
  await go(ines, href);
  // What someone who doesn't know git reads before they press it, and after.
  const asks = await main(ines, 900);
  const at = await press(ines, "main button[value=undo]");
  await frame(ines, "wiki-undone");
  const says = await main(ines, 900);
  return { href, asks, at, says, rheasLineGone: !says.includes("delta by rhea"), laterKept: says.includes("gamma, agreed"), inesKept: says.includes("alpha by ines"), before, after: (await edits(ines)).length };
});
await row("Undo an edit that later edits overlap", async () => {
  const href = await editWith(ines, "says rhea");
  if (href === undefined) return "that edit isn't in the history";
  await go(ines, href);
  const at = await press(ines, "main button[value=undo]");
  const stopped = await ines.locator(".wk-moved").count();
  const says = await main(ines, 700);
  await go(rhea, W);
  return { at, stopped, says, stillAgreed: (await main(rhea, 900)).includes("gamma, agreed") };
});
await row("Compare two versions, read an old one, and go back to it", async () => {
  const all = await edits(ines);
  const sha = (h: string) => h.split("/").pop()!;
  const oldest = sha(all.at(-1)!.href);
  const newest = sha(all[0]!.href);
  const compare = { ...(await go(ines, `${W}/Home/_compare/${oldest}...${newest}`)), says: await main(ines, 500) };
  const old = { ...(await go(ines, `${W}/Home/${oldest}`)), says: await main(ines, 400) };
  await press(ines, 'main a[href*="version="]');
  const editing = (await ines.inputValue("#wk-body")).slice(0, 200);
  const at = await press(ines, SAVE);
  return { compare, old, editing, at, edits: [all.length, (await edits(ines)).length], says: await main(ines, 400) };
});
await row("Recent edits and all pages", async () => {
  const out: Record<string, unknown> = {};
  for (const path of ["_history", "_pages"]) out[path] = { ...(await go(ines, `${W}/${path}`)), says: await main(ines, 400) };
  return out;
});
await row("History to a reader and a stranger: read, with no Undo", async () => {
  const href = (await edits(ines))[0]!.href;
  const out: Record<string, unknown> = {};
  for (const [who, p] of Object.entries({ pat, stranger })) out[who] = { history: (await go(p, `${W}/Home/_history`)).status, edit: (await go(p, href)).status, undo: await p.locator("button[value=undo]").count(), old: (await go(p, `${W}/Home/${href.split("/").pop()}`)).status };
  return out;
});
await row("An undo posted by a reader or a stranger is refused", async () => {
  // The form the Undo button sends, from someone who isn't offered it: it has to add no edit.
  const all = await edits(ines);
  const edit = all[0]!.href.split("/").pop()!;
  const out: Record<string, unknown> = {};
  for (const [who, p] of Object.entries({ pat, stranger })) {
    await go(p, W);
    out[who] = await p.evaluate(
      async ([u, e]: string[]) => {
        const r = await fetch(u, { method: "POST", body: new URLSearchParams({ action: "undo", edit: e }) });
        const said = new DOMParser().parseFromString(await r.text(), "text/html").querySelector("main")?.textContent ?? "";
        return { status: r.status, at: new URL(r.url).pathname, says: said.replace(/\s+/g, " ").trim().slice(0, 300) };
      },
      [`${W}/Home/_edit`, edit],
    );
  }
  return { out, editsBefore: all.length, editsAfter: (await edits(ines)).length };
});
await row("Someone who may only read", async () => ({ read: await go(pat, W), edit: await pat.locator('a:has-text("Edit")').count(), editAddress: await go(pat, `${W}/Home/_edit`), newAddress: await go(pat, `${W}/_new`) }));
await row("A reader's own save is refused", async () => {
  // A form posted from a reader's page, as a stale editor would: it has to change nothing.
  await go(pat, W);
  const status = await pat.evaluate(async (u: string) => (await fetch(u, { method: "POST", body: new URLSearchParams({ action: "save", content: "by pat", base: "", message: "x" }) })).status, `${W}/Home/_edit`);
  await go(rhea, W);
  return { status, changed: (await main(rhea, 900)).includes("by pat") };
});
await row("Signed out", async () => ({ read: await go(stranger, W), says: await main(stranger, 300), edit: await stranger.locator('a:has-text("Edit")').count(), editAddress: await go(stranger, `${W}/Home/_edit`), history: await go(stranger, `/${R}.wiki/commits`) }));
await row("At 390 wide", async () => {
  const phone = await as(seed.session, 390);
  const out: Record<string, unknown> = {};
  for (const path of [W, `${W}/Home/_edit`, `${W}/Home/_history`]) {
    await go(phone, path);
    out[path] = { wider: await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth) };
    await frame(phone, `wiki-390-${path.split("_")[1] ?? "read"}`);
  }
  return out;
});
await row("Private: the wiki goes with the repository", async () => {
  await must("PATCH", V, { private: true });
  return { stranger: (await go(stranger, W)).status, history: (await go(stranger, `${W}/Home/_history`)).status, reader: (await go(pat, W)).status };
});
await browser.close();
