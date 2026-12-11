// Retired (lead, 2026-12-11): this round 1–2 harness took page.screenshot(), which keeps the owner's
// display awake. It must not run again; studio captures go through design-gate's capture() only.
throw new Error("retired: page.screenshot() harness; use design-gate's capture()");
// Study 14: an agent mark of my own (lead: "the gear at 12px reads as a settings icon").
// Each candidate shares the sun's anatomy (a deep core in a pale field, in the agent's hue) so
// people and agents are one family, told apart by construction: suns are grown, agents are made.
// Usage: node s14-marks.mjs <pw dir> <outdir>
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";
const [pwDir, outDir] = process.argv.slice(2);
const { chromium } = createRequire(join(resolve(pwDir), "x.js"))("playwright-core");
const outAbs = resolve(outDir); mkdirSync(outAbs, { recursive: true });
const FONTS = resolve(process.env.FONTS_DIR);

const halo = (h, dark) => (dark ? `oklch(0.42 0.09 ${h})` : `oklch(0.86 0.09 ${h})`);
const core = (h, dark) => (dark ? `oklch(0.86 0.13 ${h})` : `oklch(0.46 0.17 ${h})`);
const sun = (h, d) => `<circle cx="12" cy="12" r="11.5" fill="${halo(h, d)}"/><circle cx="12" cy="12" r="6.5" fill="${core(h, d)}"/>`;

// Candidates. All on a 24 grid.
const C = {
  A: { name: "square lamp", note: "a sun built square: square core in a square field", svg: (h, d) => `<rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="${halo(h, d)}"/><rect x="6" y="6" width="12" height="12" rx="1" fill="${core(h, d)}"/>` },
  B: { name: "framed sun", note: "a round core in a square field: a light someone made", svg: (h, d) => `<rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="${halo(h, d)}"/><circle cx="12" cy="12" r="6.5" fill="${core(h, d)}"/>` },
  C: { name: "cursor", note: "a square field with a block cursor in its lower left: it writes", svg: (h, d) => `<rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="${halo(h, d)}"/><rect x="5" y="5" width="7" height="14" fill="${core(h, d)}"/>` },
  D: { name: "half lamp", note: "a square field, core filling its lower half: a level, a tank", svg: (h, d) => `<rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="${halo(h, d)}"/><rect x="0.5" y="12" width="23" height="11.5" rx="3" fill="${core(h, d)}"/><rect x="0.5" y="12" width="23" height="4" fill="${core(h, d)}"/>` },
  E: { name: "diamond", note: "a sun turned 45°: core and field both diamonds", svg: (h, d) => `<path d="M12 0.5 23.5 12 12 23.5 0.5 12Z" fill="${halo(h, d)}"/><path d="M12 6 18 12 12 18 6 12Z" fill="${core(h, d)}"/>` },
  F: { name: "two cores", note: "a square field with two small cores side by side: a pair of eyes, a pair of LEDs", svg: (h, d) => `<rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="${halo(h, d)}"/><rect x="5" y="9" width="5.5" height="6" fill="${core(h, d)}"/><rect x="13.5" y="9" width="5.5" height="6" fill="${core(h, d)}"/>` },
  G: { name: "pixel sun", note: "a sun drawn on a 6×6 grid: the same light, rasterized", svg: (h, d) => { const px = [[2,0],[3,0],[1,1],[2,1],[3,1],[4,1],[0,2],[1,2],[4,2],[5,2],[0,3],[1,3],[4,3],[5,3],[1,4],[2,4],[3,4],[4,4],[2,5],[3,5]]; const cp = [[2,2],[3,2],[2,3],[3,3]]; return px.map(([x,y]) => `<rect x="${x*4}" y="${y*4}" width="4" height="4" fill="${halo(h, d)}"/>`).join("") + cp.map(([x,y]) => `<rect x="${x*4}" y="${y*4}" width="4" height="4" fill="${core(h, d)}"/>`).join(""); } },
  H: { name: "slot", note: "a square field with a horizontal core bar: a visor", svg: (h, d) => `<rect x="0.5" y="0.5" width="23" height="23" rx="3" fill="${halo(h, d)}"/><rect x="5" y="9.5" width="14" height="5" fill="${core(h, d)}"/>` },
  I: { name: "gear (pin-up 1)", note: "cookie6, for comparison", svg: (h, d) => { const n = 6, a = 0.1, pts = []; for (let i = 0; i < 96; i++) { const t = (i / 96) * Math.PI * 2; const r = 11.5 * (1 - a + a * Math.cos(n * t)); pts.push(`${(12 + r * Math.cos(t)).toFixed(2)},${(12 + r * Math.sin(t)).toFixed(2)}`); } return `<polygon points="${pts.join(" ")}" fill="${d ? "#e9ecea" : "#141716"}"/>`; } },
};
const AG = [["builder-7", 150], ["planner", 250], ["migration-planner", 40], ["intern-bot", 320]];
const PP = [["rhea", 20], ["sam", 200]];

function board(dark) {
  const bg = dark ? "#101211" : "#f8f9f8", fg = dark ? "#e9ecea" : "#141716", mu = dark ? "#a3aaa6" : "#5c6460";
  const rows = Object.entries(C).map(([k, c]) => {
    const m = (h, s) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${c.svg(h, dark)}</svg>`;
    const s = (h, sz) => `<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" aria-hidden="true">${sun(h, dark)}</svg>`;
    const sizes = [12, 16, 20, 32].map((z) => `<span class="cell">${m(150, z)}</span>`).join("");
    const line = (sz) => `<div class="line" style="font-size:${sz === 12 ? 12 : 14}px">${m(150, sz)} <b>builder-7</b> pushed 2 commits · ${s(20, sz)} <b>rhea</b> approved · ${m(250, sz)} <b>planner</b> opened #11 · ${s(200, sz)} <b>sam</b> commented</div>`;
    const crowd = `<div class="crowd">${AG.map(([, h]) => m(h, 20)).join("")}${PP.map(([, h]) => s(h, 20)).join("")}</div>`;
    return `<div class="row"><div class="k">${k}</div><div class="nm"><b>${c.name}</b><br><span>${c.note}</span></div><div class="sizes">${sizes}</div><div class="ctx">${line(12)}${line(16)}${line(20)}${crowd}</div></div>`;
  }).join("");
  return `<!doctype html><html><head><style>
@font-face{font-family:MT;src:url(${FONTS}/mozilla-text/files/mozilla-text-latin-wght-normal.woff2)}
body{margin:0;padding:20px 24px;background:${bg};color:${fg};font:14px/1.45 MT,system-ui;width:1500px}
h1{font-size:15px;margin:0 0 12px;font-weight:600}
.row{display:grid;grid-template-columns:24px 230px 170px 1fr;gap:16px;align-items:center;padding:12px 0;border-top:1px solid ${dark ? "#2a2f2c" : "#dde1de"}}
.k{font-weight:700}.nm span{color:${mu};font-size:12px}
.sizes{display:flex;gap:10px;align-items:end}.line{display:flex;align-items:center;gap:5px;white-space:nowrap;margin:3px 0}.line svg{flex:none}
.crowd{display:flex;gap:4px;margin-top:6px}
</style></head><body><h1>14 Agent marks of my own, beside suns (${dark ? "dark" : "light"}): 12, 16, 20, 32px; in a line at 12/16/20; a crowd of 4 agents and 2 people</h1>${rows}</body></html>`;
}

const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const page = await (browser.contexts()[0] ?? (await browser.newContext())).newPage();
for (const dark of [false, true]) {
  const f = join(outAbs, `14-${dark ? "dark" : "light"}.html`);
  writeFileSync(f, board(dark));
  await page.setViewportSize({ width: 1548, height: 900 });
  await page.goto("file://" + f);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(outAbs, `14-agent-marks-${dark ? "dark" : "light"}.png`), fullPage: true });
}
await browser.close();
