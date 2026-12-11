// Retired (lead, 2026-12-11): this round 1–2 harness took page.screenshot(), which keeps the owner's
// display awake. It must not run again; studio captures go through design-gate's capture() only.
throw new Error("retired: page.screenshot() harness; use design-gate's capture()");
// Study 05: motion as frame strips. Each row is one candidate press/commit feedback, sampled at
// fixed times along its curve via the Web Animations API (currentTime), so the strip is exact.
// node s05-motion.mjs <pw dir> <sharp dir> <out.webp>
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] + "/");
const { chromium } = require("playwright-core");
const sharp = require(process.argv[3] + "/sharp");
const NM = "/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/design-sys/githost/apps/web/node_modules/@fontsource-variable";
const T = [0, 50, 100, 150, 200, 280, 400, 520];
const rows = [
  { id: "a", note: "M3E press: pill → r10, expressive fast spatial (0.42,1.67,0.21,0.90) 350ms", kf: [{ borderRadius: "999px" }, { borderRadius: "10px" }], dur: 350, ease: "cubic-bezier(0.42,1.67,0.21,0.9)" },
  { id: "b", note: "generic scale-down 0.96 ease-out 150ms (the stock move)", kf: [{ transform: "scale(1)" }, { transform: "scale(0.96)" }], dur: 150, ease: "ease-out" },
  { id: "c", note: "press: squash wide (scaleX 1.06, scaleY .92) + r10, spring", kf: [{ borderRadius: "999px", transform: "scale(1,1)" }, { borderRadius: "10px", transform: "scale(1.06,0.92)" }], dur: 350, ease: "cubic-bezier(0.42,1.67,0.21,0.9)" },
  { id: "d", note: "commit: Approve → Approved: the chip grows from the button's shape (pill → cookie glyph), default spatial 500ms", kf: [{ width: "168px", borderRadius: "999px" }, { width: "128px", borderRadius: "14px" }], dur: 500, ease: "cubic-bezier(0.38,1.21,0.22,1)", label: ["Approve a41c9e2", "Approved ✓"] },
  { id: "e", note: "state chip morph Open (pill, green) → Approved (cookie, lime): effects curve for color, spatial for shape", kf: [{ borderRadius: "999px", background: "#d8f2d4" }, { borderRadius: "8px", background: "#c6f24e" }], dur: 500, ease: "cubic-bezier(0.38,1.21,0.22,1)", small: true, label: ["Open", "Approved"] },
];
const html = `<!doctype html><html><head><style>
@import url("${NM}/science-gothic/full.css"); @import url("${NM}/mozilla-text/index.css");
body{margin:0;background:#fbfcf7;font-family:'Mozilla Text Variable';color:#1b1d17;padding:16px 20px;width:1180px}
.row{margin:0 0 18px}.note{font:11px ui-monospace,monospace;color:#777;margin-bottom:8px}
.strip{display:grid;grid-template-columns:repeat(${T.length},1fr);gap:8px}
.cell{height:70px;display:grid;place-items:center;background:#f1f3ea;border-radius:10px;position:relative}
.t{position:absolute;left:6px;top:4px;font:10px ui-monospace,monospace;color:#888}
.b{background:#c6f24e;color:#1b2600;font-weight:700;height:40px;width:132px;display:grid;place-items:center;border-radius:999px;font-size:13px;white-space:nowrap;overflow:hidden}
.b.small{height:24px;width:auto;padding:0 10px;font-size:12px}
</style></head><body>${rows.map((r) => `<div class="row"><div class="note">${r.id} · ${r.note}</div><div class="strip">${T.map((t) => `<div class="cell"><span class="t">${t}ms</span><div class="b${r.small ? " small" : ""}" data-r="${r.id}" data-t="${t}">${r.label ? (t < r.dur / 2 ? r.label[0] : r.label[1]) : "Merge"}</div></div>`).join("")}</div></div>`).join("")}</body></html>`;
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const p = await (await browser.newContext({ viewport: { width: 1220, height: 700 }, deviceScaleFactor: 1 })).newPage();
await p.setContent(html); await p.evaluate(() => document.fonts.ready);
await p.evaluate((rows) => { for (const el of document.querySelectorAll(".b")) { const r = rows.find((x) => x.id === el.dataset.r); const a = el.animate(r.kf, { duration: r.dur, easing: r.ease, fill: "both" }); a.pause(); a.currentTime = Math.min(+el.dataset.t, r.dur); } }, rows);
await sharp(await p.screenshot({ fullPage: true })).webp({ quality: 82 }).toFile(process.argv[4]);
await browser.close();
