// The wiki walked signed in, as a person would: Wiki tab, sidebar, a page by name, edit, preview,
// save, an overlap, a missing page. Light and dark at 390 and 1440. Screencast frames only.
// node walk.ts <base URL> <seed.json from demo-system> <out dir>, with $PROGRAM_BROWSER set.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
const R = process.env.GITHOST ?? "../githost"; // your githost clone
const { chromium } = (await import(join(R, "node_modules/playwright-core/index.mjs"))) as typeof import("playwright-core");
const { capture } = (await import(join(R, "tests/ui/capture.ts"))) as { capture: (p: unknown, o?: { full?: boolean }) => Promise<Buffer> };
const [base, seedFile, out] = process.argv.slice(2) as [string, string, string];
const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { session: string };
mkdirSync(out, { recursive: true });
const notes: string[] = [];
const note = (s: string): void => { notes.push(s); console.log(s); };
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER as string);
const repo = "/geo/atlas";
for (const theme of ["light", "dark"] as const)
  for (const width of [390, 1440]) {
    const v = `${theme}.${width}`;
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: theme, deviceScaleFactor: 1 });
    await ctx.addCookies([{ name: "githost_session", value: seed.session, url: base }]);
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") note(`${v} console error: ${m.text()}`); });
    page.on("pageerror", (e) => note(`${v} page error: ${e.message}`));
    const shot = async (name: string): Promise<void> => {
      writeFileSync(join(out, `${name}.${v}.png`), await capture(page, { full: true }));
    };
    try {
      await page.goto(base + repo);
      const tab = page.getByRole("link", { name: /^Wiki/ }).first();
      if (!(await tab.isVisible())) {
        // On a phone the tabs may scroll or sit in a menu.
        note(`${v}: the Wiki tab isn't visible on the repository page`);
        await page.goto(base + repo + "/wiki");
      } else await tab.click();
      await page.waitForLoadState("load");
      note(`${v}: Wiki tab -> ${new URL(page.url()).pathname}`);
      await shot("1-home");
      if (width < 1024) await page.locator("details.docs-contents > summary").click();
      const side = page.locator(width < 1024 ? "details.docs-contents nav a" : "nav.wk-nav a").filter({ hasNotText: /^Home$/ }).first();
      const sideName = (await side.textContent())?.trim();
      await side.click();
      await page.waitForLoadState("load");
      note(`${v}: sidebar "${sideName}" -> ${new URL(page.url()).pathname}`);
      await shot("2-sidebar-page");
      await page.goto(base + repo + "/wiki/Architecture");
      note(`${v}: by name /wiki/Architecture -> h1 "${(await page.locator("h1").first().textContent())?.trim()}"`);
      await page.getByRole("link", { name: /^Edit/ }).first().click();
      await page.waitForLoadState("load");
      await shot("3-edit");
      const src = page.locator("textarea#wk-body");
      const text = await src.inputValue();
      const lines = text.split("\n");
      const at = lines.findIndex((l, i) => i > 0 && l.trim() !== "" && !l.startsWith("#"));
      lines[at] = `Edited in the walk (${v}): ${lines[at]}`;
      await src.fill(lines.join("\n"));
      await page.getByRole("button", { name: "Preview" }).click();
      await page.waitForLoadState("load");
      await shot("4-preview");
      await page.locator(".wk-acts button", { hasText: "Save" }).click();
      await page.waitForLoadState("load");
      note(`${v}: saved -> ${new URL(page.url()).pathname}${new URL(page.url()).search}; shows edit: ${(await page.content()).includes(`Edited in the walk (${v})`)}`);
      await shot("5-saved");
      // Overlap: two editors from one base, the same line changed in each.
      const a = page, b = await ctx.newPage();
      await a.goto(base + repo + "/wiki/Architecture/_edit");
      await b.goto(base + repo + "/wiki/Architecture/_edit");
      const ed = async (p: typeof a, who: string): Promise<void> => {
        const t = (await p.locator("textarea#wk-body").inputValue()).split("\n");
        t[at] = `${who} says this line (${v}).`;
        await p.locator("textarea#wk-body").fill(t.join("\n"));
        await p.locator(".wk-acts button", { hasText: "Save" }).click();
        await p.waitForLoadState("load");
      };
      await ed(a, "Tab A");
      await ed(b, "Tab B");
      const alert = b.locator(".wk-moved");
      note(`${v}: overlap notice shown: ${await alert.isVisible()}; says: ${(await alert.locator("p").first().textContent())?.replace(/\s+/g, " ").trim()}`);
      await b.bringToFront();
      writeFileSync(join(out, `6-overlap.${v}.png`), await capture(b, { full: true }));
      await b.close();
      await page.goto(base + repo + "/wiki/No-Such-Page");
      await shot("7-missing");
    } catch (e) {
      note(`${v}: FAILED at ${page.url()}: ${(e as Error).message.split("\n")[0]}`);
      await shot("x-failed").catch(() => undefined);
    }
    await ctx.close();
  }
await browser.close();
writeFileSync(join(out, "notes.txt"), notes.join("\n") + "\n");
