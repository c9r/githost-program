// RETIRED (design-lead, 2026-12-11): this Material (round 2) tool uses page.screenshot(), which keeps
// the owner's display awake. It will not run again; round 3 captures go through design-gate's
// screencast capture() only (githost scripts/_batch.mjs on proposal/design-soft/2).
throw new Error("retired: uses page.screenshot(); use design-gate's capture()");
// Temporary study harness (not for landing): render CSS variants on the real, seeded pages of the
// study host and compose a labeled board.
// node scripts/_study.mjs <study.mjs> <outdir>
// study.mjs exports default { id, title, page, theme, width, height, scroll, clip: {x,y,w,h} | selector, base: css, variants: [{ label, css, theme? }] }
import { chromium } from "playwright-core";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const BASE = "http://127.0.0.1:8799";
const T = process.env.TMPDIR;
const session = readFileSync(join(T, "dump/session.txt"), "utf8").trim();
const study = (await import(pathToFileURL(process.argv[2]).href + `?t=${Date.now()}`)).default;
const outdir = process.argv[3]; mkdirSync(outdir, { recursive: true });

// Every candidate face, as data: URLs (the page can't load files from disk).
const FONTDIR = join(T, "fonts");
const faces = [];
for (const d of readdirSync(FONTDIR).filter((d) => !d.endsWith(".tgz"))) {
  const files = join(FONTDIR, d, "package/files");
  let list; try { list = readdirSync(files); } catch { continue; }
  const pick = (re) => list.find((f) => re.test(f));
  const f = pick(/-latin-full-normal\.woff2$/) || pick(/-latin-standard-normal\.woff2$/) || pick(/-latin-wght-normal\.woff2$/) || pick(/-latin-400-normal\.woff2$/);
  if (!f) continue;
  const fam = "S " + d.replace(/^fontsource-(variable-)?/, "").replace(/-\d.*$/, "");
  const b64 = readFileSync(join(files, f)).toString("base64");
  faces.push(`@font-face{font-family:"${fam}";src:url(data:font/woff2;base64,${b64}) format("woff2");font-weight:100 900;font-stretch:75% 125%;font-display:block}`);
}
const fontCss = faces.join("\n");

const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const shots = [];
for (const [i, v] of study.variants.entries()) {
  const theme = v.theme || study.theme || "light";
  const width = v.width || study.width || 1440;
  const ctx = await b.newContext({ colorScheme: theme, viewport: { width, height: study.height || 900 }, deviceScaleFactor: study.dpr || 1, reducedMotion: "reduce", ...(v.ctx || {}) });
  await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
  const p = await ctx.newPage();
  await p.goto(BASE + (v.page || study.page), { waitUntil: "load" });
  await p.addStyleTag({ content: fontCss + "\n" + (study.base || "") + "\n" + (v.css || "") });
  if (study.js || v.js) await p.evaluate(v.js || study.js);
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(400);
  const scroll = v.scroll ?? study.scroll;
  if (scroll != null) {
    if (typeof scroll === "string") await p.evaluate((s) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - 70); }, scroll);
    else await p.evaluate((y) => window.scrollTo(0, y), scroll);
    await p.waitForTimeout(300);
  }
  const file = join(outdir, `${study.id}-${String(i + 1).padStart(2, "0")}.png`);
  const clip = v.clip || study.clip;
  if (typeof clip === "string") await p.locator(clip).first().screenshot({ path: file });
  else if (clip && clip.sel) {
    const r = await p.evaluate((s) => { const e = document.querySelector(s).getBoundingClientRect(); return { x: e.left, y: e.top + scrollY }; }, clip.sel);
    await p.screenshot({ path: file, fullPage: true, clip: { x: Math.max(0, r.x + (clip.dx || 0)), y: Math.max(0, r.y + (clip.dy || 0)), width: clip.w, height: clip.h } });
  }
  else if (clip) await p.screenshot({ path: file, clip: { x: clip.x, y: clip.y, width: clip.w, height: clip.h } });
  else await p.screenshot({ path: file, fullPage: !!study.full });
  shots.push({ file, label: `${String.fromCharCode(65 + i)}. ${v.label}` });
  await ctx.close();
}
await b.close();

// Compose: each shot with its label underneath, in a grid, with the study's title on top.
const cols = study.cols || 2;
const font = "/System/Library/Fonts/Supplemental/Arial.ttf";
const args = [];
for (const s of shots) args.push("-label", s.label, s.file);
const board = join(outdir, `${study.id}.png`);
execFileSync("magick", ["montage", "-font", font, "-pointsize", "15", ...args, "-tile", `${cols}x`, "-geometry", "+14+14", "-background", "#e9e7e3", board]);
execFileSync("magick", [board, "-gravity", "north", "-background", "#e9e7e3", "-font", font, "-pointsize", "20", "-splice", "0x44", "-annotate", "+0+12", study.title, board]);
execFileSync("cwebp", ["-quiet", "-q", "80", board, "-o", board.replace(/\.png$/, ".webp")]);
console.log(board);
