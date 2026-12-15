// The hosted repositories' pages as an anonymous visitor sees them: each page's status and what its
// main shows, every same-origin request it makes that fails, and the code page's own links followed
// (files, folders, README images). Prints FAIL lines for what's broken.
//   node pages.ts <base>
import { createRequire } from "node:module";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const base = process.argv[2]!;
const require = createRequire(join(dirname(fileURLToPath(import.meta.url)), "node_modules/"));
const { chromium } = require("playwright-core");
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER!);
const ctx = browser.contexts()[0] ?? (await browser.newContext());
const page = await ctx.newPage();
await page.setViewportSize({ width: 1280, height: 900 });
const look = async (p: string, minChars = 200): Promise<void> => {
  const failed: string[] = [];
  const onResp = (r: any) => { const u: string = r.url(); if (u.startsWith(base) && r.status() >= 400) failed.push(`${r.status()} ${u.slice(base.length)}`); };
  page.on("response", onResp);
  const t = performance.now();
  let status = 0;
  try { status = (await page.goto(base + p, { waitUntil: "networkidle", timeout: 60000 }))?.status() ?? 0; } catch (e) { failed.push(String(e).slice(0, 160)); }
  const ms = Math.round(performance.now() - t);
  const text: string = await page.evaluate(() => (document.querySelector("main") ?? document.body).innerText).catch(() => "");
  page.off("response", onResp);
  const brief = text.replace(/\s+/g, " ").slice(0, 160);
  const ok = status === 200 && failed.length === 0 && text.length >= minChars;
  console.log(`${ok ? "ok  " : "FAIL"} ${status} ${ms}ms ${p} — ${text.length} chars: ${brief}`);
  for (const f of [...new Set(failed)].slice(0, 8)) console.log(`     ! ${f}`);
};
const links = async (p: string, re: RegExp, n: number): Promise<string[]> => {
  await page.goto(base + p, { waitUntil: "domcontentloaded", timeout: 60000 });
  const hrefs: string[] = await page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => (a as HTMLAnchorElement).getAttribute("href")!));
  return [...new Set(hrefs.filter((h) => re.test(h)))].slice(0, n);
};
for (const r of ["githost/githost", "githost/program"]) {
  // A private repository shows a stranger nothing: its overview is a 404.
  if ((await fetch(`${base}/api/v3/repos/${r}`)).status === 404) {
    const st = (await page.goto(`${base}/${r}`, { waitUntil: "domcontentloaded" }))?.status();
    console.log(`${st === 404 ? "ok  " : "FAIL"} ${st} /${r} — private: an anonymous visitor gets 404 (its pages are for its members)`);
    continue;
  }
  for (const p of ["", "/issues", "/pulls", "/projects", "/commits", "/compare", "/branches", "/tags", "/releases", "/log", "/tree"]) await look(`/${r}${p}`, 100);
  // The code page's own links: files and folders, then a commit from the commits page.
  for (const h of await links(`/${r}/tree`, /\/(blob|tree)\?.*path=/, 5)) await look(h.replace(/&amp;/g, "&"), 20);
  for (const h of await links(`/${r}/commits`, /\/commit\/[0-9a-f]{40}$/, 1)) await look(h, 200);
}
await browser.close();
