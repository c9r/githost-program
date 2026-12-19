// The wiki used as people would, signed in: from the repository's page to its Wiki tab, the sidebar, a
// page by name, edit, preview, save, reload, an overlap with another person's save, a page not written,
// starting one; then as someone who can only read; then turned off and on again, and archived while
// someone is writing. Light and dark, at
// 390 and 1440.
//   GITHOST=<githost clone, installed> node walk.ts <base URL> <seed.json from demo-system> <out dir>
// It drives the platform's browser ($PROGRAM_BROWSER) when there is one, else the installed Chrome, and
// exits 1 if a step failed. To run it on a GitHub machine, see STATUS.md.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { createRequire } from "node:module";
const R = resolve(process.env.GITHOST ?? "../githost");
const { chromium } = createRequire(join(R, "package.json"))("playwright-core") as typeof import("playwright-core");
const { capture } = (await import(join(R, "tests/ui/capture.ts"))) as { capture: (p: unknown, o?: { full?: boolean }) => Promise<Buffer> };
const [base, seedFile, out] = process.argv.slice(2) as [string, string, string];
const { signInAgain } = (await import(join(R, "tests/signin/claim.ts"))) as { signInAgain: (base: string, login: string) => Promise<string> };
const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { session: string; token: string };
// rhea writes geo/atlas, as ines does; reviewer-sam only reads it.
const [rhea, sam] = [await signInAgain(base, "rhea"), await signInAgain(base, "reviewer-sam")];
mkdirSync(out, { recursive: true });
const notes: string[] = [];
const note = (s: string): void => { notes.push(s); console.log(s); };
let bad = 0;
const must = (ok: boolean, s: string): void => { if (!ok) bad++; note(`${ok ? "ok  " : "FAIL"} ${s}`); };
const endpoint = process.env.PROGRAM_BROWSER;
const browser = endpoint !== undefined && endpoint !== "" ? await chromium.connectOverCDP(endpoint) : await chromium.launch({ channel: "chrome" });
const wiki = `${base}/geo/atlas/wiki`;
const T = { timeout: 30_000 };
for (const theme of ["light", "dark"] as const)
  for (const width of [390, 1440]) {
    const v = `${theme}.${width}`;
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, deviceScaleFactor: 1 });
    ctx.setDefaultTimeout(30_000);
    await ctx.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
    const page = await ctx.newPage();
    const opened: { close: () => Promise<void> }[] = [];
    /** A page of another person's own browser. */
    const as = async (session: string) => {
      const c = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, deviceScaleFactor: 1 });
      opened.push(c);
      c.setDefaultTimeout(30_000);
      await c.addCookies([{ name: "githost_session", value: session, url: base }]);
      const p = await c.newPage();
      watch(p);
      return p;
    };
    type P = typeof page;
    const watch = (p: P): void => { p.on("pageerror", (e) => must(false, `${v} script error: ${e.message}`)); };
    watch(page);
    const shot = async (name: string, p: P = page): Promise<void> => {
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (over > 0) must(false, `${v} ${name}: the page scrolls sideways by ${String(over)}px`);
      writeFileSync(join(out, `${name}.${v}.png`), await capture(p, { full: true }));
    };
    const body = (p: P) => p.locator("textarea#wk-body");
    const save = (p: P) => p.locator(".wk-acts button", { hasText: "Save" }).click();
    const h1 = async (): Promise<string> => ((await page.locator("h1").first().textContent()) ?? "").trim();
    try {
      await page.goto(`${base}/geo/atlas`);
      await shot("0-repository");
      await page.getByRole("link", { name: /^Wiki/ }).first().click();
      await page.waitForURL(/\/wiki$/, T);
      must(true, `${v} the Wiki tab opens "${await h1()}"`);
      await shot("1-home");
      if (width < 1024) { await page.locator("details.docs-contents > summary").click(); await shot("2a-sidebar-open"); }
      const entry = page.locator("nav.wk-nav a:visible").filter({ hasNotText: /^\s*Home\s*$/ }).first();
      const name = ((await entry.textContent()) ?? "").trim();
      await entry.click();
      await page.waitForURL(/\/wiki\/./, T);
      must(true, `${v} the sidebar's "${name}" opens ${new URL(page.url()).pathname}, "${await h1()}"`);
      await shot("2-from-sidebar");
      await page.goto(`${wiki}/Architecture`);
      must((await h1()) === "Architecture", `${v} /wiki/Architecture by name is "${await h1()}"`);
      await page.locator(`a[href$="/wiki/Architecture/_edit"]:visible`).first().click();
      await body(page).waitFor();
      await shot("3-edit");
      const lines = (await body(page).inputValue()).split("\n");
      const at = lines.findIndex((l, i) => i > 0 && l.trim() !== "" && !l.startsWith("#"));
      lines[at] = `Changed in the browser (${v}).`;
      await body(page).fill(lines.join("\n"));
      await page.locator(".wk-tabs button", { hasText: "Preview" }).click();
      await page.locator(".wk-preview").waitFor();
      must((await page.locator(".wk-preview").innerText()).includes(`(${v})`), `${v} the preview shows the change`);
      await shot("4-preview");
      await save(page);
      await page.waitForURL((u) => !u.pathname.endsWith("/_edit"), T);
      must((await page.locator("main").innerText()).includes(`(${v})`), `${v} saved, and the page reads it at once`);
      await page.reload();
      must((await page.locator("main").innerText()).includes(`(${v})`), `${v} the edit is still there after a reload`);
      await shot("5-saved");
      // Both open the page to write; rhea saves first, then ines (`other`) in the same line.
      const hers = await as(rhea);
      const other = await ctx.newPage();
      watch(other);
      await hers.goto(`${wiki}/Architecture/_edit`);
      await other.goto(`${wiki}/Architecture/_edit`);
      for (const [p, who] of [[hers, "rhea"], [other, "ines"]] as const) {
        const l = (await body(p).inputValue()).split("\n");
        l[at] = `${who} wrote this line (${v}).`;
        await body(p).fill(l.join("\n"));
        await save(p);
        if (p === hers) await p.waitForURL((u) => !u.pathname.endsWith("/_edit"), T);
      }
      await other.locator(".overlap").waitFor();
      const said = (await other.locator(".overlap").innerText()).replace(/\s+/g, " ");
      must(said.includes("rhea saved this page") && said.includes("Nothing is saved yet") && said.includes("rhea wrote this line") && said.includes("ines wrote this line"), `${v} the overlap says: ${said}`);
      must((await body(other).inputValue()).includes("ines wrote this line"), `${v} the editor still has what ines wrote`);
      await shot("6-overlap", other);
      await save(other);
      await other.waitForURL((u) => !u.pathname.endsWith("/_edit"), T);
      must((await other.locator("main").innerText()).includes("ines wrote this line"), `${v} saving again after the overlap keeps what ines wrote`);
      await other.close();
      await page.goto(`${wiki}/Not-Written`);
      await shot("7-not-written");
      await page.goto(`${wiki}/_new`);
      await body(page).waitFor();
      await page.locator('input[name="name"]').fill(`Walk ${theme} ${String(width)}`);
      await body(page).fill(`Started in the browser. See [[Architecture]].`);
      await shot("8-new");
      await save(page);
      await page.waitForURL((u) => !u.pathname.endsWith("/_new"), T);
      must((await h1()) === `Walk ${theme} ${String(width)}`, `${v} a new page saves at ${new URL(page.url()).pathname}`);
      await shot("9-started");
      // A page someone doesn't recognize: who changed it, what and when, and putting it back.
      await page.goto(`${wiki}/Architecture`);
      const before = await page.locator("main").innerText();
      await page.locator('.wk-by a[href$="/_history"]').click();
      await page.waitForURL(/\/Architecture\/_history$/, T);
      must((await page.locator(".wk-edit").count()) > 1 && (await page.locator(".wk-edit").first().innerText()).includes("ines"), `${v} History lists its edits, newest first, with who made each`);
      await shot("14-history");
      await page.locator(".wk-msg").first().click();
      await page.waitForURL(/\/_compare\/[0-9a-f]{40}$/, T);
      must((await page.locator(".wk-diff del").count()) > 0 && (await page.locator(".wk-diff ins").count()) > 0, `${v} an edit opens as what it took out and put in`);
      await shot("15-one-edit");
      const edit = page.url();
      await page.getByRole("link", { name: "Markdown", exact: true }).click();
      await page.waitForURL(/as=markdown$/, T);
      await shot("16-one-edit-markdown");
      await page.goto(edit);
      await page.getByRole("button", { name: "Revert changes" }).click();
      await page.waitForURL(/undone=1$/, T);
      must((await page.locator("main").innerText()).includes("Reverted.") && !(await page.locator(".docs-prose").first().innerText()).includes(`ines wrote this line (${v}).`), `${v} undoing it takes it out of the page`);
      await shot("17-undone");
      await page.goto(`${wiki}/Architecture/_history`);
      await page.locator(".wk-msg").nth(1).click();
      await page.getByRole("link", { name: "See the page as it was" }).click();
      await page.waitForURL(/\/Architecture\/[0-9a-f]{40}$/, T);
      must((await page.locator("main").innerText()).includes(`ines wrote this line (${v}).`), `${v} the page as it was reads with the edit in it`);
      await shot("18-version");
      await page.getByRole("link", { name: "go back to this version" }).click();
      await page.waitForURL(/_edit\?version=/, T);
      await shot("19-go-back");
      await save(page);
      await page.waitForURL(/\/Architecture$/, T);
      must((await page.locator("main").innerText()).replace(/edited this[^\n]*/, "") === before.replace(/edited this[^\n]*/, ""), `${v} going back to that version makes the page what it was`);
      await page.goto(`${wiki}/Architecture/_history`);
      const picks = page.locator('.wk-pick input');
      await picks.nth(0).check();
      await picks.nth((await picks.count()) - 1).check();
      await page.getByRole("button", { name: "Compare revisions" }).click();
      await page.waitForURL(/\.\.\./, T);
      must((await page.locator("h1").first().innerText()).includes("Two versions"), `${v} two versions compare`);
      await shot("20-two-versions");
      // A later edit changes the line the one before it wrote: that one can't come out alone.
      await page.goto(`${wiki}/Architecture/_edit`);
      await body(page).fill((await body(page).inputValue()).replace(`ines wrote this line (${v}).`, `Two people wrote this line (${v}).`));
      await save(page);
      await page.waitForURL(/\/Architecture$/, T);
      await page.goto(`${wiki}/Architecture/_history`);
      await page.locator(".wk-msg").nth(1).click();
      await page.getByRole("button", { name: "Revert changes" }).click();
      await page.locator(".overlap").waitFor();
      must((await page.locator(".overlap").innerText()).includes("Later edits changed the same lines") && (await body(page).inputValue()).includes("## The parser"), `${v} undoing an edit a later one overlaps opens the editor, with both`);
      await shot("23-undo-overlap");
      await page.goto(`${wiki}/_history`);
      must((await page.locator(".wk-edit").count()) > 3, `${v} the wiki's recent edits are listed`);
      await shot("21-recent");
      await page.goto(`${wiki}/_pages`);
      must((await page.locator(".wk-edit").count()) > 4, `${v} every page is listed`);
      await shot("22-all-pages");
      // A page renamed, its old address, deleted, and brought back; the sidebar written here.
      const mine = `Notes ${theme} ${String(width)}`, to = `Field ${mine}`;
      const slug = (t: string) => t.replaceAll(" ", "-");
      await page.goto(`${wiki}/_new?name=${slug(mine)}`);
      await body(page).fill("## Where\n\nThe ridge.\n\n## When\n\nAt dawn.\n");
      await save(page);
      await page.waitForURL(new RegExp(`/${slug(mine)}$`), T);
      await page.locator(`a[href$="/${slug(mine)}/_edit"]:visible`).first().click();
      await body(page).fill("## Where\n\nThe ridge.\n\n## When\n\nAt dusk.\n");
      await shot("24-edit-with-name");
      await save(page);
      await page.waitForURL(new RegExp(`/${slug(mine)}$`), T);
      await page.goto(`${wiki}/${slug(mine)}/_history`);
      must((await page.locator(".wk-msg").first().innerText()).endsWith(": When"), `${v} an edit left unnamed says which section it changed`);
      await page.goto(`${wiki}/${slug(mine)}/_edit`);
      await page.locator('.wk-name input[name="name"]').fill(to);
      await save(page);
      await page.waitForURL(/renamed=1$/, T);
      must((await h1()) === to, `${v} renamed, it's "${await h1()}"`);
      await shot("25-renamed");
      await page.goto(`${wiki}/${slug(mine)}`);
      must(new URL(page.url()).pathname.endsWith(`/${slug(to)}`), `${v} its old address leads to ${new URL(page.url()).pathname}`);
      await page.goto(`${wiki}/${slug(to)}/_history`);
      await shot("31-history-renamed");
      await page.getByRole("link", { name: "See its earlier edits" }).click();
      await page.waitForURL(new RegExp(`/${slug(mine)}/_history`), T);
      must((await page.locator(".wk-edit").count()) > 2 && (await page.locator("main").innerText()).includes(`now called ${to}`), `${v} its history before the rename is one link away`);
      await shot("32-history-before");
      await page.goto(`${wiki}/${slug(to)}/_edit`);
      await page.locator(".wk-remove > summary").click();
      await shot("26-delete");
      await page.getByRole("button", { name: "Delete page" }).click();
      await page.waitForURL(/deleted=1/, T);
      await shot("27-deleted");
      // Come back to later: its old address says where it went, and Recent edits opens the edit that can be undone.
      await page.goto(`${wiki}/${slug(to)}`);
      must((await page.locator("main").innerText()).includes("isn't here any more"), `${v} a deleted page's address says it's gone`);
      await shot("37-gone");
      await page.getByRole("link", { name: "See its history" }).click();
      await page.waitForURL(/_history\?file=/, T);
      must((await page.locator(".wk-edit").count()) > 1, `${v} and leads to its history`);
      await page.goto(`${wiki}/_history`);
      await page.locator(".wk-msg", { hasText: `Rename ` }).first().click();
      await page.waitForURL(/\/wiki\/[^/_]+\/_compare\//, T);
      must((await page.locator("main").innerText()).includes("renamed"), `${v} a rename opens from Recent edits as its page's`);
      await page.goto(`${wiki}/_history`);
      await page.locator(".wk-msg").first().click();
      await page.getByRole("button", { name: "Bring this page back" }).waitFor();
      await shot("28-the-deletion");
      await page.getByRole("button", { name: "Bring this page back" }).click();
      await page.waitForURL(/undone=1$/, T);
      must((await page.locator("main").innerText()).includes("At dusk."), `${v} deleted, then brought back from Recent edits`);
      await shot("29-brought-back");
      // A page in a folder (design/Data-Sources.md), deleted here once: its address says so on every walk after.
      if (theme === "light" && width === 390) {
        await page.goto(`${wiki}/Data-Sources/_edit`);
        await page.locator(".wk-remove > summary").click();
        await page.getByRole("button", { name: "Delete page" }).click();
        await page.waitForURL(/deleted=1/, T);
      }
      await page.goto(`${wiki}/Data-Sources`);
      must((await page.locator("main").innerText()).includes("isn't here any more"), `${v} a deleted page that was in a folder says it's gone`);
      await page.getByRole("link", { name: "See its history" }).click();
      await page.waitForURL(/_history\?file=design%2FData-Sources\.md/, T);
      await shot("38-gone-from-folder");
      await page.goto(`${wiki}/_Sidebar/_edit`);
      must((await body(page).inputValue()).includes("[["), `${v} the sidebar opens in the editor`);
      await shot("30-sidebar-edit");
      // Found by what's in them: from the field over the pages, then on the repository's search.
      await page.goto(wiki);
      if (width < 1024) await page.locator("details.docs-contents > summary").click();
      await page.locator('form.docs-search input[type="search"]:visible').fill("gazetteer");
      await page.keyboard.press("Enter");
      await page.waitForURL(/\/search\?.*type=wiki/, T);
      for (let i = 0; i < 40 && (await page.locator(".sr-hit").count()) === 0; i++) { if (i === 0) await shot("33-search-first"); await page.waitForTimeout(1000); await page.reload(); }
      must((await page.locator(".sr-hit mark").count()) > 0 && !(await page.locator(".sr-sheet").innerText()).includes("_Sidebar") && !/\*\*|\]\(|\[\[/.test(await page.locator(".sr-sheet").innerText()), `${v} the wiki's search finds ${(await page.locator(".sr-hit h3").allInnerTexts()).join(", ")}`);
      await shot("34-search");
      const hits = await page.locator(".sr-hit h3").allInnerTexts();
      must(new Set(hits).size === hits.length, `${v} each page is found once: ${hits.join(" | ")}`);
      await page.locator(".sr-hit h3 a").first().click();
      await page.waitForURL(/\/wiki\/./, T);
      must((await page.locator("main").innerText()).toLowerCase().includes("gazetteer"), `${v} what it found opens as the page, "${await h1()}"`);
      await page.goto(`${base}/geo/atlas/search?type=wiki&q=zzqxj`);
      await shot("35-search-none");
      await page.goto(`${base}/geo/atlas/search?type=wiki`);
      await shot("36-search-start");
      // Someone who can only read: every page, and nothing that would be refused.
      const reader = await as(sam);
      const controls = reader.locator('main a[href*="/_edit"], main a[href*="/_new"], main a:text-is("Edit"), main a:text-is("Create this page")');
      await reader.goto(`${base}/geo/atlas`);
      await reader.getByRole("link", { name: /^Wiki/ }).first().click();
      await reader.waitForURL(/\/wiki$/, T);
      must((await controls.count()) === 0, `${v} a reader's Home offers no Edit and no New page`);
      await shot("10-reader-home", reader);
      await reader.locator("main a", { hasText: "Glossary" }).first().click();
      await reader.waitForURL(/\/wiki\/Glossary$/, T);
      must((await reader.locator("main").innerText()).includes("This page doesn't exist yet") && (await controls.count()) === 0, `${v} a reader's link to a page nobody has written says so`);
      await reader.goto(`${wiki}/Architecture/_history`);
      await reader.locator(".wk-msg").first().click();
      await reader.waitForURL(/\/_compare\//, T);
      must((await reader.getByRole("button", { name: "Revert changes" }).count()) === 0 && (await reader.locator(".wk-diff").count()) === 1, `${v} a reader sees what an edit changed, with nothing to revert it`);
      await reader.goto(`${wiki}/Architecture`);
      must((await reader.locator("main").innerText()).includes("wrote this line") && (await controls.count()) === 0, `${v} a reader reads Architecture, with nothing to edit it`);
      await reader.goto(`${wiki}/Not-Written`);
      must((await reader.locator("main").innerText()).includes("This page doesn't exist yet") && (await controls.count()) === 0, `${v} a page not written offers a reader no way to start it`);
      await shot("11-reader-not-written", reader);
      await reader.goto(`${wiki}/Architecture/_edit`);
      must(reader.url() === `${wiki}/Architecture`, `${v} the editor's address takes a reader to the page`);
    } catch (e) {
      must(false, `${v} stopped at ${page.url()}: ${(e as Error).message.split("\n")[0] ?? ""}`);
      await shot("x-stopped").catch(() => undefined);
    }
    await page.goto(`${base}/geo/atlas/settings`);
    await shot("13-settings");
    for (const c of opened) await c.close();
    await ctx.close();
  }
// Off, and on again: the tab and the pages go, and come back as they were.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
  const page = await ctx.newPage();
  const set = async (edit: { has_wiki?: boolean; archived?: boolean }): Promise<number> =>
    (await fetch(`${base}/api/v3/repos/geo/atlas`, { method: "PATCH", headers: { authorization: `Bearer ${seed.token}`, "content-type": "application/json" }, body: JSON.stringify(edit) })).status;
  const turn = (on: boolean): Promise<number> => set({ has_wiki: on });
  const tabs = async (): Promise<number> => {
    await page.goto(`${base}/geo/atlas`);
    return page.getByRole("link", { name: /^Wiki/ }).count();
  };
  try {
    must((await turn(false)) === 200 && (await tabs()) === 0, "turned off, the repository has no Wiki tab");
    must((await page.goto(wiki))?.status() === 404, "turned off, the wiki's address is not found");
    must((await turn(true)) === 200 && (await tabs()) > 0, "turned on again, the Wiki tab is back");
    await page.goto(`${wiki}/Architecture`);
    must((await page.locator("main").innerText()).includes("wrote this line"), "turned on again, the pages are as they were");
    // Archived while someone is writing: nothing is saved, and what they wrote is still there.
    const body = page.locator("textarea#wk-body");
    const words = "Words nobody should lose.";
    await page.goto(`${wiki}/Architecture/_edit`);
    await body.fill(`${await body.inputValue()}\n${words}\n`);
    must((await set({ archived: true })) === 200, "archived while the editor is open");
    await page.locator(".wk-acts button", { hasText: "Save" }).click();
    await page.getByText("This repository was archived").waitFor({ timeout: 30_000 });
    must((await body.inputValue()).includes(words), "a save refused because the repository is archived keeps the text in the editor");
    writeFileSync(join(out, "12-archived-save.light.1440.png"), await capture(page, { full: true }));
    await page.goto(`${wiki}/Architecture`);
    must(!(await page.locator("main").innerText()).includes(words) && (await page.locator('main a[href*="/_edit"], main a[href*="/_new"]').count()) === 0, "archived, the page reads as it was, with no Edit and no New page");
    must((await set({ archived: false })) === 200, "unarchived");
    await page.goto(`${wiki}/Architecture`);
    must((await page.locator('main a[href$="/wiki/Architecture/_edit"]').count()) > 0, "unarchived, Edit is back");
  } catch (e) {
    must(false, `turning the wiki off and on, or archiving, stopped at ${page.url()}: ${(e as Error).message.split("\n")[0] ?? ""}`);
  }
  await ctx.close();
}
await browser.close();
writeFileSync(join(out, "notes.txt"), `${notes.join("\n")}\n`);
console.log(bad === 0 ? "walk: every step held" : `walk: ${String(bad)} failed`);
process.exit(bad === 0 ? 0 : 1);
