// The wiki used as a person would, signed in: the Wiki tab, the sidebar, a page by name, edit, preview,
// save, an overlap from two tabs, a page not written, starting one. Light and dark, at 390 and 1440.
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
const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { session: string };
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
      await shot("5-saved");
      const other = await ctx.newPage();
      watch(other);
      await page.goto(`${wiki}/Architecture/_edit`);
      await other.goto(`${wiki}/Architecture/_edit`);
      for (const [p, who] of [[page, "The first tab"], [other, "The second tab"]] as const) {
        const l = (await body(p).inputValue()).split("\n");
        l[at] = `${who} wrote this line (${v}).`;
        await body(p).fill(l.join("\n"));
        await save(p);
        if (p === page) await p.waitForURL((u) => !u.pathname.endsWith("/_edit"), T);
      }
      await other.locator(".wk-moved").waitFor();
      const said = (await other.locator(".wk-moved").innerText()).replace(/\s+/g, " ");
      must(said.includes("You saved this page") && said.includes("Nothing is saved yet") && said.includes("The first tab") && said.includes("The second tab"), `${v} the overlap says: ${said}`);
      must((await body(other).inputValue()).includes("The second tab"), `${v} the editor still has the second tab's line`);
      await shot("6-overlap", other);
      await save(other);
      await other.waitForURL((u) => !u.pathname.endsWith("/_edit"), T);
      must((await other.locator("main").innerText()).includes("The second tab"), `${v} saving again after the overlap keeps the second tab's line`);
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
    } catch (e) {
      must(false, `${v} stopped at ${page.url()}: ${(e as Error).message.split("\n")[0] ?? ""}`);
      await shot("x-stopped").catch(() => undefined);
    }
    await ctx.close();
  }
await browser.close();
writeFileSync(join(out, "notes.txt"), `${notes.join("\n")}\n`);
console.log(bad === 0 ? "walk: every step held" : `walk: ${String(bad)} failed`);
process.exit(bad === 0 ? 0 : 1);
