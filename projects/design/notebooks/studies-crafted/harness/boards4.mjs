// Study boards, round 4: the CD's "not yet" points 1–4 and 6.
import { writeFileSync } from "node:fs";
import { cell, page, PAL, fam, G } from "./lib.mjs";
Object.assign(PAL, {
  "patina-dark": { ...PAL["umber-dark"], canvas: "oklch(.17 .018 195)", raised: "oklch(.205 .02 195)", sunk: "oklch(.15 .016 195)", line: "oklch(.31 .025 195)", fg: "oklch(.94 .012 90)", muted: "oklch(.75 .02 170)", accent: "oklch(.76 .14 55)", agent: "oklch(.8 .09 180)", open: "oklch(.78 .12 135)", closed: "oklch(.72 .13 35)" },
  "paper-light2": { ...PAL["paper-light"], canvas: "oklch(.985 .004 85)", raised: "oklch(1 0 0)", sunk: "oklch(.962 .006 85)", line: "oklch(.885 .009 80)", accent: "oklch(.54 .17 40)", agent: "oklch(.46 .085 192)", solidAccent: "oklch(.56 .17 40)", open: "oklch(.5 .12 135)", closed: "oklch(.52 .15 35)" },
});
const DK = "patina-dark", LT = "paper-light2";
const base = { dispWeight: 600, dispVar: "'opsz' 72,'SOFT' 100,'WONK' 1", dispTrack: "-.02em" };
const dark = (v) => v.pal.includes("dark");

// ---- agent marks, typographic
function agentMark(v, letter = "b", size = 20) {
  const m = v.am ?? "square";
  const b = `display:inline-grid;place-items:center;flex:none;font-family:'Commit Mono';font-weight:600;`;
  if (m === "square") return `<span style="${b}width:${size}px;height:${size}px;border-radius:4px;background:var(--agent);color:var(--canvas);font-size:${size * .5}px">${letter}</span>`;
  // a type sort: taller than wide, the face on top, a nick (groove) across the shank
  if (m === "sort") return `<span style="${b}width:${size * .78}px;height:${size}px;border-radius:1.5px;background:linear-gradient(to bottom,transparent 76%,oklch(from var(--canvas) l c h/.55) 76% 82%,transparent 82%),var(--agent);color:var(--canvas);font-size:${size * .58}px;line-height:1;padding-bottom:${size * .22}px">${letter}</span>`;
  // the slug: the agent's short name set solid in mono on a bar, as a line of type is cast
  if (m === "slug") return `<span style="${b}height:${size}px;padding:0 ${size * .25}px;border-radius:2px;background:var(--agent);color:var(--canvas);font-size:${size * .5}px;letter-spacing:.02em">${v.code ?? letter}</span>`;
  // reversed face: the letter mirrored, as on a sort, read as "this is type"
  if (m === "mirror") return `<span style="${b}width:${size}px;height:${size}px;border-radius:2px;background:var(--agent);color:var(--canvas);font-size:${size * .58}px;transform:none"><span style="display:inline-block;transform:scaleX(-1)">${letter}</span></span>`;
  // printer's bracket: the initial set between hairline corner marks
  if (m === "corners") return `<span style="${b}width:${size}px;height:${size}px;color:var(--agent);font-size:${size * .62}px;background:linear-gradient(var(--agent),var(--agent)) 0 0/5px 1.5px,linear-gradient(var(--agent),var(--agent)) 0 0/1.5px 5px,linear-gradient(var(--agent),var(--agent)) 100% 100%/5px 1.5px,linear-gradient(var(--agent),var(--agent)) 100% 100%/1.5px 5px;background-repeat:no-repeat">${letter}</span>`;
  // a stamped square: solid ink with the letter knocked out large, cropped by the edge (a sort's face)
  if (m === "face") return `<span style="${b}width:${size}px;height:${size}px;border-radius:2px;background:var(--agent);color:var(--canvas);font-size:${size * .95}px;line-height:1;overflow:hidden;align-items:end;font-weight:500">${letter}</span>`;
}
function personMark(v, letter, hue, size = 20) {
  const pf = v.people ?? "own";
  const col = pf === "own" ? `oklch(.58 .12 ${hue})` : pf === "copper" ? `oklch(.6 .13 ${hue})` : `var(--fg)`;
  const fg = pf === "same" ? "var(--canvas)" : "white";
  return `<span style="display:inline-grid;place-items:center;flex:none;width:${size}px;height:${size}px;border-radius:50%;background:${col};color:${fg};font:italic 600 ${size * .62}px ${fam("fraunces")};font-variation-settings:'SOFT' 100">${letter}</span>`;
}
const personInk = (v, hue) => { const pf = v.people ?? "own"; if (pf === "same") return ""; return `color:oklch(from var(--fg) ${dark(v) ? ".82" : ".46"} .13 ${hue})`; };
const PEOPLE = { own: { rhea: 150, sam: 255, you: 40 }, copper: { rhea: 28, sam: 62, you: 45 }, same: { rhea: 0, sam: 0, you: 0 } };
const person = (v, name) => { const h = PEOPLE[v.people ?? "own"][name]; return `${personMark(v, name[0].toUpperCase(), h)}<span class=person style="${personInk(v, h)}">${name}</span>`; };
const agent = (v, name, code) => `${agentMark({ ...v, code }, name[0])}<span class=agent>${name}</span>`;

// ---- syntax palettes from the pigments
const SYN = {
  default: { kw: "oklch(from var(--closed) l c 15)", str: "oklch(from var(--agent) l c 200)", fn: "oklch(from var(--merged) l c 310)", ty: "oklch(from var(--accent) l c 60)", com: "var(--muted)" },
  pigment: (v) => dark(v) ? { kw: "oklch(.78 .09 330)", str: "oklch(.8 .09 95)", fn: "oklch(.82 .1 60)", ty: "oklch(.84 .05 75)", com: "oklch(.7 .02 170)", num: "oklch(.8 .08 25)" } : { kw: "oklch(.45 .12 330)", str: "oklch(.48 .1 95)", fn: "oklch(.5 .13 45)", ty: "oklch(.42 .05 60)", com: "oklch(.52 .015 80)", num: "oklch(.5 .13 25)" },
  ink: (v) => dark(v) ? { kw: "var(--fg)", kwW: 600, str: "oklch(.8 .09 95)", fn: "var(--fg)", ty: "oklch(.78 .03 170)", com: "oklch(.7 .02 170)" } : { kw: "var(--fg)", kwW: 600, str: "oklch(.48 .1 95)", fn: "var(--fg)", ty: "oklch(.45 .03 190)", com: "oklch(.52 .015 80)" },
};
function code(v) {
  const s0 = v.syn === "default" ? SYN.default : SYN[v.syn ?? "pigment"](v);
  const K = (w) => `<span style="color:${s0.kw};font-weight:${s0.kwW ?? 400}">${w}</span>`, S = (w) => `<span style="color:${s0.str}">${w}</span>`, F = (w) => `<span style="color:${s0.fn}">${w}</span>`, T = (w) => `<span style="color:${s0.ty}">${w}</span>`;
  const C = (w) => v.serifComments ? `<span style="color:${s0.com};font:italic 14px ${fam("fraunces")};font-variation-settings:'opsz' 14,'SOFT' 100">${w}</span>` : `<span style="color:${s0.com}">${w}</span>`;
  return [
    [" ", 1, 1, `${K("export")} ${K("interface")} ${T("Place")} { name: ${T("string")}; lat: ${T("number")}; lon: ${T("number")} }`],
    ["+", "", 2, C("// Fold accents away so “Zürich” and “zurich” meet.")],
    ["+", "", 3, `${K("const")} ${F("fold")} = (s: ${T("string")}) =&gt; s.${F("normalize")}(${S('"NFKD"')}).${F("replace")}(${S("/\\p{M}/gu")}, ${S('""')});`],
    [" ", 2, 4, ""],
    [" ", 3, 5, `${K("export")} ${K("async")} ${K("function")} ${F("forward")}(q: ${T("string")}, index: ${T("Map")}&lt;${T("string")}, ${T("Place")}&gt;) {`],
    ["-", 4, "", `  ${K("return")} index.${F("get")}(q.${F("trim")}().${F("toLowerCase")}()) ?? ${K("null")};`],
    ["+", "", 6, `  ${K("return")} index.${F("get")}(${F("fold")}(q.${F("trim")}().${F("toLowerCase")}())) ?? ${K("null")};`],
    [" ", 5, 7, "}"],
  ];
}
// diff styles: wash = line + gutter; gutterLed = faint line, strong gutter; signOnly = gutter + sign colored only
function diff(v) {
  const L = code(v), gw = 34, st = v.ds ?? "gutterLed";
  const tone = (sign, part) => {
    const h = sign === "+" ? 135 : 35;
    if (sign === " ") return "transparent";
    const d = dark(v);
    const line = { wash: d ? [.24, .05] : [.95, .045], gutterLed: d ? [.205, .025] : [.972, .022], signOnly: null }[st];
    const gut = { wash: d ? [.3, .075] : [.89, .075], gutterLed: d ? [.32, .085] : [.87, .09], signOnly: d ? [.3, .08] : [.88, .085] }[st];
    const x = part === "line" ? line : gut;
    return x ? `oklch(${x[0]} ${x[1]} ${h})` : "transparent";
  };
  const line = ([sign, a, b, c]) => `<div style="display:grid;grid-template-columns:${gw}px ${gw}px 16px 1fr;background:${tone(sign, "line")}"><span style="background:${tone(sign, "g")};text-align:right;padding-right:8px;color:var(--muted)">${a}</span><span style="background:${tone(sign, "g")};text-align:right;padding-right:8px;color:var(--muted)">${b}</span><span style="text-align:center;color:${sign === "+" ? "var(--open)" : sign === "-" ? "var(--closed)" : "var(--muted)"}">${sign === "-" ? "−" : sign === " " ? "" : "+"}</span><span style="white-space:pre;overflow:hidden;text-overflow:ellipsis">${c}</span></div>`;
  return `<div style="border:1px solid var(--line);border-radius:6px;overflow:hidden;background:var(--raised);font:13px/1.55 'Commit Mono'">
<div style="display:flex;gap:10px;padding:8px 12px;border-bottom:1px solid var(--line);font:13px ${fam("zalando")}"><span class=mono style="font-weight:600">src/geocode.ts</span><span style="color:var(--open)">+3</span><span style="color:var(--closed)">−1</span></div>
<div style="background:var(--sunk);color:var(--muted);padding:2px 12px">@@ -1,5 +1,7 @@</div>${L.map(line).join("")}</div>`;
}
// ---- the thread as a margin note
function thread(v) {
  const n = v.note ?? "card";
  const voice = `font-family:${fam("fraunces")};font-variation-settings:'opsz' 14,'SOFT' 50;font-size:15px`;
  const inner = `<div style="display:flex;gap:8px;align-items:center;margin-bottom:3px">${agent(v, "planner", "pl")}<span class=m style="font-size:12px">52 m</span></div><p>Should the index keys be folded the same way when it loads?</p>
<div style="display:flex;gap:8px;align-items:center;margin:10px 0 3px">${person(v, "rhea")}<span class=m style="font-size:12px">40 m</span></div><p style="${voice}">Yes, fold on load and on lookup, or the keys never meet.</p>
<div style="margin-top:8px;display:flex;gap:14px;font-size:13px" class=m><span>Reply <kbd>R</kbd></span><span>Resolve</span></div>`;
  const codeLine = (sign, a, b, txt) => `<div style="display:grid;grid-template-columns:34px 34px 16px 1fr;font:13px/1.55 'Commit Mono';background:${sign === "+" ? (dark(v) ? "oklch(.205 .025 135)" : "oklch(.972 .022 135)") : "transparent"}"><span style="text-align:right;padding-right:8px;color:var(--muted);background:${sign === "+" ? (dark(v) ? "oklch(.32 .085 135)" : "oklch(.87 .09 135)") : "transparent"}">${a}</span><span style="text-align:right;padding-right:8px;color:var(--muted);background:${sign === "+" ? (dark(v) ? "oklch(.32 .085 135)" : "oklch(.87 .09 135)") : "transparent"}">${b}</span><span style="text-align:center;color:var(--open)">${sign.trim()}</span><span>${txt}</span></div>`;
  const above = codeLine("+", "", 6, "  return index.get(fold(q.trim().toLowerCase())) ?? null;");
  const below = codeLine(" ", 5, 7, "}");
  const styles = {
    card: `margin:8px 12px 10px 84px;padding:12px 14px;background:var(--raised);border:1px solid var(--line);border-radius:6px;box-shadow:0 8px 20px -14px oklch(0 0 0/.5)`,
    rule: `margin:0 0 0 84px;padding:12px 16px 14px;border-left:1px solid var(--line);background:transparent`,
    sheet: `margin:6px 0 8px 84px;padding:12px 16px 14px;background:var(--sunk);border-top:2px solid var(--fg);`,
    offset: `margin:8px 24px 10px 98px;padding:12px 16px 14px;background:var(--canvas);border:1px solid var(--line);box-shadow:6px 6px 0 -1px var(--sunk),6px 6px 0 0 var(--line)`,
    hung: `margin:0 0 0 84px;padding:12px 16px 14px;background:var(--sunk);border-left:1px solid var(--line);position:relative`,
  }[n];
  const hook = n === "hung" ? `<span style="position:absolute;left:-50px;top:-1px;width:50px;height:1px;background:var(--line)"></span>` : "";
  return `<div style="border:1px solid var(--line);border-radius:6px;overflow:hidden;background:var(--raised)">${above}<div style="${styles};font:14px/1.5 ${fam("zalando")};position:relative">${hook}${inner}</div>${below}</div>`;
}
// ---- buttons
function buttons(v) {
  const k = v.key ?? "cap";
  const capB = (bg, fg, edge) => `background:${bg};color:${fg};border:1px solid ${edge};border-bottom-width:3px;border-radius:5px;`;
  const sets = {
    cap: [capB("oklch(.5 .12 135)", "white", "oklch(.38 .1 135)"), capB("var(--raised)", "var(--fg)", "var(--line)")],
    flat: ["background:oklch(.5 .12 135);color:white;border:0;border-radius:5px;", "background:transparent;color:var(--fg);border:1px solid var(--line);border-radius:5px;"],
    ink: [capB("var(--fg)", "var(--canvas)", "var(--fg)"), capB("var(--raised)", "var(--fg)", "var(--line)")],
    square: [capB("oklch(.5 .12 135)", "white", "oklch(.38 .1 135)").replace("5px", "2px"), capB("var(--raised)", "var(--fg)", "var(--line)").replace("5px", "2px")],
  }[k];
  const b = (css, label, key) => `<span style="${css}display:inline-flex;gap:10px;align-items:center;white-space:nowrap;padding:5px 10px 4px 12px;font:560 14px ${fam("zalando")}">${label}<kbd style="${css.includes("white") ? "color:white;border-color:oklch(1 0 0/.45);background:transparent" : ""}">${key}</kbd></span>`;
  return `<div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">${b(sets[0], "Merge", "M")}${b(sets[1], "Ask to rebase", "B")}${b(sets[1], "Reply", "R")}<span class=m style="font-size:13px">rest</span></div>
<div style="display:flex;gap:14px;align-items:center;margin-top:10px">${b(sets[0].replace("border-bottom-width:3px", "border-bottom-width:1px;transform:translateY(2px)"), "Merge", "M")}${b(sets[1].replace("border-bottom-width:3px", "border-bottom-width:1px;transform:translateY(2px)"), "Ask to rebase", "B")}<span class=m style="font-size:13px">pressed</span></div>`;
}
const timeline = (v) => `<div style="display:grid;gap:9px">
<div style="display:flex;gap:9px;align-items:center">${agent(v, "builder-7", "b7")}<span>opened this · read 3 files, ran 1 test</span></div>
<div style="display:flex;gap:9px;align-items:center">${person(v, "rhea")}<span>reviewed <span class=mono>27e5983</span> and asked for one change</span></div>
<div style="display:flex;gap:9px;align-items:center">${agent(v, "migration-planner", "mp")}<span>pushed <span class=mono>a1f3c9e</span></span></div>
<div style="display:flex;gap:9px;align-items:center">${person(v, "sam")}<span>approved · merged by ${person(v, "you")}</span></div></div>`;

const B = {};
const pair = (id, label, v, fn) => [cell(`d${id}`, { pal: DK, ...base, ...v }, `${label} · dark`, fn({ pal: DK, ...v })), cell(`l${id}`, { pal: LT, ...base, ...v }, `light`, fn({ pal: LT, ...v }))].join("");
B["15-diff-pigments"] = () => page([
  ["15.1 control: round-3 wash + default syntax", { ds: "wash", syn: "default" }],
  ["15.2 gutter-led (faint line, strong gutter) + pigment syntax", { ds: "gutterLed", syn: "pigment" }],
  ["15.3 gutter + sign only, no line tint + pigment syntax", { ds: "signOnly", syn: "pigment" }],
  ["15.4 gutter-led + ink syntax (bold keywords, ochre strings)", { ds: "gutterLed", syn: "ink" }],
  ["15.5 gutter-led + pigment + comments in Fraunces italic (people write in ink)", { ds: "gutterLed", syn: "pigment", serifComments: 1 }],
].map(([l, v], i) => pair(i, l, v, diff)).join(""));
B["16-agent-mark"] = () => page([
  ["16.1 control: the rounded square (CD: a default avatar)", { am: "square" }],
  ["16.2 a type sort: taller than wide, with the nick", { am: "sort" }],
  ["16.3 the slug: the agent's code cast solid in mono", { am: "slug" }],
  ["16.4 the face reversed, as on a sort", { am: "mirror" }],
  ["16.5 printer's corner marks around a mono initial", { am: "corners" }],
  ["16.6 the face: a big mono letter cropped by the block", { am: "face" }],
].map(([l, v], i) => pair(i, l, v, timeline)).join(""));
B["17-margin-note"] = () => page([
  ["17.1 control: raised shadowed card (CD: SaaS card)", { note: "card" }],
  ["17.2 a ruled margin: hairline on the code column, no box", { note: "rule" }],
  ["17.3 a sheet: sunk ground with a 2px ink head-rule", { note: "sheet" }],
  ["17.4 an offset sheet: square, hard offset shadow (paper weight)", { note: "offset" }],
  ["17.5 hung from the line: a hairline from the gutter into a sunk note", { note: "hung" }],
].map(([l, v], i) => pair(i, l, v, thread)).join(""));
B["18-buttons"] = () => page([
  ["18.1 keycaps 3px, moss Merge, one line, key shown", { key: "cap" }],
  ["18.2 flat (control)", { key: "flat" }],
  ["18.3 ink Merge keycap", { key: "ink" }],
  ["18.4 squarer keycaps, radius 2", { key: "square" }],
].map(([l, v], i) => pair(i, l, v, buttons)).join(""));
B["19-people"] = () => page([
  ["19.1 control: each person's own hue (green rhea, blue sam)", { people: "own", am: "sort" }],
  ["19.2 one copper family: hues 25–65 by name", { people: "copper", am: "sort" }],
  ["19.3 one ink for all people; the italic does the work", { people: "same", am: "sort" }],
].map(([l, v], i) => pair(i, l, v, timeline)).join(""));
const only = process.argv.slice(2);
for (const [k, f] of Object.entries(B)) if (!only.length || only.some((o) => k.startsWith(o))) { writeFileSync(new URL(`./board-${k}.html`, import.meta.url), f()); console.log(k); }
