// Study boards, round 3: combine the survivors on the diff, the Overview, and motion.
import { writeFileSync } from "node:fs";
import { cell, page, mark, G, PAL, fam } from "./lib.mjs";
Object.assign(PAL, {
  "patina-dark": { ...PAL["umber-dark"], canvas: "oklch(.17 .018 195)", raised: "oklch(.21 .022 195)", sunk: "oklch(.15 .016 195)", line: "oklch(.31 .025 195)", fg: "oklch(.94 .012 90)", muted: "oklch(.75 .02 170)", accent: "oklch(.76 .14 55)", agent: "oklch(.8 .09 180)", addBg: "oklch(.22 .04 150)", addGut: "oklch(.28 .07 150)", delBg: "oklch(.22 .04 25)", delGut: "oklch(.29 .07 25)" },
  "paper-light2": { ...PAL["paper-light"], canvas: "oklch(.985 .004 85)", raised: "oklch(1 0 0)", sunk: "oklch(.962 .006 85)", line: "oklch(.885 .009 80)", accent: "oklch(.54 .17 40)", agent: "oklch(.46 .085 192)", solidAccent: "oklch(.56 .17 40)" },
});
const DK = "patina-dark", LT = "paper-light2";
const base = { dispWeight: 600, dispVar: "'opsz' 72,'SOFT' 100,'WONK' 1", dispTrack: "-.02em" };
const ink = (v, hue) => `color:oklch(from var(--fg) ${v.pal.includes("dark") ? ".82" : ".44"} .13 ${hue})`;
const who = (v, name, hue) => `${mark("person", name[0].toUpperCase(), v, hue)}<span class=person style="${ink(v, hue)}">${name}</span>`;
const bot = (v, name) => `${mark("agent", name[0], v)}<span class=agent>${name}</span>`;
const SYN = { kw: "oklch(from var(--closed) l c 15)", str: "oklch(from var(--agent) l c 200)", fn: "oklch(from var(--merged) l c 310)", ty: "oklch(from var(--accent) l c 60)" };
const k = (w) => `<span style="color:${SYN.kw}">${w}</span>`, s = (w) => `<span style="color:${SYN.str}">${w}</span>`, f = (w) => `<span style="color:${SYN.fn}">${w}</span>`, t = (w) => `<span style="color:${SYN.ty}">${w}</span>`;
const LINES = [
  [" ", 1, 1, `${k("export")} ${k("interface")} ${t("Place")} { name: ${t("string")}; lat: ${t("number")}; lon: ${t("number")} }`],
  [" ", 2, 2, ""],
  ["+", "", 3, `${k("const")} ${f("fold")} = (s: ${t("string")}) =&gt; s.${f("normalize")}(${s('"NFKD"')}).${f("replace")}(${s("/\\p{M}/gu")}, ${s('""')});`],
  ["+", "", 4, ""],
  [" ", 3, 5, `${k("export")} ${k("async")} ${k("function")} ${f("forward")}(q: ${t("string")}, index: ${t("Map")}&lt;${t("string")}, ${t("Place")}&gt;): ${t("Promise")}&lt;${t("Place")} | ${k("null")}&gt; {`],
  ["-", 4, "", `  ${k("return")} index.${f("get")}(q.${f("trim")}().${f("toLowerCase")}()) ?? ${k("null")};`],
  ["+", "", 6, `  ${k("return")} index.${f("get")}(${f("fold")}(q.${f("trim")}().${f("toLowerCase")}())) ?? ${k("null")};`],
  [" ", 5, 7, "}"],
];
function diff(v) {
  const gw = 34, sty = v.dstyle ?? "wash";
  const line = ([sign, a, b, code]) => {
    const add = sign === "+", del = sign === "-";
    let bg = add ? "var(--addBg)" : del ? "var(--delBg)" : "transparent", gb = add ? "var(--addGut)" : del ? "var(--delGut)" : "transparent", edge = "";
    if (sty === "edge") { bg = add ? "oklch(from var(--addBg) l calc(c*.6) h)" : del ? "oklch(from var(--delBg) l calc(c*.6) h)" : "transparent"; gb = "transparent"; edge = add ? "box-shadow:inset 3px 0 0 var(--open)" : del ? "box-shadow:inset 3px 0 0 var(--closed)" : ""; }
    if (sty === "gutter") { bg = "transparent"; }
    const sc = add ? "var(--open)" : del ? "var(--closed)" : "var(--muted)";
    return `<div style="display:grid;grid-template-columns:${gw}px ${gw}px 16px 1fr;background:${bg};${edge}"><span style="background:${gb};text-align:right;padding-right:8px;color:var(--muted)">${a}</span><span style="background:${gb};text-align:right;padding-right:8px;color:var(--muted)">${b}</span><span style="color:${sc};text-align:center">${sign === " " ? "" : del ? "−" : "+"}</span><span style="white-space:pre;overflow:hidden;text-overflow:ellipsis">${code}</span></div>`;
  };
  const voice = v.voices ? `font-family:${fam("fraunces")};font-variation-settings:'opsz' 14,'SOFT' 50;font-size:15px` : "";
  const threadBox = v.thread === "card" ? `margin:8px 12px 10px ${gw * 2 + 16}px;padding:12px 14px;background:var(--raised);border:1px solid var(--line);border-radius:6px;box-shadow:0 8px 20px -14px oklch(0 0 0/.5)` : `padding:10px 14px 12px ${gw * 2 + 16}px;background:var(--canvas);border-block:1px solid var(--line)`;
  const thread = `<div style="${threadBox};font:14px/1.5 ${fam("zalando")}">
<div style="display:flex;gap:8px;align-items:center;margin-bottom:3px">${bot(v, "planner")}<span class=m style="font-size:12px">52 m ago</span></div>
<p>Should the index keys be folded the same way when it loads?</p>
<div style="display:flex;gap:8px;align-items:center;margin:10px 0 3px">${who(v, "rhea", 150)}<span class=m style="font-size:12px">40 m ago</span></div>
<p style="${voice}">Yes, fold on load and on lookup, or the keys never meet.</p>
<div style="margin-top:10px;display:flex;gap:8px"><span class=btn style="padding:4px 10px;font-size:13px">Reply <kbd>R</kbd></span><span class=btn style="padding:4px 10px;font-size:13px">Resolve</span></div></div>`;
  return `<div class=raised style="overflow:hidden;font:${v.cs ?? 13}px/${v.lh ?? 1.6} ${fam("commit")}">
<div style="display:flex;gap:10px;align-items:center;padding:9px 12px;border-bottom:1px solid var(--line);font:13px ${fam("zalando")}"><span class=mono style="font-weight:600;color:var(--fg)">src/geocode.ts</span><span style="color:var(--open)">+3</span><span style="color:var(--closed)">−1</span><span class=m style="margin-left:auto">Viewed <kbd>V</kbd></span></div>
<div style="background:var(--sunk);color:var(--muted);padding:3px 12px;${v.hunk === "serif" ? `font:italic 14px ${fam("fraunces")};font-variation-settings:'SOFT' 100` : ""}">${v.hunk === "serif" ? "lines 1–5, in <span class=mono style=\"font-style:normal\">forward()</span>" : "@@ -1,5 +1,7 @@"}</div>
${LINES.slice(0, 7).map(line).join("")}${thread}${line(LINES[7])}</div>`;
}
function overview(v) {
  const head = (txt, n) => `<h2 style="display:flex;gap:10px;align-items:baseline;margin:${v.gh === "big" ? "22px 0 8px" : "16px 0 6px"}"><span class=disp style="font-size:${v.gh === "big" ? 26 : 17}px;font-style:${v.gi ? "italic" : "normal"};font-variation-settings:'opsz' 36,'SOFT' 100,'WONK' ${v.gi ? 1 : 0}">${txt}</span><span class=mono style="color:var(--muted);font-size:12px">${n}</span></h2>`;
  const r = (title, base, agent, detail, when, act) => `<div style="display:grid;grid-template-columns:1.7fr 170px 1.4fr 60px 110px;gap:14px;align-items:center;padding:${v.dense ? 7 : 11}px 0;border-top:1px solid var(--line)">
<div><div style="font-weight:560">${title}</div><div class=m style="font-size:12.5px">atlas into <span class=ref>${base}</span></div></div>
<div style="display:flex;gap:6px;align-items:center;min-width:0">${bot(v, agent)}</div><div style="font-size:13px">${detail}</div><span class=m style="font-size:12.5px">${when}</span><div style="text-align:right">${act}</div></div>`;
  return `${head("Ready to merge", "1")}${r("Route every legacy billing region lookup through the atlas forward geocoder", "main", "migration-planner", `<span class=m>3 files</span> <span style="color:var(--open)">+6</span> <span style="color:var(--closed)">−0</span> <span class=m>· approved by</span> <span class=person style="${ink(v, 30)}">you</span>`, "3 h", `<span class="btn merge" style="padding:6px 14px">Merge</span>`)}
${head("In motion", "4")}${r("Match queries without diacritics", "main", "builder-7", `<span class=m>New comments since the last push;</span> <span class=agent>builder-7</span> <span class=m>is on it</span>`, "2 h", "")}${r("Raise the tile cache for the release", "release", "builder-7", `<span style="display:inline-flex;gap:6px;align-items:center">${G.fail()} Required check failing: <span class=mono>gate</span></span>`, "2 h", "")}${r("Rewrite README intro", "main", "planner", `<span class=m>Has conflicts in</span> <span class=mono>README.md</span>`, "2 d", `<span class=btn style="padding:6px 12px">Ask to rebase</span>`)}`;
}
function motion(v) {
  const frames = [["0 ms · rest", 0], ["80 ms · pressed (sinks 2px)", 1], ["160 ms · ink takes (ring draws)", 2], ["320 ms · set (copper fill, word changes)", 3]];
  const tile = (st) => {
    const pressed = st === 1, ring = st >= 2, set = st === 3;
    const ringSvg = `<svg width=18 height=18 viewBox="0 0 18 18"><circle cx=9 cy=9 r=7.5 fill="${set ? "var(--accent)" : "none"}" stroke="var(--accent)" stroke-width=1.5 stroke-dasharray="47.1" stroke-dashoffset="${st === 0 || st === 1 ? 47.1 : st === 2 ? 20 : 0}" transform="rotate(-90 9 9)"/>${set ? `<path d="M5.5 9.3l2.3 2.3 4.6-4.9" fill=none stroke="var(--canvas)" stroke-width=1.7 stroke-linecap=round stroke-linejoin=round />` : ""}</svg>`;
    return `<div class=btn style="display:grid;grid-template-columns:18px 1fr auto;gap:10px;align-items:center;padding:12px 14px;width:100%;${pressed ? "border-bottom-width:1px;transform:translateY(2px);background:var(--sunk)" : "border-bottom-width:3px"};${set ? "background:oklch(from var(--accent) l c h/.12);border-color:oklch(from var(--accent) l c h/.6)" : ""}">${ringSvg}<span style="${set ? `font-family:${fam("fraunces")};font-style:italic;font-variation-settings:'SOFT' 100,'WONK' 1;font-size:16px;color:var(--accent)` : ""}">${set ? "Approved" : "Approve"}</span><kbd>A</kbd></div>`;
  };
  return `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px">${frames.map(([l, st]) => `<div><div class=lbl style="margin:0 0 6px">${l}</div>${tile(st)}</div>`).join("")}</div>`;
}
const B = {};
B["12-diff"] = () => {
  const vs = [["wash + gutter tint, flat thread, 13/1.6", {}], ["edge bars (3px inset), lighter wash", { dstyle: "edge" }], ["gutter only, no line wash", { dstyle: "gutter" }], ["thread as a raised card in the margin + two voices", { thread: "card", voices: 1 }], ["two voices, flat thread, serif hunk label", { voices: 1, hunk: "serif" }], ["denser 13/1.45", { lh: 1.45, voices: 1 }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: DK, ...base, ...v }, `12.${i + 1} ${l} · patina dark`, diff({ pal: DK, ...v })), cell(`l${i}`, { pal: LT, ...base, ...v }, `12.${i + 1} paper light`, diff({ pal: LT, ...v }))]).join(""), 2);
};
B["13-overview"] = () => {
  const vs = [["group heads 17 roman", {}], ["group heads 26 italic WONK", { gh: "big", gi: 1 }], ["heads 17 italic, dense rows", { gi: 1, dense: 1 }]];
  return page(vs.flatMap(([l, v], i) => [cell(`d${i}`, { pal: DK, ...base, ...v }, `13.${i + 1} ${l} · dark`, overview({ pal: DK, ...v })), cell(`l${i}`, { pal: LT, ...base, ...v }, `13.${i + 1} light`, overview({ pal: LT, ...v }))]).join(""), 1);
};
B["14-motion"] = () => page([cell("d0", { pal: DK, ...base }, "14.1 Approve: press, then the ink sets · dark", motion({ pal: DK })), cell("l0", { pal: LT, ...base }, "14.1 light", motion({ pal: LT }))].join(""), 1);
const only = process.argv.slice(2);
for (const [kk, fn] of Object.entries(B)) if (!only.length || only.some((o) => kk.startsWith(o))) { writeFileSync(new URL(`./board-${kk}.html`, import.meta.url), fn()); console.log(kk); }
