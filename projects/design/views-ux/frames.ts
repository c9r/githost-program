// Saved views' frames (DIRECTION.md §9), from the prototype on githost proposal/views-ux/1, against
// a host that's already serving and seeded (scripts/seed-demo.ts: orbit's issues/views.yaml).
//
//   node frames.ts <githost> <base> <seed.json> <out> [chrome|webkit] [case,case…]
//
// Each frame is one viewport, light 1440×900 or dark 390×844, with a caption band on top naming
// its case. Chrome through $PROGRAM_BROWSER (screencast frames), WebKit through $PROGRAM_WEBKIT.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [root = "", base = "", seedFile = "", out = "", engine = "chrome", only = ""] = process.argv.slice(2);
const { capture } = (await import(pathToFileURL(join(root, "tests/ui/capture.ts")).href)) as typeof import("../../../../githost/tests/ui/capture.ts");
const pw = engine === "webkit" ? process.env["PW_WEBKIT"] ?? join(root, "node_modules/playwright-core/index.mjs") : join(root, "node_modules/playwright-core/index.mjs");
const { chromium, webkit } = (await import(pathToFileURL(pw).href)) as typeof import("playwright-core");
type Page = import("playwright-core").Page;

const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { human: string; token: string; reader?: { name: string; token: string } };
const PROJECTS = "/acceptance/orbit/projects";

// The platform's remote WebKit fails Playwright's pointer clicks on every control on the page
// (html "intercepts pointer events", though WebKit's own elementFromPoint finds the control, and a
// forced click lands nowhere), so there a control is activated as a keyboard would, through the
// DOM: popovertarget and form submission still run as the browser's own. Chrome clicks as a person.
const press = (l: import("playwright-core").Locator) => (engine === "webkit" ? l.evaluate((e: HTMLElement) => e.click()) : l.click());

interface Case {
  id: string;
  title: string;
  /** The page's query string; per width where a case changes what the next one sees (a save). */
  q: string | ((phone: boolean) => string);
  /** Signed in as orbit's reader (seed.json "reader") rather than ines. */
  reader?: boolean;
  /** What to do once the page is loaded. */
  act?: (page: Page, phone: boolean) => Promise<void>;
}
const CASES: Case[] = [
  { id: "01-tabs", title: "Projects opens on the first saved view: eight tabs from issues/views.yaml, overflowing at 390", q: "" },
  { id: "02-changed", title: "A changed view: the tab's dot, the filter's count, Discard and Save at the tab row's end", q: "?q=is:open+label:launch" },
  {
    id: "03-menu",
    title: "The view menu on a changed view: Save, Save as new, Discard; Rename, Duplicate, Move, Delete; the file",
    q: "?q=is:open+label:launch",
    act: async (page) => {
      await press(page.locator(".vt-caret").first());
      await page.waitForTimeout(300);
    },
  },
  {
    id: "04-new",
    title: "New view: a name first, then one commit to issues/views.yaml",
    q: "?q=is:open+label:launch",
    act: async (page) => {
      await press(page.locator(".vt-new button").first());
      await page.locator("#vt-new-name").fill("Launch, open");
      await page.waitForTimeout(300);
    },
  },
  {
    id: "05-conflict",
    title: "Save after someone else changed the same view: nothing written, the reason, your changes still here",
    q: "?view=bug-triage&q=is:open+label:bug+-label:latency",
    act: async (page) => {
      await page.evaluate(() => {
        const was = document.querySelector<HTMLInputElement>(".vt-save input[name=was]")!;
        was.value = JSON.stringify({ layout: "table", query: "label:bug" });
      });
      await Promise.all([page.waitForLoadState("networkidle"), press(page.locator(".vt-save button[type=submit]"))]);
      await page.waitForTimeout(300);
    },
  },
  {
    id: "05b-reader",
    title: "A reader changes the view: the dot, Discard and Copy link; the menu has no writes",
    q: "?view=bug-triage&q=label:bug",
    reader: true,
    act: async (page) => {
      await press(page.locator(".vt-caret").first());
      await page.waitForTimeout(300);
    },
  },
  { id: "06-table", title: "My work: a table view, its query assignee:@me sorted by due", q: "?view=my-work" },
  { id: "07-invalid", title: "A query with a typo: the bad token named, the rest still applied; a key nothing has, quietly", q: "?q=is:opne+labl:bug+label:launch" },
  { id: "08-nothing", title: "Nothing matches the query", q: "?view=bug-triage&q=label:bug+assignee:nobody" },
  {
    id: "09-suggest",
    title: "Typing in the filter: keys, then that key's values",
    q: "",
    act: async (page) => {
      const box = page.locator("#pj-q");
      await box.focus();
      await box.evaluate((i: HTMLInputElement) => i.setSelectionRange(i.value.length, i.value.length));
      await box.pressSequentially(" la", { delay: 40 });
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Enter");
      await box.pressSequentially("la", { delay: 40 });
      await page.waitForTimeout(300);
    },
  },
  {
    id: "10-saved",
    title: "After Save: the dot gone, the commit said",
    q: (phone) => (phone ? "?view=launch&q=label:launch+is:open+has:due" : "?view=launch&q=label:launch+is:open"),
    act: async (page) => {
      // A rerun finds this query saved already: change it once more, so there's something to save.
      if ((await page.locator(".vt-save button[type=submit]").count()) === 0) await page.goto(`${page.url()}+-label:wontfix`, { waitUntil: "networkidle" });
      await Promise.all([page.waitForLoadState("networkidle"), press(page.locator(".vt-save button[type=submit]"))]);
      await page.waitForTimeout(300);
    },
  },
];
const VIEWS = [
  { theme: "light" as const, width: 1440, height: 900 },
  { theme: "dark" as const, width: 390, height: 844 },
];

const browser = engine === "webkit" ? await webkit.connect(process.env["PROGRAM_WEBKIT"]!, { timeout: 180_000 }) : await chromium.connectOverCDP(process.env["PROGRAM_BROWSER"]!, { timeout: 180_000 });
const host = new URL(base).hostname;
mkdirSync(out, { recursive: true });

async function band(page: Page, w: number, theme: string, lines: string[]): Promise<Buffer> {
  const p = await page.context().newPage();
  await p.setViewportSize({ width: w, height: 400 });
  const big = Math.round(Math.min(26, Math.max(17, w / 40)));
  await p.setContent(`<body style="margin:0;background:${theme === "dark" ? "#111" : "#f4f1ec"};color:${theme === "dark" ? "#eee" : "#111"};font:${Math.round(big * 0.7)}px system-ui,sans-serif"><div id="b" style="padding:${Math.round(big * 0.7)}px ${Math.round(big * 0.8)}px"><div style="font-weight:700;font-size:${big}px;line-height:1.3">${lines[0]}</div>${lines.slice(1).map((l) => `<div style="margin-top:4px;opacity:.75">${l}</div>`).join("")}</div></body>`);
  const h = await p.evaluate(() => Math.ceil(document.getElementById("b")!.getBoundingClientRect().height));
  const png = await capture(p, { clip: { x: 0, y: 0, width: w, height: h } });
  await p.close();
  return png;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
let n = 0;
const signIn = async (name: string, token: string) => ((await (await fetch(`${base}/api/session`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name, token }) })).json()) as { session: string }).session;
const sessions = { ines: await signIn(seed.human, seed.token), reader: seed.reader !== undefined ? await signIn(seed.reader.name, seed.reader.token) : undefined };
// One context per view and person, reused: a new context per frame hung the platform's Chrome.
const ctxs = new Map<string, import("playwright-core").BrowserContext>();
for (const v of VIEWS) {
  for (const [who, sid] of Object.entries(sessions)) {
    if (sid === undefined) continue;
    const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, colorScheme: v.theme, deviceScaleFactor: 1 });
    await ctx.addCookies([{ name: "githost_session", value: sid, domain: host, path: "/" }]);
    ctxs.set(`${v.theme}.${who}`, ctx);
  }
}
const measures: string[] = [];
for (const c of CASES) {
  if (only !== "" && !only.split(",").some((o) => c.id.startsWith(o))) continue;
  for (const v of VIEWS) {
    const ctx = ctxs.get(`${v.theme}.${c.reader === true ? "reader" : "ines"}`);
    if (ctx === undefined) continue;
    const page = await ctx.newPage();
    const q = typeof c.q === "string" ? c.q : c.q(v.width < 720);
    const url = `${base}${PROJECTS}${q}`;
    await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
    await page.evaluate(() => document.fonts.ready);
    if (c.act !== undefined) await c.act(page, v.width < 720);
    await page.waitForTimeout(300);
    // How much of the first screen the work gets: from the top of the board or table to the fold.
    const top = await page.evaluate(() => {
      const w = document.querySelector(".board-jump, .board-cols, .btable, .blist, .blankslate");
      return w !== null ? Math.round(w.getBoundingClientRect().top + window.scrollY) : -1;
    });
    measures.push(`${c.id} ${v.theme}-${v.width}: work starts at ${top}px of ${v.height} (${top > 0 ? Math.round((100 * (v.height - top)) / v.height) : "?"}% left for it)`);
    const label = `${v.theme} ${v.width} · ${engine === "webkit" ? "WebKit" : "Chrome"}`;
    const head = await band(page, v.width, v.theme, [esc(c.title), esc(`${c.id} · ${label}`), esc(`${PROJECTS}${decodeURIComponent(q)}`)]);
    const png = await capture(page, { above: head });
    const file = `${c.id}.${v.theme}-${v.width}.${engine}.png`;
    writeFileSync(join(out, file), png);
    n++;
    console.log(file);
    await page.close();
  }
}
await browser.close();
console.log(measures.join("\n"));
console.log(`${n} frames`);
