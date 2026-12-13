// Night glow on vs off on the ink-wash ground (fg-default 4% over the surface), plus the kit's own night render on its deep.
import { writeFileSync } from "node:fs";
import { individual } from "../githost/apps/web/src/lib/critters/colony.ts";
const names: [string, boolean][] = [["ada", true], ["grace", true], ["linus", true], ["orbit-agent", false], ["reviewer-7", false], ["deploy-bot", false]];
let n = 0;
const wash = "color-mix(in oklab, #ece8e1 4%, transparent)";
const mark = (name: string, p: boolean, size: number, glow: boolean | "kit") => {
  const s = glow === "kit"
    ? individual(name, p ? "person" : "agent", "night", size, { shape: p ? "round" : "slab", id: `k${n++}` })
    : individual(name, p ? "person" : "agent", "night", size, { ground: "none", shape: p ? "round" : "slab", glow, id: `m${n++}` });
  return `<span style="display:inline-block;position:relative;width:${size}px;height:${size}px;border-radius:${p ? "50%" : size * 0.24 + "px"};background:${glow === "kit" ? "none" : wash};vertical-align:middle">${s.replace("<svg ", '<svg style="position:absolute;inset:0;width:100%;height:100%" ')}</span>`;
};
const row = (bg: string, size: number, glow: boolean | "kit") =>
  `<div style="background:${bg};padding:8px 12px;display:flex;gap:16px;align-items:center">${names.map(([nm, p]) => `<span style="display:inline-flex;gap:8px;align-items:center">${mark(nm, p, size, glow)}<span>${nm}</span></span>`).join("")}</div>`;
const surfaces: [string, string][] = [["card (#201d1a)", "#201d1a"], ["page (#151311)", "#151311"], ["PR rail (#221e1b)", "#221e1b"]];
const col = (glow: boolean) => `<div><h2>glow ${glow ? "on (as drawn)" : "off"}</h2>${surfaces.map(([l, bg]) => `<p>${l}</p>${row(bg, 32, glow)}${row(bg, 20, glow)}`).join("")}</div>`;
writeFileSync("glowcmp.html", `<!doctype html><meta charset=utf-8><body style="margin:0;padding:12px 20px;background:#151311;color:#ece8e1;font:14px system-ui"><style>h2{font-size:15px;margin:10px 0 4px}p{margin:8px 0 3px;color:#c9c2b8;font-size:12px}</style><div style="display:grid;grid-template-columns:1fr 1fr;gap:28px">${col(true)}${col(false)}</div><h2>the kit's own night render, on its deep</h2>${row("#03050a", 32, "kit")}${row("#03050a", 20, "kit")}</body>`);
