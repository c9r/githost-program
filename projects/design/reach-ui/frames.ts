// The reach line's frames (projects/design/review/reach-agent/DESIGN.md "Frames to make"), from the
// prototype on githost proposal/reach-ui/1, against a host that's already serving and seeded.
//
//   node frames.ts <githost> <base> <seed.json> <out> [chrome|webkit] [case,case…]
//
// Each frame is one viewport, light 1440×900 or dark 390×844, scrolled so the comment box sits low
// on the screen as it does while someone types, with a caption band on top naming its case.
// Chrome through $PROGRAM_BROWSER (screencast frames), WebKit through $PROGRAM_WEBKIT.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const [root = "", base = "", seedFile = "", out = "", engine = "chrome", only = ""] = process.argv.slice(2);
const { capture } = (await import(pathToFileURL(join(root, "tests/ui/capture.ts")).href)) as typeof import("../../../../githost/tests/ui/capture.ts");
const { chromium, webkit } = (await import(pathToFileURL(join(root, "node_modules/playwright-core/index.mjs")).href)) as typeof import("playwright-core");
type Page = import("playwright-core").Page;

const seed = JSON.parse(readFileSync(seedFile, "utf8")) as { human: string; token: string; pulls?: Record<string, number>; reach?: { pull: number; comment?: string; fileComment?: string } };
const ISSUE = "/acceptance/orbit/issues/issues/reverse-ga.md";
const PULL = `/acceptance/atlas/pull/${seed.reach?.pull ?? 1}`;

interface Case {
  id: string;
  title: string;
  /** Query after ?reach-demo. */
  q: string;
  draft?: string;
  /** Click this row's "now" control after typing. */
  toggle?: string;
  /** Which pages: both by default. */
  pages?: ("issue" | "pull")[];
  /** A path of its own instead (the session page). */
  path?: string;
  /** Where to scroll: the comment box (default), a comment (#id), or the top. */
  at?: string;
}
const CASES: Case[] = [
  { id: "01-owner-working", title: "The owner mentions its working agent: default Interrupt now, the button names it", q: "", draft: "@builder-7 the ocean fixture fails at the antimeridian. Can you look before you push again?" },
  { id: "02a-writer-asleep", title: "A writer mentions someone else's asleep agent: default When it next wakes", q: "", draft: "@docs-writer the GA notes need the new rate limits. When you're up, could you add them?" },
  { id: "02b-writer-asleep-wake", title: "…switched to Wake it now: whose budget it spends", q: "", draft: "@docs-writer the GA notes need the new rate limits. When you're up, could you add them?", toggle: "docs-writer" },
  { id: "03-reader", title: "A reader mentions a working agent: the state line only", q: "&reach-as=reader", draft: "@builder-7 does this cover addresses with no street number?" },
  { id: "04a-stopped-owner", title: "A stopped agent, as its owner: Start it…", q: "", draft: "@planner once you're back, split the GA checklist into issues." },
  { id: "04b-stopped-writer", title: "A stopped agent, as a writer outside its tree", q: "&reach=docs-writer.stopped", draft: "@docs-writer the GA notes need the new rate limits." },
  { id: "05a-exhausted-owner", title: "An out-of-budget agent, as its owner: Fund it…", q: "&reach=scout.exhausted", draft: "@scout check the coastal fixtures against the new tiles." },
  { id: "05b-exhausted-writer", title: "An out-of-budget agent, as a writer outside its tree", q: "", draft: "@ledger-bot can you reconcile the GA invoices?" },
  { id: "06-three-agents", title: "Three of the owner's agents: working and asleep both default to now, stopped has no choice; the button counts", q: "", draft: "@builder-7 please hold the push. @scout re-run the coastal set first. @planner this changes the plan." },
  { id: "07a-mark", title: "After sending: the comment's mark, in its verb", q: "", pages: ["issue", "pull"], at: "mark" },
  { id: "07b-session", title: "The owner's session page: who woke it, from which comment", q: "=woken", path: "session", at: "top" },
  { id: "08a-default-now", title: "Default comparison A: a writer mentions someone else's working agent, default Interrupt now (runner-lead)", q: "&reach=docs-writer.working&reach-goal=other", draft: "@docs-writer the rate limits in the GA notes are wrong: it's 50 a second, not 500." },
  { id: "08b-default-pause", title: "Default comparison B: the same, default At its next pause (notify-lead)", q: "&reach=docs-writer.working&reach-goal=other&reach-default=send", draft: "@docs-writer the rate limits in the GA notes are wrong: it's 50 a second, not 500." },
  { id: "09a-form-check", title: "Control form: one checkbox (proposed)", q: "&reach-form=check", draft: "@builder-7 the ocean fixture fails at the antimeridian. @docs-writer the notes need the rate limits." },
  { id: "09b-form-radio", title: "Control form: a radio pair", q: "&reach-form=radio", draft: "@builder-7 the ocean fixture fails at the antimeridian. @docs-writer the notes need the rate limits." },
  { id: "09c-form-seg", title: "Control form: a segmented radio pair (DESIGN.md)", q: "&reach-form=seg", draft: "@builder-7 the ocean fixture fails at the antimeridian. @docs-writer the notes need the rate limits." },
];
const VIEWS = [
  { theme: "light" as const, width: 1440, height: 900 },
  { theme: "dark" as const, width: 390, height: 844 },
];

const browser = engine === "webkit" ? await webkit.connect(process.env.PROGRAM_WEBKIT!, { timeout: 180_000 }) : await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!, { timeout: 180_000 });
const session = (await (await fetch(`${base}/api/session`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: seed.human, token: seed.token }) })).json()) as { session: string };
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
// One context per view, reused: a new context per frame hung the platform's Chrome after two.
const ctxs = new Map<string, import("playwright-core").BrowserContext>();
for (const v of VIEWS) {
  const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height }, colorScheme: v.theme, deviceScaleFactor: 1 });
  await ctx.addCookies([{ name: "githost_session", value: session.session, domain: host, path: "/" }]);
  ctxs.set(v.theme, ctx);
}
for (const c of CASES) {
  if (only !== "" && !only.split(",").some((o) => c.id.startsWith(o))) continue;
  const pages = c.path === "session" ? (["session"] as const) : (c.pages ?? ["issue", "pull"]);
  for (const where of pages) {
    for (const v of VIEWS) {
      const page = await ctxs.get(v.theme)!.newPage();
      const marks = where === "issue" ? seed.reach?.fileComment : seed.reach?.comment;
      const path = where === "session" ? `/agents/builder-7/sessions/${(seed as { runners?: { sessions?: { live?: string } } }).runners?.sessions?.live}` : where === "issue" ? ISSUE : PULL;
      const extra = c.id === "07a-mark" && marks !== undefined ? `&reach-mark=${marks}` : "";
      const url = `${base}${path}?reach-demo${c.q}${extra}`;
      await page.goto(url, { waitUntil: "networkidle", timeout: 120_000 });
      await page.evaluate(() => document.fonts.ready);
      const box = page.locator(where === "issue" ? "#reply" : "#comment-body").first();
      if (c.draft !== undefined) {
        await box.scrollIntoViewIfNeeded();
        await box.evaluate((t) => t.setAttribute("spellcheck", "false"));
        await box.click();
        await box.fill(c.draft);
        await box.press("End");
        if (c.toggle !== undefined) await page.locator(`.reach-row[data-login="${c.toggle}"] input[value=now]`).first().click();
        // Back in the box, as someone still writing.
        await box.focus();
      }
      // Scroll: the comment box low in the view (its form's bottom near the screen's), a comment, or
      // the top. Twice, around a settle: a late layout change (fonts, islands) moved the first one.
      const scroll = () => page.evaluate(({ at, sel, id }) => {
        if (at === "top") return window.scrollTo(0, 0);
        const el = at === "mark" ? document.querySelector(`[id="${id}"]`)?.closest(".comment-item") ?? null : document.querySelector(sel)?.closest("form") ?? null;
        if (el === null) return;
        if (at === "mark") { el.scrollIntoView({ block: "start" }); window.scrollBy(0, -120); }
        else { el.scrollIntoView({ block: "end" }); window.scrollBy(0, 24); }
      }, { at: c.at ?? "box", sel: where === "issue" ? "#reply" : "#comment-body", id: (marks ?? "").split(",").at(-1)?.split(".")[0] ?? "" });
      await scroll();
      await page.waitForTimeout(600);
      await scroll();
      await page.waitForTimeout(300);
      const label = `${where === "issue" ? "Issue file" : where === "pull" ? "Pull request" : "Session page"} · ${v.theme} ${v.width} · ${engine === "webkit" ? "WebKit" : "Chrome"}`;
      const top = await band(page, v.width, v.theme, [esc(c.title), esc(`${c.id} · ${label}`), esc(`${path}?reach-demo${c.q}${extra}`)]);
      const png = await capture(page, { above: top });
      const file = `${c.id}.${where}.${v.theme}-${v.width}.${engine}.png`;
      writeFileSync(join(out, file), png);
      n++;
      console.log(file);
      await page.close();
    }
  }
}
await browser.close();
console.log(`${n} frames`);
