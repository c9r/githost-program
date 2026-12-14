// Header mock: the mark beside the shipped wordmark (from githost's lockup.svg) at 24 and 28 CSS px, on the UI's grounds.
// Usage: node header.ts <lockup.svg> <out.html>
import fs from "node:fs";
import { brandSmall, type Mode } from "./colony.ts";
const [lockup, out] = process.argv.slice(2);
const src = fs.readFileSync(lockup!, "utf8");
// the wordmark: everything in the lockup after its nested mark <svg>
// the lockup with its mark swapped for the new one, set the same way: at the wordmark's ascender height
const lock = (mode: Mode, h: number) => {
  const open = src.match(/^<svg[^>]*>/)![0];
  const mark = brandSmall(mode, h).replace(/^<svg /, '<svg x="-2" y="-75.5" width="78" height="78" ');
  return open.replace("<svg ", `<svg height="${f((h * 133) / 75.1)}" `) + src.replace(/^<svg[^>]*>/, "").replace(/<svg[\s\S]*?<\/svg>/, "@MARK@").replace(/fill="#[0-9a-fA-F]+"/g, 'fill="currentColor"').replace("@MARK@", mark);
};
const f = (n: number) => n.toFixed(1);
const bar = (mode: Mode, bg: string, fg: string, h: number) =>
  `<div class="bar" style="background:${bg};color:${fg}">${lock(mode, h)}<em>mark ${h}px · ${mode}</em></div>`;
fs.writeFileSync(out!, `<!doctype html><meta charset="utf-8"><style>body{margin:0;font:13px system-ui,sans-serif}
h1{font-size:15px;margin:0;padding:10px 14px;background:#ddd}.bar{display:flex;align-items:center;gap:8px;padding:12px 16px;height:48px}
.bar em{margin-left:auto;font-style:normal;opacity:.6}svg{display:block}</style><h1>Header mock — brandSmall beside the shipped wordmark at 24 and 28px, rendered at 2x (retina) · 2026-12-13</h1>
${bar("day", "#ffffff", "#14232c", 24)}${bar("day", "#ffffff", "#14232c", 28)}${bar("day", "#f6f8f9", "#14232c", 24)}${bar("night", "#16181c", "#e8eef2", 24)}${bar("night", "#16181c", "#e8eef2", 28)}${bar("night", "#03050a", "#e8eef2", 24)}`);
console.log("wrote", out);
