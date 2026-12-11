// Study harness: githost's real content as small components, rendered from a variant config.
import { existsSync, readFileSync } from "node:fs";
const nm = new URL("../fonts/node_modules/", import.meta.url).pathname;
export const FONTS = {
  fraunces: ["@fontsource-variable/fraunces/full.css", "@fontsource-variable/fraunces/full-italic.css"],
  newsreader: ["@fontsource-variable/newsreader/opsz.css", "@fontsource-variable/newsreader/opsz-italic.css"],
  literata: ["@fontsource-variable/literata/opsz.css", "@fontsource-variable/literata/opsz-italic.css"],
  zalando: ["@fontsource-variable/zalando-sans/standard.css", "@fontsource-variable/zalando-sans/standard-italic.css"],
  zalandoX: ["@fontsource-variable/zalando-sans-expanded/index.css"],
  host: ["@fontsource-variable/host-grotesk/index.css"],
  geologica: ["@fontsource-variable/geologica/full.css"],
  funnel: ["@fontsource-variable/funnel-sans/index.css"],
  commit: ["@fontsource/commit-mono/400.css", "@fontsource/commit-mono/500.css", "@fontsource/commit-mono/600.css"],
  gcode: ["@fontsource-variable/google-sans-code/index.css"],
  martian: ["@fontsource-variable/martian-mono/index.css"],
};
const FAM = { fraunces: "Fraunces Variable", newsreader: "Newsreader Variable", literata: "Literata Variable", zalando: "Zalando Sans Variable", zalandoX: "Zalando Sans Expanded Variable", host: "Host Grotesk Variable", geologica: "Geologica Variable", funnel: "Funnel Sans Variable", commit: "Commit Mono", gcode: "Google Sans Code Variable", martian: "Martian Mono Variable" };
export const fam = (k) => `'${FAM[k]}'`;
export function fontLinks() {
  return Object.values(FONTS).flat().map((c) => { const p = nm + c; if (!existsSync(p)) throw new Error(p); return `<link rel=stylesheet href="file://${p}">`; }).join("");
}

// Palettes: [canvas, raised, sunk, line, fg, muted, accent(person/act), agent, open, merged, closed, pending, addBg, addGut, delBg, delGut, onAccent]
export const PAL = {
  "umber-dark": { canvas: "oklch(.175 .012 55)", raised: "oklch(.215 .014 55)", sunk: "oklch(.155 .01 55)", line: "oklch(.32 .018 55)", fg: "oklch(.93 .018 75)", muted: "oklch(.74 .02 70)", accent: "oklch(.75 .13 55)", agent: "oklch(.75 .085 185)", open: "oklch(.76 .13 140)", merged: "oklch(.74 .12 330)", closed: "oklch(.7 .15 30)", pending: "oklch(.8 .12 85)", addBg: "oklch(.22 .035 145)", addGut: "oklch(.28 .06 145)", delBg: "oklch(.22 .035 25)", delGut: "oklch(.28 .06 25)", solidAccent: "oklch(.6 .14 50)" },
  "umber-light": { canvas: "oklch(.972 .009 80)", raised: "oklch(.993 .004 80)", sunk: "oklch(.945 .012 75)", line: "oklch(.86 .016 70)", fg: "oklch(.24 .022 50)", muted: "oklch(.47 .022 55)", accent: "oklch(.52 .14 45)", agent: "oklch(.46 .08 192)", open: "oklch(.49 .13 145)", merged: "oklch(.47 .14 330)", closed: "oklch(.51 .17 30)", pending: "oklch(.53 .12 75)", addBg: "oklch(.955 .03 145)", addGut: "oklch(.9 .06 145)", delBg: "oklch(.955 .025 25)", delGut: "oklch(.9 .05 25)", solidAccent: "oklch(.55 .15 45)" },
  "oxblood-dark": { canvas: "oklch(.17 .02 20)", raised: "oklch(.21 .024 20)", sunk: "oklch(.15 .018 20)", line: "oklch(.32 .03 20)", fg: "oklch(.93 .015 60)", muted: "oklch(.74 .025 40)", accent: "oklch(.8 .12 75)", agent: "oklch(.76 .08 180)", open: "oklch(.76 .13 140)", merged: "oklch(.74 .12 320)", closed: "oklch(.7 .15 30)", pending: "oklch(.82 .12 90)", addBg: "oklch(.22 .035 145)", addGut: "oklch(.28 .06 145)", delBg: "oklch(.23 .04 20)", delGut: "oklch(.3 .07 20)", solidAccent: "oklch(.62 .13 70)" },
  "olive-dark": { canvas: "oklch(.18 .012 110)", raised: "oklch(.22 .014 110)", sunk: "oklch(.16 .01 110)", line: "oklch(.33 .016 110)", fg: "oklch(.93 .015 100)", muted: "oklch(.74 .02 100)", accent: "oklch(.76 .14 60)", agent: "oklch(.76 .08 200)", open: "oklch(.78 .13 140)", merged: "oklch(.74 .12 330)", closed: "oklch(.7 .15 30)", pending: "oklch(.82 .12 90)", addBg: "oklch(.22 .035 145)", addGut: "oklch(.28 .06 145)", delBg: "oklch(.22 .035 25)", delGut: "oklch(.28 .06 25)", solidAccent: "oklch(.6 .14 55)" },
  "ink-dark": { canvas: "oklch(.16 .006 250)", raised: "oklch(.2 .008 250)", sunk: "oklch(.14 .005 250)", line: "oklch(.31 .01 250)", fg: "oklch(.93 .008 90)", muted: "oklch(.73 .01 90)", accent: "oklch(.75 .13 55)", agent: "oklch(.75 .085 185)", open: "oklch(.76 .13 140)", merged: "oklch(.74 .12 330)", closed: "oklch(.7 .15 30)", pending: "oklch(.8 .12 85)", addBg: "oklch(.21 .035 145)", addGut: "oklch(.27 .06 145)", delBg: "oklch(.21 .035 25)", delGut: "oklch(.27 .06 25)", solidAccent: "oklch(.6 .14 50)" },
  "linen-light": { canvas: "oklch(.965 .014 85)", raised: "oklch(.99 .007 85)", sunk: "oklch(.94 .018 80)", line: "oklch(.85 .02 75)", fg: "oklch(.25 .03 45)", muted: "oklch(.47 .03 50)", accent: "oklch(.5 .15 40)", agent: "oklch(.45 .08 195)", open: "oklch(.48 .13 145)", merged: "oklch(.46 .14 330)", closed: "oklch(.5 .17 30)", pending: "oklch(.52 .12 75)", addBg: "oklch(.95 .035 145)", addGut: "oklch(.89 .065 145)", delBg: "oklch(.95 .03 25)", delGut: "oklch(.89 .055 25)", solidAccent: "oklch(.53 .15 42)" },
  "paper-light": { canvas: "oklch(.985 .003 90)", raised: "oklch(1 0 0)", sunk: "oklch(.96 .005 90)", line: "oklch(.88 .008 80)", fg: "oklch(.22 .01 60)", muted: "oklch(.48 .012 60)", accent: "oklch(.52 .14 45)", agent: "oklch(.46 .08 192)", open: "oklch(.49 .13 145)", merged: "oklch(.47 .14 330)", closed: "oklch(.51 .17 30)", pending: "oklch(.53 .12 75)", addBg: "oklch(.96 .03 145)", addGut: "oklch(.91 .06 145)", delBg: "oklch(.96 .025 25)", delGut: "oklch(.91 .05 25)", solidAccent: "oklch(.55 .15 45)" },
};

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .4 0 0 0 0 .3 0 0 0 1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

/** Base CSS for a variant scope. v: {pal, display, dispVar, dispWeight, dispTrack, ui, mono, radius, depth, grain, personStyle, agentMark, personMark, state, size} */
export function scopeCss(id, v) {
  const p = PAL[v.pal];
  const vars = Object.entries(p).map(([k, c]) => `--${k}:${c}`).join(";");
  const r = v.radius ?? 5;
  const depth = {
    flat: `border:1px solid var(--line);box-shadow:none`,
    stock: `border:1px solid var(--line);box-shadow:0 1px 0 var(--line),0 14px 28px -18px oklch(0.2 0.03 50/.55)`,
    letterpress: `border:1px solid var(--line);box-shadow:inset 0 1px 0 oklch(1 0 0/.06),inset 0 -1px 0 oklch(0 0 0/.12)`,
    lifted: `border:1px solid var(--line);box-shadow:0 2px 0 var(--line)`,
  }[v.depth ?? "stock"];
  return `#${id}{${vars};background:var(--canvas);color:var(--fg);font-family:${fam(v.ui ?? "zalando")};font-size:${v.size ?? 14}px;padding:20px 22px;position:relative}
#${id} .lbl{font:500 11px/1.3 'Commit Mono';color:var(--muted);margin:-6px 0 12px;letter-spacing:.02em}
#${id} .disp{font-family:${fam(v.display ?? "fraunces")};font-variation-settings:${v.dispVar ?? "'opsz' 72,'SOFT' 30,'WONK' 0"};font-weight:${v.dispWeight ?? 560};letter-spacing:${v.dispTrack ?? "-.015em"}}
#${id} .mono{font-family:${fam(v.mono ?? "commit")};font-size:.9em}
#${id} .raised{background:var(--raised);border-radius:${r + 2}px;${depth};position:relative}
#${id} .raised.grain::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:${v.grain ?? 0};background-image:${GRAIN};mix-blend-mode:${v.pal.includes("dark") ? "screen" : "multiply"}}
#${id} .person{font-family:${fam(v.display ?? "fraunces")};${v.personStyle ?? "font-style:italic;font-weight:560;font-variation-settings:'opsz' 14,'SOFT' 100"};font-size:1.07em}
#${id} .agent{font-family:${fam(v.mono ?? "commit")};font-size:.9em;font-weight:500;color:var(--agent)}
#${id} .btn{font:inherit;font-weight:560;color:var(--fg);background:var(--raised);border:1px solid var(--line);border-bottom-width:${v.keycap === false ? 1 : 2}px;border-radius:${r}px;padding:7px 12px;display:inline-flex;gap:10px;align-items:center}
#${id} .btn.primary{background:var(--solidAccent);color:white;border-color:oklch(from var(--solidAccent) calc(l - .12) c h)}
#${id} .btn.merge{background:oklch(from var(--open) .5 .13 h);color:white;border-color:oklch(from var(--open) .4 .12 h)}
#${id} kbd{font:500 10.5px 'Commit Mono';color:var(--muted);border:1px solid var(--line);border-bottom-width:2px;border-radius:4px;padding:0 4px;line-height:16px}
#${id} .ref{font-family:${fam(v.mono ?? "commit")};font-size:.88em;background:var(--sunk);border:1px solid var(--line);border-radius:3px;padding:0 4px}
#${id} .m{color:var(--muted)}
#${id} a{color:var(--accent);text-decoration:underline;text-underline-offset:2px;text-decoration-thickness:1px}
`;
}

// ---- Marks
export function mark(kind, label, v, hue = 40) {
  const s = v.markSize ?? 20;
  if (kind === "agent") {
    const shape = v.agentMark ?? "square";
    const base = `width:${s}px;height:${s}px;display:inline-grid;place-items:center;flex:none;font:600 ${s * 0.5}px 'Commit Mono';`;
    if (shape === "square") return `<span style="${base}background:var(--agent);color:var(--canvas);border-radius:4px">${label}</span>`;
    if (shape === "outline") return `<span style="${base}border:1.5px solid var(--agent);color:var(--agent);border-radius:3px">${label}</span>`;
    if (shape === "notch") return `<span style="${base}background:var(--agent);color:var(--canvas);clip-path:polygon(0 0,70% 0,100% 30%,100% 100%,0 100%)">${label}</span>`;
    if (shape === "hex") return `<span style="${base}background:var(--agent);color:var(--canvas);clip-path:polygon(25% 3%,75% 3%,100% 50%,75% 97%,25% 97%,0 50%)">${label}</span>`;
    if (shape === "stamp") return `<span style="${base}background:var(--agent);color:var(--canvas);border-radius:2px;box-shadow:0 0 0 2px var(--canvas),0 0 0 3px var(--agent)">${label}</span>`;
  }
  const pm = v.personMark ?? "round";
  const base = `width:${s}px;height:${s}px;display:inline-grid;place-items:center;flex:none;border-radius:50%;font:italic 600 ${s * 0.6}px ${fam(v.display ?? "fraunces")};font-variation-settings:'SOFT' 100;`;
  if (pm === "round") return `<span style="${base}background:oklch(.6 .12 ${hue});color:white">${label}</span>`;
  if (pm === "ring") return `<span style="${base}background:var(--raised);color:oklch(from var(--fg) l c ${hue});box-shadow:inset 0 0 0 1.5px oklch(.62 .13 ${hue})">${label}</span>`;
  if (pm === "sans") return `<span style="${base}background:oklch(.6 .12 ${hue});color:white;font:600 ${s * 0.5}px ${fam(v.ui ?? "zalando")}">${label}</span>`;
}

// ---- Glyphs (drawn SVG, 16px)
export const G = {
  open: (c = "var(--open)") => `<svg width=16 height=16 viewBox="0 0 16 16"><circle cx=8 cy=8 r=6.25 fill=none stroke="${c}" stroke-width=1.5 /><path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="${c}"/></svg>`,
  merged: (c = "var(--merged)") => `<svg width=16 height=16 viewBox="0 0 16 16"><circle cx=8 cy=8 r=6.25 fill="${c}"/><path d="M5.2 8.2l1.9 1.9 3.8-4" fill=none stroke="var(--canvas)" stroke-width=1.6 stroke-linecap=round stroke-linejoin=round /></svg>`,
  check: (c = "var(--open)") => `<svg width=16 height=16 viewBox="0 0 16 16"><circle cx=8 cy=8 r=6.25 fill=none stroke="${c}" stroke-width=1.4 /><path d="M5.3 8.2l1.8 1.8 3.6-3.8" fill=none stroke="${c}" stroke-width=1.5 stroke-linecap=round stroke-linejoin=round /></svg>`,
  fail: (c = "var(--closed)") => `<svg width=16 height=16 viewBox="0 0 16 16"><circle cx=8 cy=8 r=6.25 fill=none stroke="${c}" stroke-width=1.4 /><path d="M5.8 5.8l4.4 4.4M10.2 5.8l-4.4 4.4" stroke="${c}" stroke-width=1.5 stroke-linecap=round /></svg>`,
  pend: (c = "var(--pending)") => `<svg width=16 height=16 viewBox="0 0 16 16"><circle cx=8 cy=8 r=6.25 fill=none stroke="${c}" stroke-width=1.4 stroke-dasharray="2.2 2.2" /><circle cx=8 cy=8 r=2 fill="${c}"/></svg>`,
  push: (c = "var(--muted)") => `<svg width=16 height=16 viewBox="0 0 16 16"><circle cx=8 cy=8 r=2.6 fill=none stroke="${c}" stroke-width=1.4 /><path d="M8 1.5v3.9M8 10.6v3.9" stroke="${c}" stroke-width=1.4 stroke-linecap=round /></svg>`,
  comment: (c = "var(--muted)") => `<svg width=16 height=16 viewBox="0 0 16 16"><path d="M3 3.5h10a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H7.5L4.5 14v-2.5H3a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1z" fill=none stroke="${c}" stroke-width=1.3 stroke-linejoin=round /></svg>`,
};

// ---- Components on real content (PR #11 "Match queries without diacritics")
export function prHead(v) {
  const st = v.state ?? "glyph";
  const stateHtml = {
    glyph: `<span style="display:inline-flex;gap:6px;align-items:center;color:var(--open);font-weight:600">${G.open()} Open</span><span class=m>· 1 approval required to merge</span>`,
    pill: `<span style="background:oklch(from var(--open) l c h/.16);color:var(--open);border-radius:99px;padding:2px 10px 2px 6px;display:inline-flex;gap:6px;align-items:center;font-weight:600">${G.open()} Open</span><span class=m>1 approval required to merge</span>`,
    serif: `<span class=disp style="font-size:20px;color:var(--open);font-style:italic;font-variation-settings:'opsz' 24,'SOFT' 100">Open</span><span class=m>— 1 approval required to merge</span>`,
    rule: `<span style="border-left:3px solid var(--open);padding-left:8px;color:var(--open);font-weight:600">Open</span><span class=m>· 1 approval required to merge</span>`,
  }[st];
  return `<div class=m style="font-size:13px;margin-bottom:6px"><span class=mono>acceptance/atlas</span> · Pull request</div>
<h1 class=disp style="font-size:${v.h1 ?? 34}px;line-height:1.08;margin:0 0 10px">Match queries without diacritics <span style="color:var(--muted);font-weight:380">#11</span></h1>
<div style="display:flex;gap:8px;align-items:center;margin-bottom:10px">${stateHtml}</div>
<div style="display:flex;gap:6px;align-items:center" class=m>${mark("agent", "b", v)}<span class=agent>builder-7</span> wants to merge 1 commit into <span class=ref>main</span> from <span class=ref>fix/diacritics</span></div>`;
}

export function timeline(v) {
  const row = (m, body, when) => `<li style="display:grid;grid-template-columns:20px 1fr auto;gap:10px;align-items:center;padding:6px 0">${m}<div>${body}</div><span class=m style="font-size:12px">${when}</span></li>`;
  return `<ol style="list-style:none;margin:0;padding:0;border-left:1px solid var(--line);margin-left:10px;padding-left:0"><div style="margin-left:-10px">
${row(mark("agent", "b", v), `<span class=agent>builder-7</span> opened this · read 3 files, ran 1 test`, "2 h")}
${row(mark("person", "R", v, 150), `<span class=person>rhea</span> reviewed <span class=mono>27e5983</span> and asked for one change`, "2 h")}
${row(`<span style="display:grid;place-items:center">${G.push()}</span>`, `<span class=agent>builder-7</span> pushed <span class=mono>a1f3c9e</span> · applied the suggestion`, "1 h")}
${row(`<span style="display:grid;place-items:center">${G.check()}</span>`, `lint passed with 1 warning · <span class=mono>gate</span> 2m 14s`, "1 h")}
${row(mark("agent", "p", v), `<span class=agent>planner</span> commented on <span class=mono>src/geocode.ts:6</span>`, "52 m")}
</div></ol>`;
}

export function comment(v, who = "person") {
  const head = who === "person" ? `${mark("person", "R", v, 150)}<span class=person>rhea</span>` : `${mark("agent", "b", v)}<span class=agent>builder-7</span>`;
  return `<div class=raised style="padding:12px 14px;border-radius:${(v.radius ?? 5) + 2}px">
<div style="display:flex;gap:8px;align-items:center;margin-bottom:6px">${head}<span class=m style="font-size:12px">2 h ago</span></div>
<p style="margin:0 0 8px;line-height:1.5">Name it for what it does:</p>
<div style="border:1px solid var(--line);border-radius:${v.radius ?? 5}px;overflow:hidden;font:${v.codeSize ?? 13}px/1.55 ${fam(v.mono ?? "commit")}">
<div class=m style="padding:4px 10px;font-size:12px;border-bottom:1px solid var(--line);background:var(--sunk)">Suggested change to src/geocode.ts</div>
<div style="background:var(--delBg);padding:1px 10px"><span style="color:var(--closed)">−</span> const fold = (s: string) =&gt; s.normalize("NFKD").replace(/\\p{M}/gu, "");</div>
<div style="background:var(--addBg);padding:1px 10px"><span style="color:var(--open)">+</span> const stripMarks = (s: string) =&gt; s.normalize("NFKD").replace(/\\p{M}/gu, "");</div></div>
<div style="margin-top:8px;display:flex;gap:8px;align-items:center"><button class=btn style="padding:4px 10px;font-size:13px">Apply suggestion</button><span class=m style="font-size:12px">Commits the change to the pull request's branch, as you.</span></div></div>`;
}

const SYN = { kw: "oklch(from var(--closed) l c 15)", str: "oklch(from var(--agent) l c 200)", fn: "oklch(from var(--merged) l c 310)", ty: "oklch(from var(--accent) l c 60)", c: "var(--muted)" };
export function diff(v) {
  const k = (w) => `<span style="color:${SYN.kw}">${w}</span>`, s = (w) => `<span style="color:${SYN.str}">${w}</span>`, f = (w) => `<span style="color:${SYN.fn}">${w}</span>`, t = (w) => `<span style="color:${SYN.ty}">${w}</span>`;
  const L = [
    [" ", 1, 1, `${k("export")} ${k("interface")} ${t("Place")} { name: ${t("string")}; lat: ${t("number")}; lon: ${t("number")} }`],
    [" ", 2, 2, ""],
    ["+", "", 3, `${k("const")} ${f("fold")} = (s: ${t("string")}) =&gt; s.${f("normalize")}(${s('"NFKD"')}).${f("replace")}(${s("/\\p{M}/gu")}, ${s('""')});`],
    ["+", "", 4, ""],
    [" ", 3, 5, `${k("export")} ${k("async")} ${k("function")} ${f("forward")}(q: ${t("string")}, index: ${t("Map")}&lt;${t("string")}, ${t("Place")}&gt;): ${t("Promise")}&lt;${t("Place")} | ${k("null")}&gt; {`],
    ["-", 4, "", `  ${k("return")} index.${f("get")}(q.${f("trim")}().${f("toLowerCase")}()) ?? ${k("null")};`],
    ["+", "", 6, `  ${k("return")} index.${f("get")}(${f("fold")}(q.${f("trim")}().${f("toLowerCase")}())) ?? ${k("null")};`],
  ];
  const gw = v.gutterW ?? 36;
  const line = ([sign, a, b, code]) => {
    const bg = sign === "+" ? "var(--addBg)" : sign === "-" ? "var(--delBg)" : "transparent";
    const gb = sign === "+" ? "var(--addGut)" : sign === "-" ? "var(--delGut)" : "transparent";
    const sc = sign === "+" ? "var(--open)" : sign === "-" ? "var(--closed)" : "var(--muted)";
    return `<div style="display:grid;grid-template-columns:${gw}px ${gw}px 18px 1fr;background:${bg}"><span style="background:${gb};text-align:right;padding-right:8px;color:var(--muted)">${a}</span><span style="background:${gb};text-align:right;padding-right:8px;color:var(--muted)">${b}</span><span style="color:${sc};text-align:center">${sign === " " ? "" : sign === "-" ? "−" : "+"}</span><span style="white-space:pre;overflow:hidden;text-overflow:ellipsis">${code}</span></div>`;
  };
  const thread = `<div style="padding:10px 14px 12px ${gw * 2 + 18}px;background:var(--canvas);border-block:1px solid var(--line)"><div style="font-family:${fam(v.ui ?? "zalando")};font-size:14px">
<div style="display:flex;gap:8px;align-items:center;margin-bottom:4px">${mark("agent", "p", v)}<span class=agent>planner</span><span class=m style="font-size:12px">52 m ago</span></div>
<p style="margin:0">Should the index keys be folded the same way when it loads?</p>
<div style="display:flex;gap:8px;align-items:center;margin-top:8px">${mark("person", "R", v, 150)}<span class=person>rhea</span><span class=m style="font-size:12px">40 m ago</span></div>
<p style="margin:2px 0 0">Yes, fold on load and on lookup, or the keys never meet.</p></div></div>`;
  return `<div class=raised style="overflow:hidden;font:${v.codeSize ?? 13}px/${v.codeLh ?? 1.6} ${fam(v.mono ?? "commit")};border-radius:${(v.radius ?? 5) + 2}px">
<div style="display:flex;gap:10px;align-items:center;padding:8px 12px;border-bottom:1px solid var(--line);font-family:${fam(v.ui ?? "zalando")};font-size:13px"><span class=mono style="font-weight:600;color:var(--fg)">src/geocode.ts</span><span style="color:var(--open)">+3</span><span style="color:var(--closed)">−1</span><span class=m style="margin-left:auto">Viewed</span></div>
<div style="background:var(--sunk);color:var(--muted);padding:2px 12px">@@ -1,5 +1,7 @@</div>
${L.slice(0, 6).map(line).join("")}${thread}${line(L[6])}</div>`;
}

export function overviewRow(v) {
  return `<div style="display:grid;grid-template-columns:1.7fr 1fr 1.5fr 60px 96px;gap:14px;align-items:center;padding:10px 0;border-top:1px solid var(--line)">
<div><div style="font-weight:560">Route every legacy billing region lookup through the atlas forward geocoder</div><div class=m style="font-size:12.5px">atlas into <span class=ref>main</span></div></div>
<div style="display:flex;gap:6px;align-items:center">${mark("agent", "m", v)}<span class=agent style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">migration-planner</span></div>
<div class=m style="font-size:13px">3 files <span style="color:var(--open)">+6</span> <span style="color:var(--closed)">−0</span> · approved by <span class=person>you</span></div>
<span class=m style="font-size:12.5px">3 h ago</span><button class="btn merge" style="justify-content:center">Merge</button></div>
<div style="display:grid;grid-template-columns:1.7fr 1fr 1.5fr 60px 96px;gap:14px;align-items:center;padding:10px 0;border-top:1px solid var(--line)">
<div><div style="font-weight:560">Raise the tile cache for the release</div><div class=m style="font-size:12.5px">atlas into <span class=ref>release</span></div></div>
<div style="display:flex;gap:6px;align-items:center">${mark("agent", "b", v)}<span class=agent>builder-7</span></div>
<div style="font-size:13px;display:flex;gap:6px;align-items:center">${G.fail()} Required check failing: <span class=mono>gate</span></div>
<span class=m style="font-size:12.5px">2 h ago</span><span></span></div>`;
}

export function decision(v) {
  const tile = (t, d, k) => `<button class=btn style="display:grid;grid-template-columns:1fr auto;text-align:left;padding:10px 12px;gap:2px 10px;align-items:start;width:100%"><span>${t}</span><kbd>${k}</kbd><span class=m style="font-weight:400;font-size:12.5px;grid-column:1/-1">${d}</span></button>`;
  return `<div class="raised grain" style="padding:16px">
<h3 class=disp style="font-size:19px;margin:0 0 2px;font-variation-settings:'opsz' 24,'SOFT' 50">Your call on <span class=mono style="font-family:'Commit Mono';font-size:15px;font-weight:500">27e5983</span></h3>
<p class=m style="margin:0 0 12px;font-size:13px">Each choice is recorded in the conversation. A hand-off can be taken back while it's open.</p>
<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px">${tile("Approve", "Approve this head for merging.", "A")}${tile("Send feedback", "Send builder-7 a change or a question.", "F")}${tile(`Let <span class=agent style="font-weight:500">builder-7</span> decide`, "Hand this decision to builder-7.", "D")}</div></div>`;
}

export function page(boards, cols = 2, width = 1440) {
  return `<!doctype html><meta charset=utf-8>${fontLinks()}<style>body{margin:0;background:#888;display:grid;grid-template-columns:repeat(${cols},1fr);gap:2px;width:${width}px}*{box-sizing:border-box}p{margin:0}</style>${boards}`;
}
export function cell(id, v, label, inner) {
  return `<style>${scopeCss(id, v)}</style><section id=${id}><div class=lbl>${label}</div>${inner}</section>`;
}
