// Night ground options: A today's (kit's cool step + the drawing's own glow), B warm fg 4% + glow, C warm fg 4% without glow.
import { writeFileSync } from "node:fs";
import { individual } from "../githost/apps/web/src/lib/critters/colony.ts";
const names: [string, boolean][] = [["ada", true], ["grace", true], ["orbit-agent", false], ["reviewer-7", false], ["linus", true], ["deploy-bot", false]];
const opts = {
  A: { ground: (p: boolean) => (p ? "rgb(255 214 160 / 0.09)" : "rgb(170 225 255 / 0.08)"), glow: true, label: "A — today: kit's night step + the drawing's glow" },
  B: { ground: () => "color-mix(in oklab, #ece8e1 4%, transparent)", glow: true, label: "B — warm ground (fg 4%), the drawing's glow kept" },
  C: { ground: () => "color-mix(in oklab, #ece8e1 4%, transparent)", glow: false, label: "C — warm ground (fg 4%), glow off (drawing changed)" },
};
let n = 0;
const mark = (name: string, p: boolean, size: number, o: (typeof opts)["A"]) => {
  let s = individual(name, p ? "person" : "agent", "night", size, { ground: "none", shape: p ? "round" : "slab", id: `m${n++}` });
  if (!o.glow) s = s.replace(/<rect width="100" height="100" fill="url\(#[^)]+\)"\/>/, "");
  return `<span style="display:inline-block;position:relative;width:${size}px;height:${size}px;border-radius:${p ? "50%" : size * 0.24 + "px"};background:${o.ground(p)};vertical-align:middle">${s.replace("<svg ", '<svg style="position:absolute;inset:0;width:100%;height:100%" ')}</span>`;
};
const row = (o: (typeof opts)["A"], bg: string, size: number) =>
  `<div style="background:${bg};padding:10px 14px;display:flex;gap:18px;align-items:center">${names.map(([nm, p]) => `<span style="display:inline-flex;gap:8px;align-items:center">${mark(nm, p, size, o)}<span>${nm}</span></span>`).join("")}</div>`;
const body = Object.values(opts).map((o) => `<h2>${o.label}</h2><p>on the card (#201d1a), 32px then 20px</p>${row(o, "#201d1a", 32)}${row(o, "#201d1a", 20)}<p>on the page (#151311), 32px</p>${row(o, "#151311", 32)}`).join("");
writeFileSync("nightground.html", `<!doctype html><meta charset=utf-8><body style="margin:0;padding:16px 24px;background:#151311;color:#ece8e1;font:14px system-ui"><style>h2{font-size:15px;margin:18px 0 4px}p{margin:4px 0;color:#c9c2b8;font-size:12px}</style>${body}</body>`);
