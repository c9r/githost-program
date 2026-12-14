// The identity boards, as HTML: node present.ts <githost>/apps/web <out-dir>
// Reads the assets assets.ts wrote into githost (lockups, favicon, app icons), so the boards show the files that ship.
//   lockup.html   the lockup large and at the header's 20px ascender, day and night, beside the shipped curl-G's,
//                 with and without the stem                                   (1600 × 1100, shoot at 2x)
//   tabs.html     the favicon in Chrome- and Safari-like tab strips, light and dark, and the app icons as a
//                 home screen shows them                                      (1600 × 1000, shoot at 2x)
import fs from "node:fs";
import path from "node:path";
import { lockup, wordOf } from "./lockup.ts";

const [web, out] = process.argv.slice(2);
if (web === undefined || out === undefined) throw new Error("usage: node present.ts <githost>/apps/web <out-dir>");
const DATE = "2026-12-13";
const read = (p: string) => fs.readFileSync(path.join(web, p), "utf8");
const b64 = (p: string) => "data:image/png;base64," + fs.readFileSync(path.join(web, p)).toString("base64");
const svgUrl = (s: string) => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
const page = (title: string, body: string) =>
  `<!doctype html><meta charset="utf-8"><title>${title}</title><style>body{margin:0;font:500 13px/1.35 system-ui,sans-serif;background:#dcdcdc}h1{font:600 15px system-ui;margin:0;padding:14px 18px;color:#222}.cap{margin-top:8px;font-size:12px;opacity:.7}.day{background:#fbfaf7;color:#3a3a3a}.night{background:#0d1117;color:#c9d1d9}</style><h1>${title}</h1>${body}`;
const sized = (svg: string, h: number) => svg.replace("<svg ", `<svg style="height:${h}px;width:auto;display:block" `);

// ——— 1. the lockup ———
const word = wordOf(read("src/assets/brand/lockup.svg"));
// the shipped curl-G lockup, for comparison: git show HEAD's (before assets.ts) is passed in as a file beside out
const before = {
  day: fs.readFileSync(path.join(out, "shipped-lockup.svg"), "utf8"),
  night: fs.readFileSync(path.join(out, "shipped-lockup-on-dark.svg"), "utf8"),
};
let lk = "";
for (const mode of ["day", "night"] as const) {
  lk += `<div class="${mode}" style="padding:28px 32px;display:grid;grid-template-columns:auto auto;gap:36px 80px;justify-content:start;align-items:end">`;
  lk += `<div>${sized(read(mode === "day" ? "src/assets/brand/lockup.svg" : "src/assets/brand/lockup-on-dark.svg"), (80 * 133) / 73.9)}<div class="cap">The G critter · ${mode} · ascender 80px</div></div>`;
  lk += `<div>${sized(lockup(word, mode, { ascenderPx: 80, stem: true }), (80 * 133) / 73.9)}<div class="cap">with its stem · ${mode} · ascender 80px</div></div>`;
  lk += `<div style="display:flex;gap:48px;align-items:end"><div>${sized(lockup(word, mode, { ascenderPx: 20 }), (20 * 133) / 73.9)}<div class="cap">header · 20px</div></div><div>${sized(lockup(word, mode, { ascenderPx: 15.4 }), 28)}<div class="cap">front page · 28px tall</div></div><div>${sized(lockup(word, mode, { ascenderPx: 20, stem: true }), (20 * 133) / 73.9)}<div class="cap">header, with stem</div></div></div>`;
  lk += `<div style="display:flex;gap:48px;align-items:end"><div>${sized(before[mode], (20 * 133) / 73.9)}<div class="cap">shipped curl-G · header · 20px</div></div></div>`;
  lk += `</div>`;
}
fs.writeFileSync(
  path.join(out, "lockup.html"),
  page(`githost's lockup with the G critter: large, and at the header's and front page's real sizes, day and night. The shipped curl-G below for comparison. ${DATE}`, lk),
);

// ——— 2. the tab and the app icon ———
const fav = read("public/favicon.svg");
const favDay = fav.replace("<style>", "<style>.n{display:none!important}.d{display:inline!important}");
const favNight = fav.replace("<style>", "<style>.d{display:none!important}.n{display:inline!important}");
const tab = (theme: "light" | "dark", engine: "Chrome" | "Safari", icon: string) => {
  const c =
    engine === "Chrome"
      ? theme === "light"
        ? { bar: "#dfe3e7", tab: "#ffffff", fg: "#1f1f1f", dim: "#5f6368", other: "transparent" }
        : { bar: "#1f1f1f", tab: "#3c3c3c", fg: "#e3e3e3", dim: "#9aa0a6", other: "transparent" }
      : theme === "light"
        ? { bar: "#e8e8e8", tab: "#f6f6f6", fg: "#262626", dim: "#6e6e6e", other: "#dcdcdc" }
        : { bar: "#262626", tab: "#3a3a3a", fg: "#e8e8e8", dim: "#9a9a9a", other: "#2f2f2f" };
  const t = (title: string, ic: string, on: boolean) =>
    `<div style="display:flex;align-items:center;gap:8px;height:34px;padding:0 12px;width:210px;border-radius:${engine === "Chrome" ? "8px 8px 0 0" : "7px"};background:${on ? c.tab : c.other};color:${on ? c.fg : c.dim};font:400 12px system-ui">${ic}<span style="white-space:nowrap;overflow:hidden">${title}</span></div>`;
  return `<div style="background:${c.bar};padding:8px 10px 0;display:flex;gap:4px;${engine === "Safari" ? "padding-bottom:8px" : ""}">${t("Needs you · githost", `<img src="${svgUrl(icon)}" width="16" height="16">`, true)}${t("orbit · githost", `<img src="${svgUrl(icon)}" width="16" height="16">`, false)}${t("Inbox", `<span style="width:16px;height:16px;border-radius:4px;background:${c.dim};opacity:.5"></span>`, false)}</div>`;
};
let tb = `<div style="display:grid;grid-template-columns:1fr 1fr;gap:0">`;
for (const theme of ["light", "dark"] as const)
  for (const engine of ["Chrome", "Safari"] as const)
    tb += `<div class="${theme === "light" ? "day" : "night"}" style="padding:20px 24px">${tab(theme, engine, theme === "light" ? favDay : favNight)}<div class="cap">favicon.svg · 16px · ${engine}-like tab strip, ${theme}</div></div>`;
tb += `</div>`;
// the app icon, as a home screen shows it: 180 tiles (iOS masks to its squircle) at 60pt, and large
const ios = (src: string, px: number) =>
  `<img src="${src}" width="${px}" height="${px}" style="border-radius:${px * 0.225}px;display:block;box-shadow:0 1px 2px rgba(0,0,0,.12)">`;
tb += `<div style="display:grid;grid-template-columns:1fr 1fr">`;
for (const [mode, cls, wall] of [
  ["day", "day", "linear-gradient(160deg,#cfe3ee,#f3e6d6)"],
  ["night", "night", "linear-gradient(160deg,#0b1d2c,#1b1420)"],
] as const) {
  const src = b64(`public/icon-${mode}-180.png`);
  tb += `<div class="${cls}" style="padding:24px"><div style="display:flex;gap:28px;align-items:end"><div>${ios(src, 180)}<div class="cap">icon-${mode}-180.png · 180</div></div><div style="background:${wall};padding:22px;border-radius:18px;display:grid;grid-template-columns:repeat(4,60px);gap:22px 18px">`;
  const others = ["#3a8ee6", "#f0b429", "#34c759", "#ff6b6b", "#8e8e93", "#5e5ce6", "#30b0c7"];
  for (let i = 0; i < 8; i++)
    tb += i === 5 ? `<div>${ios(src, 60)}<div style="font-size:10px;text-align:center;margin-top:4px;color:${mode === "day" ? "#222" : "#eee"}">githost</div></div>` : `<div><div style="width:60px;height:60px;border-radius:13.5px;background:${others[i % others.length]};opacity:.55"></div><div style="font-size:10px;text-align:center;margin-top:4px;opacity:.6">App</div></div>`;
  tb += `</div><div><img src="${b64("public/icon-maskable-512.png")}" width="120" height="120" style="border-radius:50%;display:block"><div class="cap">maskable, in a circle</div></div></div></div>`;
}
tb += `</div>`;
fs.writeFileSync(
  path.join(out, "tabs.html"),
  page(`githost's G critter in the browser tab (favicon.svg at 16px) and as the app icon (180, on a home screen at 60pt, and maskable), light and dark. ${DATE}`, tb),
);
