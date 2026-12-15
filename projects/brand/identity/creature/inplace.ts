// The readings in place: the header lockup (githost and GitHost), a browser tab at 16 (1x and 2x), and a mock of
// Google's OAuth consent screen with Google's G beside ours. Writes HTML; capture with shot.ts.
//   NM=<node_modules with opentype.js, @fontsource/host-grotesk, @fontsource/roboto> node inplace.ts <out-dir>
import fs from "node:fs";
import path from "node:path";
import { creature, READINGS, type Reading } from "./creature.ts";
import { NAMES, VERSION, DATE, LIST, ROUND } from "./sheet.ts";
import { wordmark } from "../../longroom/room/kit/wordmark.ts";
import { lockup as gLockup, wordOf } from "../g-critter/lockup.ts";
import { gCritter } from "../g-critter/g-critter.ts";
import type { Mode } from "../../longroom/room/kit/colony.ts";

const out = process.argv[2] ?? ".";
const NM = process.env.NM!;
const f = (n: number) => n.toFixed(2);
const INK = { day: "#1d1a17", night: "#ebe8e3" } as const;
type Mark = Reading | "today";
const short = (m: Mark) => (m === "today" ? "today · the G critter" : NAMES[m].split(" (")[0]!);

// ——— the lockup, for a creature ———
// A creature isn't a letter, so it isn't set like one (no overshoot to the ascender). It's set as the colony mark was:
// its ink a little taller than the word's ascender (1.3×), centered on the ascender's middle, so it hangs beside the
// word rather than standing on its line, with a gap of a third of the ascender.
const MARK_K = 1.3,
  GAP = 0.34;
async function word(name: string) {
  const w = await wordmark(name);
  // the path with its baseline at 0
  const d = w.d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_m: string, x: string, y: string) => `${x} ${+(+y - w.baseline).toFixed(2)}`);
  return { d, width: w.width, asc: w.ink };
}
const WORDS = { githost: await word("githost"), GitHost: await word("GitHost") };
function freeBox(svg: string) {
  const vb = /viewBox="([^"]+)"/.exec(svg)![1]!.split(" ").map(Number) as [number, number, number, number];
  return vb;
}
/** Returns the lockup SVG in word units with baseline 0, and its box. */
function lockupSvg(m: Mark, mode: Mode, name: "githost" | "GitHost") {
  const w = WORDS[name];
  const ASC = 73.9;
  if (m === "today") {
    const s = gLockup(wordOf(`<g transform="translate(0 0)"><path d="${w.d}"`), mode, { label: name });
    return s;
  }
  const g = creature(m, mode, 96, { free: true, id: `lk${m}${mode[0]}${name[0]}` });
  const vb = freeBox(g);
  const pad = 3 * 1.08; // the free box's pad, in its own units, isn't ink
  const H = MARK_K * ASC;
  const u = H / (vb[3] - 2 * pad);
  const gw = vb[2] * u,
    gh = vb[3] * u;
  const gy = -ASC / 2 - gh / 2;
  const gx = -pad * u;
  const inkRight = gx + gw - pad * u;
  const tx = inkRight + GAP * ASC;
  const left = Math.min(-2, gx),
    top = -101.5,
    right = tx + w.width + 2,
    bottom = 31.5;
  const inner = g.replace(/^<svg [^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb.join(" ")}" x="${f(gx)}" y="${f(gy)}" width="${f(gw)}" height="${f(gh)}" overflow="visible">`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(left)} ${top} ${f(right - left)} ${bottom - top}" role="img" aria-label="${name}">${inner}<g transform="translate(${f(tx)} 0)"><path d="${w.d}" fill="${INK[mode]}"/></g></svg>`;
}
/** Sized for an ascender in CSS px. */
function sized(svg: string, ascPx: number) {
  const vb = freeBox(svg);
  const k = ascPx / 73.9;
  return svg.replace(/^<svg /, `<svg width="${f(vb[2] * k)}" height="${f(vb[3] * k)}" style="display:block" `);
}

const fonts = `<style>@font-face{font-family:Roboto;src:url(file://${NM}/@fontsource/roboto/files/roboto-latin-400-normal.woff2)}@font-face{font-family:Roboto;font-weight:500;src:url(file://${NM}/@fontsource/roboto/files/roboto-latin-500-normal.woff2)}@font-face{font-family:RHT;src:url(file://${NM}/@fontsource/red-hat-text/files/red-hat-text-latin-400-normal.woff2)}@font-face{font-family:RHT;font-weight:600;src:url(file://${NM}/@fontsource/red-hat-text/files/red-hat-text-latin-600-normal.woff2)}</style>`;
const page = (title: string, body: string) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title>${fonts}<body style="margin:0;font:600 15px/1.3 system-ui,sans-serif;background:#dcdcdc"><div style="padding:14px 18px;color:#222">${title}</div>${body}</body>`;
const MARKS: Mark[] = ["today", ...LIST];

// ——— 1. the header lockup ———
{
  let b = "";
  for (const m of MARKS) {
    let cells = "";
    for (const mode of ["day", "night"] as const)
      for (const name of ["githost", "GitHost"] as const) {
        const bg = mode === "day" ? "#fff" : "#0b0f14";
        const nav = mode === "day" ? "#4a5560" : "#a9b3bc";
        cells += `<div style="background:${bg};padding:22px 26px;flex:1">
          <div style="height:96px;display:flex;align-items:center">${sized(lockupSvg(m, mode, name), 46)}</div>
          <div style="margin-top:18px;height:56px;border-bottom:1px solid ${mode === "day" ? "#e6e8eb" : "#1f2730"};display:flex;align-items:center;gap:28px;font:400 14px RHT;color:${nav}">${sized(lockupSvg(m, mode, name), 20)}<span style="margin-left:12px">Home</span><span>Projects</span><span>Docs</span></div>
          <div style="margin-top:8px;font:500 12px system-ui;color:${mode === "day" ? "#6a7680" : "#7f8b95"}">${mode} · ${name} · ascender 46px, then the header's 20px (1x)</div></div>`;
      }
    b += `<div style="padding:6px 18px 2px;font:600 14px system-ui;color:#333">${short(m)}</div><div style="display:flex;gap:2px">${cells}</div>`;
  }
  fs.writeFileSync(path.join(out, "lockup.html"), page(`${VERSION} · the header lockup, as githost and as GitHost, day and night, beside today's G critter · ${DATE}`, b));
}

// ——— 2. the browser tab at 16 ———
const GOOGLE_G = (s: number) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${s}" height="${s}" aria-label="Google's G"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>`;
/** The favicon: the free drawing, square, the creature centered in it. */
function favicon(m: Mark, mode: Mode, px: number) {
  const g = m === "today" ? gCritter(mode, px, { free: true, id: `fv${mode}${px}` }) : creature(m, mode, px, { free: true, id: `fv${m}${mode}${px}` });
  const vb = freeBox(g);
  const side = Math.max(vb[2], vb[3]);
  const cx = vb[0] + vb[2] / 2,
    cy = vb[1] + vb[3] / 2;
  return g
    .replace(/viewBox="[^"]+"/, `viewBox="${f(cx - side / 2)} ${f(cy - side / 2)} ${f(side)} ${f(side)}"`)
    .replace(/ width="[^"]+" height="[^"]+"/, ` width="${px}" height="${px}"`);
}
{
  const strip = (m: Mark, scheme: "light" | "dark") => {
    const mode: Mode = scheme === "light" ? "day" : "night";
    const L = scheme === "light";
    const bar = L ? "#dee1e6" : "#202124",
      act = L ? "#ffffff" : "#35363a",
      txt = L ? "#3c4043" : "#e8eaed";
    const tab = (icon: string, title: string, active: boolean) =>
      `<div style="width:220px;height:34px;margin-top:6px;border-radius:8px 8px 0 0;background:${active ? act : "transparent"};display:flex;align-items:center;gap:8px;padding:0 12px;box-sizing:border-box;font:400 12px Roboto;color:${txt};white-space:nowrap;overflow:hidden">${icon}<span>${title}</span></div>`;
    return `<div style="background:${bar};display:flex;padding:0 8px;gap:2px;height:40px">${tab(GOOGLE_G(16), "Google", false)}${tab(favicon(m, mode, 16), m === "today" ? "githost · Home" : "githost · Home", true)}${tab(favicon(m, mode, 16), "Sign in · githost", false)}</div>`;
  };
  let b = `<div style="display:grid;grid-template-columns:auto 1fr 1fr;gap:10px 16px;padding:14px 18px;align-items:center">`;
  for (const m of MARKS)
    b += `<div style="font:600 13px system-ui;color:#333;width:220px">${short(m)}</div>${strip(m, "light")}${strip(m, "dark")}`;
  b += `</div>`;
  // at 32 CSS px: where a browser shows a site's icon larger (a new tab's shortcut tiles, a bookmark grid)
  b += `<div style="padding:6px 18px;font:600 13px system-ui;color:#333">at 32 CSS px, as a new tab's shortcut tiles show it, beside Google's</div><div style="display:flex;gap:28px;padding:6px 18px 12px">`;
  for (const m of MARKS)
    b += `<div style="text-align:center"><div style="display:flex;gap:2px">${(["light", "dark"] as const).map((sc) => `<div style="background:${sc === "light" ? "#f1f3f4" : "#35363a"};padding:14px;border-radius:12px;display:flex;gap:12px">${GOOGLE_G(32)}${favicon(m, sc === "light" ? "day" : "night", 32)}</div>`).join("")}</div><div style="font:500 12px system-ui;color:#555;margin-top:4px">${short(m)}</div></div>`;
  b += `</div><div style="padding:6px 18px;font:500 12px system-ui;color:#555">light strips carry the day drawing, dark strips the night (favicon.svg follows prefers-color-scheme). Google's own tab beside ours.</div>`;
  fs.writeFileSync(path.join(out, "tabs.html"), page(`${VERSION} · the favicon in a tab strip at 16 CSS px${ROUND === 2 ? " and at 32" : ""}, light and dark, beside Google's · ${DATE}`, b));
}

// ——— 3. Google's OAuth consent screen, mocked ———
// The account chooser of "Sign in with Google" (2024 layout): Google's G and "Sign in with Google" across the top,
// the app's logo and name on the left, the accounts on the right. The logo is what a developer uploads.
function logo(m: Mark, kind: "tile" | "drawing", px: number) {
  if (kind === "tile") return m === "today" ? gCritter("night", px, { label: "githost" }) : creature(m, "night", px, { label: "githost", id: `gl${m}${px}` });
  const g = favicon(m, "day", px);
  return g;
}
{
  const card = (m: Mark, kind: "tile" | "drawing", name: string) => `
  <div style="width:880px;background:#fff;border:1px solid #dadce0;border-radius:28px;font-family:Roboto;color:#1f1f1f;overflow:hidden">
    <div style="display:flex;align-items:center;gap:12px;padding:18px 28px;border-bottom:1px solid #e8eaed;font:400 14px Roboto;color:#1f1f1f">${GOOGLE_G(20)}<span>Sign in with Google</span></div>
    <div style="display:flex;padding:32px 36px 40px;gap:40px">
      <div style="flex:1">
        <div style="width:48px;height:48px;display:flex;align-items:center;justify-content:center;${kind === "tile" ? "border-radius:12px;overflow:hidden" : "border:1px solid #e8eaed;border-radius:12px"}">${logo(m, kind, kind === "tile" ? 48 : 40)}</div>
        <div style="font:400 36px/1.2 Roboto;margin-top:18px">Choose an account</div>
        <div style="font:400 16px Roboto;margin-top:12px">to continue to <span style="color:#0b57d0;font-weight:500">${name}</span></div>
      </div>
      <div style="flex:1;padding-top:6px">
        ${["Ada Moreau|ada@example.com|#7b5", "Ines Park|ines@example.org|#c74"]
          .map((r) => {
            const [n, e, c] = r.split("|");
            return `<div style="display:flex;align-items:center;gap:14px;padding:12px 4px;border-bottom:1px solid #e8eaed"><div style="width:28px;height:28px;border-radius:50%;background:${c};color:#fff;font:500 14px/28px Roboto;text-align:center">${n![0]}</div><div><div style="font:500 14px Roboto">${n}</div><div style="font:400 12px Roboto;color:#444">${e}</div></div></div>`;
          })
          .join("")}
        <div style="display:flex;align-items:center;gap:14px;padding:14px 4px;font:500 14px Roboto;color:#1f1f1f"><div style="width:28px;text-align:center;font-size:18px">⊕</div>Use another account</div>
      </div>
    </div>
  </div>`;
  let b = "";
  for (const kind of ROUND === 2 ? (["tile"] as const) : (["tile", "drawing"] as const)) {
    b += `<div style="padding:8px 18px 0;font:600 14px system-ui;color:#333">${kind === "tile" ? "logo uploaded as the night app icon (opaque tile), shown at 48 CSS px" : "logo uploaded as the day drawing on transparent, shown at 40 in Google's frame"}</div><div style="display:flex;flex-wrap:wrap;gap:20px;padding:12px 18px 18px">`;
    for (const m of MARKS) b += `<div><div style="font:500 12px system-ui;color:#555;margin-bottom:6px">${short(m)}</div>${card(m, kind, m === "today" ? "githost" : "GitHost")}</div>`;
    b += `</div>`;
  }
  // and the two marks side by side, large, as they meet: the G and ours
  b += `<div style="padding:8px 18px 0;font:600 14px system-ui;color:#333">Google's G and ours, side by side at 48 and 120 (day drawing, transparent)</div><div style="display:flex;gap:40px;padding:16px 18px 28px;background:#fff;margin:10px 18px">`;
  for (const m of MARKS)
    b += `<div style="text-align:center"><div style="display:flex;gap:14px;align-items:center">${GOOGLE_G(48)}${favicon(m, "day", 48)}</div><div style="display:flex;gap:20px;align-items:center;margin-top:14px">${GOOGLE_G(120)}${favicon(m, "day", 120)}</div><div style="font:500 12px system-ui;color:#555;margin-top:8px">${short(m)}</div></div>`;
  b += `</div>`;
  fs.writeFileSync(path.join(out, "google.html"), page(`${VERSION} · a mock of Google's OAuth account chooser, with Google's G beside ours · ${DATE}`, b));
}
