// Study boards, round 1. node boards.mjs [n...] → board-NN.html (+ shoot with ../shot.mjs)
import { writeFileSync } from "node:fs";
import { cell, page, prHead, timeline, comment, diff, overviewRow, decision } from "./lib.mjs";
const D = "umber-dark", Lt = "umber-light";
const B = {};
// 01 · display face and its settings, on the PR head
B["01-display"] = () => {
  const vs = [
    ["Fraunces 560 · opsz 72 · SOFT 30 · WONK 0", { display: "fraunces" }],
    ["Fraunces 640 · SOFT 100 · WONK 1 (full wonk)", { display: "fraunces", dispWeight: 640, dispVar: "'opsz' 72,'SOFT' 100,'WONK' 1" }],
    ["Fraunces 400 · opsz 144 · SOFT 0 (high-contrast)", { display: "fraunces", dispWeight: 400, dispVar: "'opsz' 144,'SOFT' 0,'WONK' 0", dispTrack: "-.025em" }],
    ["Fraunces 720 · opsz 48 · SOFT 50, tight", { display: "fraunces", dispWeight: 720, dispVar: "'opsz' 48,'SOFT' 50,'WONK' 0", dispTrack: "-.03em" }],
    ["Newsreader 560 · opsz 60", { display: "newsreader", dispVar: "'opsz' 60" }],
    ["Literata 600 · opsz 60", { display: "literata", dispWeight: 600, dispVar: "'opsz' 60" }],
    ["Zalando Sans Expanded 640 (the 2025 fallback)", { display: "zalandoX", dispWeight: 640, dispVar: "normal", dispTrack: "-.02em" }],
    ["Fraunces 560 · SOFT 30, title 28px (GitHub's size)", { display: "fraunces", h1: 28 }],
  ];
  return page(vs.map(([l, v], i) => cell(`c${i}`, { pal: i % 2 ? Lt : D, ...v }, `01.${i + 1} ${l}`, prHead({ pal: D, ...v }))).join(""));
};
// 02 · UI face + mono at 13–14px: the diff and a row
B["02-ui-mono"] = () => {
  const vs = [["Zalando Sans + Commit Mono", { ui: "zalando", mono: "commit" }], ["Host Grotesk + Commit Mono", { ui: "host", mono: "commit" }], ["Geologica + Google Sans Code", { ui: "geologica", mono: "gcode" }], ["Funnel Sans + Martian Mono", { ui: "funnel", mono: "martian" }]];
  return page(vs.map(([l, v], i) => cell(`c${i}`, { pal: D, ...v }, `02.${i + 1} ${l} · diff 13px`, diff({ pal: D, ...v }) + `<div style="margin-top:12px">${overviewRow({ pal: D, ...v })}</div>`)).join(""));
};
// 03 · palette: neutrals and accent, dark and light
B["03-palette"] = () => {
  const vs = [["umber dark (copper + verdigris)", "umber-dark"], ["umber light / ivory", "umber-light"], ["oxblood dark (saffron accent)", "oxblood-dark"], ["linen light (deeper warmth)", "linen-light"], ["olive dark", "olive-dark"], ["paper light (near-neutral)", "paper-light"], ["ink dark (cool neutral, warm accent)", "ink-dark"]];
  return page(vs.map(([l, pal], i) => cell(`c${i}`, { pal }, `03.${i + 1} ${l}`, prHead({ pal }) + `<div style="margin-top:14px">${timeline({ pal })}</div>`)).join(""));
};
// 04 · agent and person marks
B["04-marks"] = () => {
  const vs = [["agent square / person round, italic initial", { agentMark: "square", personMark: "round" }], ["agent outline / person ring", { agentMark: "outline", personMark: "ring" }], ["agent notched corner / person round", { agentMark: "notch", personMark: "round" }], ["agent hex / person round", { agentMark: "hex", personMark: "round" }], ["agent stamp (double edge) / person round", { agentMark: "stamp", personMark: "round" }], ["person name roman, sans initial (control)", { agentMark: "square", personMark: "sans", personStyle: "font-style:normal;font-weight:560;font-variation-settings:'opsz' 14" }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: D, ...v }, `04.${i + 1} ${l} · dark`, timeline({ pal: D, ...v })), cell(`l${i}`, { pal: Lt, ...v }, `04.${i + 1} light`, timeline({ pal: Lt, ...v }))]).join(""));
};
// 05 · shape and depth on the decision
B["05-depth"] = () => {
  const vs = [["flat, hairline, keycaps off", { depth: "flat", keycap: false, grain: 0 }], ["raised stock + soft long shadow, keycaps", { depth: "stock", grain: 0 }], ["stock + grain .08", { depth: "stock", grain: 0.08 }], ["letterpress inset", { depth: "letterpress", grain: 0.05 }], ["lifted 2px solid edge, radius 2", { depth: "lifted", radius: 2, grain: 0 }], ["stock, radius 10 (softer)", { depth: "stock", radius: 10, grain: 0.06 }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: D, ...v }, `05.${i + 1} ${l} · dark`, decision({ pal: D, ...v })), cell(`l${i}`, { pal: Lt, ...v }, `05.${i + 1} light`, decision({ pal: Lt, ...v }))]).join(""));
};
// 06 · comment and state headline
B["06-state-comment"] = () => {
  const vs = [["state: glyph + word", { state: "glyph" }], ["state: tinted pill", { state: "pill" }], ["state: serif italic word", { state: "serif" }], ["state: rule", { state: "rule" }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: D, ...v }, `06.${i + 1} ${l}`, prHead({ pal: D, ...v }) + `<div style="margin-top:14px">${comment({ pal: D, ...v })}</div>`), cell(`l${i}`, { pal: Lt, ...v }, `06.${i + 1} light`, prHead({ pal: Lt, ...v }) + `<div style="margin-top:14px">${comment({ pal: Lt, ...v })}</div>`)]).join(""));
};
const only = process.argv.slice(2);
for (const [k, f] of Object.entries(B)) if (!only.length || only.some((o) => k.startsWith(o))) { writeFileSync(new URL(`./board-${k}.html`, import.meta.url), f()); console.log(k); }
