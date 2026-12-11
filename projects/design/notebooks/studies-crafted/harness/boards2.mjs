// Study boards, round 2: push the point of view ("people sign, agents stamp").
import { writeFileSync } from "node:fs";
import { cell, page, prHead, timeline, comment, diff, overviewRow, decision, mark, G, PAL, fam } from "./lib.mjs";
Object.assign(PAL, {
  "patina-dark": { ...PAL["umber-dark"], canvas: "oklch(.17 .018 195)", raised: "oklch(.21 .022 195)", sunk: "oklch(.15 .016 195)", line: "oklch(.31 .025 195)", fg: "oklch(.94 .012 90)", muted: "oklch(.74 .02 170)", accent: "oklch(.76 .14 55)", agent: "oklch(.8 .09 180)" },
  "aubergine-dark": { ...PAL["umber-dark"], canvas: "oklch(.17 .025 330)", raised: "oklch(.21 .03 330)", sunk: "oklch(.15 .02 330)", line: "oklch(.32 .035 330)", fg: "oklch(.94 .012 60)", muted: "oklch(.75 .025 330)" },
  "ink-dark2": { ...PAL["ink-dark"], canvas: "oklch(.155 .004 260)", raised: "oklch(.195 .006 260)", line: "oklch(.30 .008 260)" },
  "bone-light": { ...PAL["paper-light"], canvas: "oklch(.955 .006 95)", raised: "oklch(.99 .003 95)", sunk: "oklch(.93 .008 95)", line: "oklch(.84 .01 90)" },
  "vivid-light": { ...PAL["paper-light"], accent: "oklch(.55 .19 38)", agent: "oklch(.47 .1 190)", solidAccent: "oklch(.57 .19 38)" },
  "vivid-dark": { ...PAL["ink-dark"], accent: "oklch(.72 .17 45)", agent: "oklch(.78 .11 182)", solidAccent: "oklch(.62 .18 40)" },
});
const D = "umber-dark", Lt = "umber-light";
const HUES = { rhea: 150, you: 30, sam: 260 };
const sig = (name, v, hue) => {
  const s = v.sig ?? "plain";
  const ink = v.sigInk ? `color:oklch(from var(--fg) ${v.pal.includes("dark") ? ".82" : ".42"} .13 ${hue})` : "";
  if (s === "plain") return `<span class=person style="${ink}">${name}</span>`;
  if (s === "swash") return `<span class=person style="${ink};background:linear-gradient(currentColor,currentColor) 0 100%/100% 1px no-repeat;padding-bottom:1px">${name}</span>`;
  if (s === "big") return `<span class=person style="${ink};font-size:1.22em;font-variation-settings:'opsz' 24,'SOFT' 100,'WONK' 1;font-weight:600">${name}</span>`;
};
const row = (m, body, when) => `<li style="display:grid;grid-template-columns:22px 1fr auto;gap:10px;align-items:center;padding:6px 0">${m}<div>${body}</div><span class=m style="font-size:12px">${when}</span></li>`;
const tl = (v) => `<ol style="list-style:none;margin:0;padding:0">
${row(mark("agent", "b", v), `<span class=agent>builder-7</span> opened this · read 3 files, ran 1 test`, "2 h")}
${row(v.noPersonMark ? "" : mark("person", "R", v, HUES.rhea), `${sig("rhea", v, HUES.rhea)} reviewed <span class=mono>27e5983</span> and asked for one change`, "2 h")}
${row(`<span style="display:grid;place-items:center">${G.push()}</span>`, `<span class=agent>builder-7</span> pushed <span class=mono>a1f3c9e</span> · applied the suggestion`, "1 h")}
${row(v.noPersonMark ? "" : mark("person", "S", v, HUES.sam), `${sig("sam", v, HUES.sam)} approved`, "40 m")}
</ol>`;
// Prose by who wrote it: a person's words in Fraunces text, an agent's in the sans.
const voices = (v) => {
  const personP = v.prose === "split" ? `font-family:${fam("fraunces")};font-variation-settings:'opsz' 14,'SOFT' 50;font-size:15px;line-height:1.5` : "";
  const hand = (who, hue) => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">${mark("person", who[0].toUpperCase(), v, hue)}${sig(who, v, hue)}<span class=m style="font-size:12px">40 m ago</span></div>`;
  const bot = (who) => `<div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">${mark("agent", who[0], v)}<span class=agent>${who}</span><span class=m style="font-size:12px">52 m ago</span></div>`;
  const ruleP = v.threadRule ? `border-left:2px solid oklch(.62 .13 ${HUES.rhea});padding-left:12px` : "";
  const ruleA = v.threadRule ? `border-left:2px solid var(--agent);padding-left:12px` : "";
  return `<div style="display:grid;gap:14px"><div style="${ruleA}">${bot("planner")}<p style="line-height:1.5">Should the index keys be folded the same way when it loads? Today <span class=mono>load()</span> keeps the raw names, so <span class=mono>"Zürich"</span> never meets <span class=mono>"zurich"</span>.</p></div>
<div style="${ruleP}">${hand("rhea", HUES.rhea)}<p style="${personP}">Yes, fold on load and on lookup, or the keys never meet. Do it in one place: <span class=mono>stripMarks</span> should own it.</p></div></div>`;
};
const head2 = (v) => {
  const big = v.h1 ?? 44;
  return `<div style="display:grid;grid-template-columns:${v.margin ? "120px 1fr" : "1fr"};gap:20px">${v.margin ? `<div class=m style="font-size:12px;line-height:1.6;padding-top:8px"><div class=mono>acceptance/atlas</div><div>Pull request</div><div class=mono style="color:var(--fg);font-size:22px;margin-top:4px">#11</div></div>` : ""}
<div>${v.margin ? "" : `<div class=m style="font-size:13px;margin-bottom:8px"><span class=mono>acceptance/atlas</span> · Pull request #11</div>`}
<h1 class=disp style="font-size:${big}px;line-height:1.02;margin:0 0 14px;max-width:${v.measure ?? 18}em">Match queries without diacritics</h1>
<div style="display:flex;gap:12px;align-items:baseline;flex-wrap:wrap">
<span class=disp style="font-size:22px;font-style:italic;color:var(--open);font-variation-settings:'opsz' 24,'SOFT' 100,'WONK' 1;font-weight:600">Open</span>
<span style="font-size:15px">1 approval required to merge</span></div>
<div class=m style="display:flex;gap:6px;align-items:center;margin-top:10px">${mark("agent", "b", v)}<span class=agent>builder-7</span> wants to merge 1 commit into <span class=ref>main</span> from <span class=ref>fix/diacritics</span></div></div></div>`;
};
const decision2 = (v) => {
  const k = v.key ?? "cap";
  const keyCss = { cap: "border-bottom-width:3px;box-shadow:inset 0 1px 0 oklch(1 0 0/.08)", slab: "border:0;background:var(--sunk);box-shadow:inset 0 0 0 1px var(--line)", tab: "border-width:1px 1px 1px 3px;border-left-color:var(--accent)" }[k];
  const tile = (t, d, kk) => `<button class=btn style="display:grid;grid-template-columns:1fr auto;text-align:left;padding:12px 14px;gap:3px 10px;align-items:start;width:100%;${keyCss}"><span style="font-size:15px">${t}</span><kbd>${kk}</kbd><span class=m style="font-weight:400;font-size:12.5px;grid-column:1/-1">${d}</span></button>`;
  const panel = { edge: "border-top:3px solid var(--accent)", tint: "background:oklch(from var(--accent) l c h/.08);border-color:oklch(from var(--accent) l c h/.35)", plain: "" }[v.panel ?? "plain"];
  return `<div class="raised grain" style="padding:18px;${panel}">
<h3 class=disp style="font-size:22px;margin:0 0 2px;font-style:${v.callItalic ? "italic" : "normal"};font-variation-settings:'opsz' 36,'SOFT' 100,'WONK' ${v.callItalic ? 1 : 0}">Your call on <span style="font:500 16px 'Commit Mono';font-style:normal">27e5983</span></h3>
<p class=m style="margin:0 0 14px;font-size:13px">Each choice is recorded in the conversation. A hand-off can be taken back while it's open.</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px">${tile("Approve", "Approve this head for merging.", "A")}${tile("Send feedback", "Send builder-7 a change or a question.", "F")}${tile(`Let <span class=agent style="font-weight:500">builder-7</span> decide`, "Hand this decision to builder-7.", "D")}</div></div>`;
};
const B = {};
B["07-signature"] = () => {
  const vs = [["name plain italic + round mark", {}], ["name in the person's own ink, round mark", { sigInk: 1 }], ["name is the mark: no avatar, own ink", { sigInk: 1, noPersonMark: 1 }], ["name with a hairline underscore (signed line)", { sig: "swash" }], ["bigger signature, WONK on", { sig: "big", sigInk: 1 }], ["ring mark + ink name", { personMark: "ring", sigInk: 1 }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: D, ...v }, `07.${i + 1} ${l}`, tl({ pal: D, ...v })), cell(`l${i}`, { pal: Lt, ...v }, `07.${i + 1} light`, tl({ pal: Lt, ...v }))]).join(""));
};
B["08-voices"] = () => {
  const vs = [["one voice: all prose in the sans", { prose: "one" }], ["two voices: a person's words in Fraunces text, an agent's in the sans", { prose: "split" }], ["two voices + a thread rule in who's color", { prose: "split", threadRule: 1 }], ["two voices, light", { prose: "split", pal: Lt }]];
  return page(vs.map(([l, v], i) => cell(`c${i}`, { pal: D, ...v }, `08.${i + 1} ${l}`, voices({ pal: D, ...v }))).join(""));
};
B["09-masthead"] = () => {
  const vs = [["masthead 44px, state as serif italic word", { h1: 44 }], ["masthead 56px, narrow measure", { h1: 56, measure: 12 }], ["ledger margin: number and repo in a left column", { h1: 40, margin: 1 }], ["masthead 44, light", { h1: 44, pal: Lt }]];
  return page(vs.map(([l, v], i) => cell(`c${i}`, { pal: D, dispWeight: 600, dispVar: "'opsz' 72,'SOFT' 100,'WONK' 1", dispTrack: "-.025em", ...v }, `09.${i + 1} ${l}`, head2({ pal: D, ...v }))).join(""));
};
B["10-pigments"] = () => {
  const vs = [["patina dark (verdigris-black ground)", "patina-dark"], ["aubergine dark", "aubergine-dark"], ["ink dark, neutral cool black", "ink-dark2"], ["vivid dark: hotter copper, brighter verdigris", "vivid-dark"], ["bone light (gray, not beige)", "bone-light"], ["vivid light on white paper", "vivid-light"], ["umber light (round-1 control: beige risk)", "umber-light"], ["paper light, near-neutral", "paper-light"]];
  return page(vs.map(([l, pal], i) => cell(`c${i}`, { pal, dispWeight: 600, dispVar: "'opsz' 72,'SOFT' 100,'WONK' 1", dispTrack: "-.02em" }, `10.${i + 1} ${l}`, head2({ pal, h1: 36 }) + `<div style="margin-top:14px">${tl({ pal, sigInk: 1 })}</div>`)).join(""));
};
B["11-decision"] = () => {
  const vs = [["keycaps 3px, plain panel", { key: "cap" }], ["sunk slabs", { key: "slab" }], ["copper top edge on the panel, keycaps", { key: "cap", panel: "edge" }], ["copper-tinted panel", { key: "cap", panel: "tint" }], ["italic 'Your call', WONK", { key: "cap", callItalic: 1 }], ["left tab in copper (rejected rule check: bar on straight edge)", { key: "tab" }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: "ink-dark2", grain: 0.07, ...v }, `11.${i + 1} ${l}`, decision2({ pal: "ink-dark2", ...v })), cell(`l${i}`, { pal: "bone-light", grain: 0.05, ...v }, `11.${i + 1} light`, decision2({ pal: "bone-light", ...v }))]).join(""));
};
const only = process.argv.slice(2);
for (const [k, f] of Object.entries(B)) if (!only.length || only.some((o) => k.startsWith(o))) { writeFileSync(new URL(`./board-${k}.html`, import.meta.url), f()); console.log(k); }
