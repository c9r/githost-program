// RETIRED (design-lead, 2026-12-11): this Material (round 2) tool uses page.screenshot(), which keeps
// the owner's display awake. It will not run again; round 3 captures go through design-gate's
// screencast capture() only (githost scripts/_batch.mjs on proposal/design-soft/2).
throw new Error("retired: uses page.screenshot(); use design-gate's capture()");
// Temporary: measure the dock's text contrast over what's under the glass. For each theme and each
// backdrop (the real diff scrolled under it; a solid block of the worst ink the page has), hide the
// dock's text, shoot, and take the worst pixel behind each label against the label's own color.
import { chromium } from "playwright-core";
import { readFileSync, writeFileSync } from "node:fs";
const BASE = "http://127.0.0.1:8799";
const T = process.env.TMPDIR;
const session = readFileSync(T + "/dump/session.txt", "utf8").trim();
const b = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const out = [];
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
for (const theme of ["light", "dark"]) for (const media of ["", "transparency"]) for (const backdrop of ["diff", "worst-ink", "worst-wash"]) {
  const ctx = await b.newContext({ colorScheme: theme, viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  await ctx.addCookies([{ name: "githost_session", value: session, url: BASE }]);
  const p = await ctx.newPage();
  if (media) { const s = await ctx.newCDPSession(p); await s.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-transparency", value: "reduce" }, { name: "prefers-color-scheme", value: theme }] }); }
  await p.goto(BASE + "/acceptance/atlas/pull/11/files");
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => scrollTo(0, 1880));
  // Worst ink: the page's strongest text color, solid, under the whole dock (light text in dark, dark ink in light).
  // Worst wash: the most saturated tinted surface the sheet has (the deletion gutter).
  if (backdrop !== "diff") await p.evaluate((k) => {
    const d = document.querySelector(".review-form").getBoundingClientRect();
    const el = document.createElement("div");
    el.style.cssText = `position:fixed;left:${d.left - 20}px;top:${d.top - 10}px;width:${d.width + 40}px;height:${d.height + 20}px;z-index:1;background:var(${k === "worst-ink" ? "--fg-default" : "--diff-del-gutter"})`;
    document.querySelector(".review-form").parentElement.appendChild(el);
    document.querySelector(".review-form").style.zIndex = "5";
  }, backdrop);
  const labels = await p.evaluate(() => [...document.querySelectorAll(".review-form .rf-title, .review-form .rf-name")].map((e) => {
    const r = e.getBoundingClientRect(); const c = getComputedStyle(e).color.match(/[\d.]+/g).map(Number);
    return { text: e.textContent.trim(), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), color: c.slice(0, 3) };
  }));
  await p.addStyleTag({ content: ".review-form .rf-title, .review-form .rf-name, .review-form .rf-name * { color: transparent !important; } .review-form .octicon { visibility: hidden; }" });
  await p.waitForTimeout(150);
  const png = (await p.screenshot()).toString("base64");
  const res = await p.evaluate(async ({ png, labels }) => {
    const img = new Image(); img.src = "data:image/png;base64," + png; await img.decode();
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height;
    const g = c.getContext("2d"); g.drawImage(img, 0, 0);
    return labels.map((l) => { const d = g.getImageData(l.x, l.y, l.w, l.h).data; const px = []; for (let i = 0; i < d.length; i += 4) px.push([d[i], d[i + 1], d[i + 2]]); return { ...l, px }; });
  }, { png, labels });
  for (const r of res) {
    let worst = Infinity, at;
    for (const q of r.px) { const k = ratio(q, r.color); if (k < worst) { worst = k; at = q; } }
    out.push({ theme, media: media || "glass", backdrop, label: r.text, ratio: Math.round(worst * 100) / 100, text: r.color, behind: at });
  }
  await ctx.close();
}
await b.close();
writeFileSync(T + "/contrast.json", JSON.stringify(out, null, 1));
for (const o of out) console.log(`${o.theme}\t${o.media}\t${o.backdrop}\t${o.ratio}\t${o.label}`);
