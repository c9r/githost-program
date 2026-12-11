// Retired (lead, 2026-12-11): this round 1–2 harness took page.screenshot(), which keeps the owner's
// display awake. It must not run again; studio captures go through design-gate's capture() only.
throw new Error("retired: page.screenshot() harness; use design-gate's capture()");
// Study harness: renders githost's real content (PR head, decision, Overview rows, marks, a diff
// with a comment thread) under a list of variants, one <section> per variant, and shoots each.
// node harness.mjs <pw dir> <sharp dir> <study.mjs> <outdir> [scale]
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
const require = createRequire(process.argv[2] + "/");
const { chromium } = require("playwright-core");
const sharp = require(process.argv[3] + "/sharp");
const study = (await import(pathToFileURL(process.argv[4]).href)).default;
const out = process.argv[5];
const scale = +(process.argv[6] ?? 1);
mkdirSync(out, { recursive: true });
const NM = "/Users/c9r/.agent-programs/githost/runs/capstone-2026-12-09T14-28/agents/design-sys/githost/apps/web/node_modules/@fontsource-variable";

// ---- Shapes: polar blobs (M3's shape-library idea, drawn here), as SVG paths in a 0..24 box.
export function blob(lobes, amp, rot = 0, n = 120) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = 11 * (1 - amp + amp * Math.cos(lobes * (t + rot))) / 1;
    const rr = 9.6 + (r - 9.6);
    pts.push([12 + (lobes ? 11 * (1 + amp * Math.cos(lobes * (t + rot))) / (1 + amp) : 11) * Math.cos(t), 12 + (lobes ? 11 * (1 + amp * Math.cos(lobes * (t + rot))) / (1 + amp) : 11) * Math.sin(t)]);
    void rr;
  }
  return "M" + pts.map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L") + "Z";
}
export function squircle(nPow = 4, n = 120) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t);
    pts.push([12 + 11 * Math.sign(c) * Math.abs(c) ** (2 / nPow), 12 + 11 * Math.sign(s) * Math.abs(s) ** (2 / nPow)]);
  }
  return "M" + pts.map((p) => p.map((v) => v.toFixed(2)).join(" ")).join("L") + "Z";
}
export const SHAPES = {
  circle: blob(0, 0),
  cookie4: blob(4, 0.09, Math.PI / 4),
  cookie6: blob(6, 0.1),
  flower8: blob(8, 0.06),
  squircle: squircle(4),
  square: "M3 1H21Q23 1 23 3V21Q23 23 21 23H3Q1 23 1 21V3Q1 1 3 1Z",
  hex: "M12 1.2L21.4 6.6V17.4L12 22.8L2.6 17.4V6.6Z",
  pill: "M8 1H16A7 7 0 0 1 23 8V16A7 7 0 0 1 16 23H8A7 7 0 0 1 1 16V8A7 7 0 0 1 8 1Z",
  ring: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20ZM12 7a5 5 0 1 1 0 10a5 5 0 1 1 0-10Z",
  dot: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20Z",
  half: "M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20ZM12 6A6 6 0 0 1 12 18Z",
  merge: "M8 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14ZM16 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z",
};
const GLYPH = { git: { open: "ring", draft: "ring", merged: "merge", closed: "square", ready: "dot", changes: "half" }, m3: { open: "circle", draft: "circle", merged: "flower8", closed: "square", ready: "cookie4", changes: "hex" } };

const mark = (v, who, kind, size = 20) => {
  const isAgent = kind === "agent";
  const shape = SHAPES[isAgent ? v.agentShape ?? "square" : v.personShape ?? "circle"];
  const hue = { ada: 20, kim: 300, rui: 200, builder: 0, scout: 0 }[who.split("-")[0]] ?? 100;
  const fill = isAgent ? "var(--agent-fill)" : `oklch(var(--person-l) var(--person-c) ${hue})`;
  const fg = isAgent ? "var(--agent-fg)" : "var(--person-fg)";
  if (!isAgent && v.personStyle) {
    const I = who.slice(0, 2).toUpperCase(), i1 = who[0].toUpperCase(), h2 = (hue + 70) % 360;
    const SG = "font-family=\"'Science Gothic Variable'\" style=\"font-variation-settings:'wdth' 60\" font-weight=\"800\"";
    const body = {
      deep: `<circle cx="12" cy="12" r="11" fill="oklch(0.5 0.16 ${hue})"/><text x="12" y="12.8" text-anchor="middle" dominant-baseline="middle" font-size="11" ${SG} fill="#fff">${I}</text>`,
      ring: `<circle cx="12" cy="12" r="10" fill="none" stroke="oklch(0.55 0.17 ${hue})" stroke-width="2.6"/><text x="12" y="12.8" text-anchor="middle" dominant-baseline="middle" font-size="10" ${SG} fill="oklch(0.42 0.15 ${hue})">${I}</text>`,
      split: `<clipPath id="c${who}"><circle cx="12" cy="12" r="11"/></clipPath><g clip-path="url(#c${who})"><rect width="24" height="24" fill="oklch(0.62 0.16 ${hue})"/><path d="M0 24L24 0V24Z" fill="oklch(0.45 0.15 ${h2})"/></g><text x="12" y="12.8" text-anchor="middle" dominant-baseline="middle" font-size="11" ${SG} fill="#fff">${i1}</text>`,
      sun: `<circle cx="12" cy="12" r="11" fill="oklch(0.86 0.09 ${hue})"/><circle cx="12" cy="12" r="6.5" fill="oklch(0.48 0.17 ${hue})"/>`,
      initials: `<circle cx="12" cy="12" r="11.5" fill="var(--ink)"/><text x="12" y="12.8" text-anchor="middle" dominant-baseline="middle" font-size="10.5" ${SG} fill="oklch(0.85 0.12 ${hue})">${I}</text>`,
      moon: `<circle cx="12" cy="12" r="11" fill="oklch(0.55 0.16 ${hue})"/><circle cx="16" cy="9" r="8" fill="oklch(0.8 0.11 ${hue})"/><text x="10" y="14" text-anchor="middle" dominant-baseline="middle" font-size="10" ${SG} fill="#fff">${i1}</text>`,
    }[v.personStyle];
    return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  }
  return `<svg class="mark" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${shape}" fill="${fill}"/><text x="12" y="12.5" text-anchor="middle" dominant-baseline="middle" font-size="${isAgent ? 11 : 12}" font-family="${isAgent ? "var(--font-mono)" : "var(--font-text)"}" font-weight="700" fill="${fg}">${who[0].toUpperCase()}</text></svg>`;
};
const who = (v, name, kind) => `<span class="who ${kind}">${mark(v, name, kind)}<span class="${kind === "agent" ? "agent-name" : "person-name"}">${name}</span></span>`;
const chip = (v, state, word) => `<span class="chip chip-${state}">${v.chipGlyph === false ? "" : `<svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true"><path d="${SHAPES[GLYPH[v.glyphs ?? "m3"][state]]}" fill="currentColor" fill-rule="${state === "merged" ? "nonzero" : "evenodd"}"/></svg>`}${word}</span>`;

const diffLines = [
  ["hunk", "", "", "@@ -112,9 +112,14 @@ impl<T: Item> SumTree<T> {"],
  ["ctx", 112, 112, "    pub fn push(&mut self, item: T, cx: &T::Context) {"],
  ["del", 113, "", "        let summary = item.summary(cx);"],
  ["add", "", 113, "        let summary = self.cached_summary(&item, cx);"],
  ["ctx", 114, 114, "        self.append(Tree::from_item(item, cx), cx);"],
  ["ctx", 115, 115, "    }"],
  ["add", "", 116, "    fn cached_summary(&self, item: &T, cx: &T::Context) -> T::Summary {"],
  ["add", "", 117, "        self.0.cache.get_or_insert_with(item.id(), || item.summary(cx))"],
  ["add", "", 118, "    }"],
  ["comment", "", "", ""],
  ["ctx", 116, 119, "    pub fn extent<D: Dimension<T::Summary>>(&self) -> D {"],
];

const H = ["Records your approval of a41c9e2", "Sends your notes to builder-7", "Hands the call to builder-7"];
function page(v) {
  return `<section class="v" data-id="${v.id}" data-theme="${v.theme ?? "light"}" style="${Object.entries(v.vars ?? {}).map(([k, x]) => `--${k}:${x}`).join(";")}">
  <div class="label">${v.id} · ${v.note}</div>
  <div class="pr-head">
    <h1 class="title">${v.title ?? "Cache SumTree node summaries"} <span class="num">#214</span></h1>
    <div class="meta">${chip(v, "open", "Open")} ${who(v, "builder-7", "agent")} wants to merge 3 commits into <code class="ref">main</code> from <code class="ref">feat/sumtree-cache</code></div>
    <div class="headline"><span class="hl-fact">Ready for review</span><span class="hl-rest">1 approval required · checks passed at <code>a41c9e2</code></span></div>
  </div>
  <div class="cols">
    <div class="col-main">
      <div class="decision">
        <div class="dec-title">Your call on <code>a41c9e2</code></div>
        <div class="dec-sub">${who(v, "builder-7", "agent")} asked ${who(v, "ada", "person")} to decide.</div>
        <div class="choices">
          <label class="choice${v.chosen === 0 ? " on" : ""}"><span class="c-name">Approve</span><span class="c-hint">${(v.hints ?? H)[0]}</span></label>
          <label class="choice${v.chosen === 1 ? " on" : ""}"><span class="c-name">Send feedback</span><span class="c-hint">${(v.hints ?? H)[1]}</span></label>
          <label class="choice${v.chosen === 2 ? " on" : ""}"><span class="c-name">Let builder-7 decide</span><span class="c-hint">${(v.hints ?? H)[2]}</span></label>
        </div>
        <div class="dec-act"><button class="btn-key">${["Approve a41c9e2", "Send feedback", "Let builder-7 decide"][v.chosen ?? 0] ?? "Choose one"}</button><button class="btn">Cancel</button></div>
      </div>
      <div class="diff">
        <div class="file-head"><code>crates/sum_tree/src/sum_tree.rs</code><span class="adds">+5</span><span class="dels">−1</span></div>
        <table>${diffLines.map(([k, a, b, t]) => k === "comment" ? `<tr><td colspan="3" class="thread-cell"><div class="thread">
          <div class="cmt">${who(v, "ada", "person")} <span class="when">2h</span><p>Does the cache survive a <code>split_off</code>? If not, this returns stale summaries after an edit.</p></div>
          <div class="cmt">${who(v, "builder-7", "agent")} <span class="when">1h</span><p>It's cleared in <code>split_off</code> and <code>append</code>; test added in <code>a41c9e2</code>.</p></div>
        </div></td></tr>` : `<tr class="d-${k}"><td class="ln">${a}</td><td class="ln">${b}</td><td class="code">${k === "add" ? "+" : k === "del" ? "−" : " "}${t.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</td></tr>`).join("")}</table>
      </div>
    </div>
    <div class="col-side">
      <div class="group-head"><h2>Ready to merge</h2><span class="count">2</span></div>
      <div class="rows">
        <div class="row"><div class="r-main"><a>Speed up quoting in the CSV reader</a><div class="r-sub">atlas into <code class="ref">main</code></div></div>${who(v, "scout-3", "agent")}<button class="btn-key sm">Merge</button></div>
        <div class="row"><div class="r-main"><a>Bump wasm-bindgen to 0.2.104</a><div class="r-sub">engine into <code class="ref">main</code></div></div>${who(v, "deps-bot", "agent")}<button class="btn-key sm">Merge</button></div>
      </div>
      <div class="group-head"><h2>In motion</h2><span class="count">3</span></div>
      <div class="chips">${chip(v, "changes", "Changes requested")} ${chip(v, "merged", "Merged")} ${chip(v, "closed", "Closed")} ${chip(v, "draft", "Draft")} ${chip(v, "ready", "Ready")}</div>
      <div class="people">${who(v, "ada", "person")} ${who(v, "kim", "person")} ${who(v, "rui", "person")} ${who(v, "scout-3", "agent")} ${who(v, "builder-7", "agent")}</div>
    </div>
  </div>
</section>`;
}

const BASE = `
@import url("${NM}/science-gothic/full.css");
@import url("${NM}/mozilla-text/index.css");
@import url("${NM}/intel-one-mono/index.css");
${(study.imports ?? []).map((u) => `@import url("${u}");`).join("\n")}
body { margin: 0; background: #777; }
.v { width: 1040px; padding: 20px 28px 28px; color-scheme: light; background: var(--page); color: var(--ink); font-family: var(--font-text); font-size: 14px; line-height: 1.45; -webkit-font-smoothing: antialiased; font-variant-numeric: tabular-nums; }
.v[data-theme=dark] { color-scheme: dark; }
.label { font: 11px/1.3 ui-monospace, monospace; color: #888; margin-bottom: 14px; }
code { font-family: var(--font-mono); font-size: 0.92em; }
.ref { background: var(--ref-bg); padding: 1px 6px; border-radius: var(--r-ref); }
.title { font-family: var(--font-display); font-variation-settings: var(--display-fvs); font-weight: var(--display-w); font-size: var(--title-size); letter-spacing: var(--display-track); line-height: 1.1; margin: 0 0 10px; }
.title .num { color: var(--muted); font-weight: 400; }
.meta { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; color: var(--muted); }
.headline { margin-top: 12px; display: flex; gap: 12px; align-items: baseline; }
.hl-fact { font-family: var(--font-display); font-variation-settings: var(--display-fvs); font-weight: var(--display-w); font-size: 18px; letter-spacing: var(--display-track); }
.hl-rest { color: var(--muted); }
.cols { display: grid; grid-template-columns: 1fr 330px; gap: 24px; margin-top: 22px; }
.who { display: inline-flex; align-items: center; gap: 6px; vertical-align: middle; color: var(--ink); font-weight: 600; }
.agent-name { font-family: var(--agent-font, var(--font-mono)); font-weight: 500; font-size: 13px; }
.mark { flex: none; }
.chip { display: inline-flex; align-items: center; gap: 5px; height: 24px; padding: 0 10px 0 8px; border-radius: var(--r-chip); font-weight: 600; font-size: 12.5px; }
.chip-open { background: var(--open-bg); color: var(--open-fg); }
.chip-ready { background: var(--key); color: var(--on-key); }
.chip-merged { background: var(--merged-bg); color: var(--merged-fg); }
.chip-closed, .chip-changes { background: var(--danger-bg); color: var(--danger-fg); }
.chip-draft { background: transparent; color: var(--muted); box-shadow: inset 0 0 0 1.5px var(--line); border-radius: var(--r-chip); }
.decision { background: var(--key-container); color: var(--on-key-container); border-radius: var(--r-container); padding: 20px 22px; box-shadow: var(--key-shadow, none); }
.dec-title { font-family: var(--font-display); font-variation-settings: var(--display-fvs); font-weight: var(--display-w); font-size: 20px; letter-spacing: var(--display-track); }
.dec-sub { margin-top: 4px; }
.choices { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 14px; }
.choice { display: flex; flex-direction: column; gap: 2px; padding: 12px 14px; border-radius: var(--r-choice); background: var(--choice-bg); }
.choice.on { background: var(--choice-on-bg); color: var(--choice-on-fg); border-radius: var(--r-choice-on); }
.c-name { font-weight: 700; }
.c-hint { font-size: 12.5px; opacity: 0.8; }
.dec-act { display: flex; gap: 8px; margin-top: 14px; }
button { font: inherit; border: 0; cursor: pointer; }
.btn-key { background: var(--key); color: var(--on-key); font-weight: 700; height: 40px; padding: 0 20px; border-radius: var(--r-btn); font-family: var(--btn-font, var(--font-text)); }
.btn-key.sm { height: 32px; padding: 0 14px; font-size: 13px; }
.btn { background: var(--btn-bg); color: var(--ink); height: 40px; padding: 0 18px; border-radius: var(--r-btn); font-weight: 600; }
.diff { margin-top: 20px; border-radius: var(--r-diff); overflow: hidden; background: var(--diff-bg); box-shadow: var(--diff-edge); }
.file-head { display: flex; gap: 10px; align-items: center; padding: 8px 12px; background: var(--file-head-bg); font-size: 13px; }
.adds { color: var(--add-fg); font-weight: 600; } .dels { color: var(--danger-fg); font-weight: 600; }
.diff table { border-collapse: collapse; width: 100%; font-family: var(--font-mono); font-size: 13px; line-height: 20px; }
.ln { width: 40px; text-align: right; padding: 0 8px; color: var(--muted); user-select: none; }
.code { white-space: pre; padding-right: 12px; }
.d-add { background: var(--add-bg); } .d-add .ln { background: var(--add-gutter); }
.d-del { background: var(--del-bg); } .d-del .ln { background: var(--del-gutter); }
.d-hunk { background: var(--hunk-bg); color: var(--muted); }
.thread-cell { padding: 8px 12px 10px 92px; background: var(--diff-bg); font-family: var(--font-text); font-size: 14px; }
.thread { background: var(--thread-bg); border-radius: var(--r-thread); padding: 4px 14px; box-shadow: var(--thread-edge, none); }
.cmt { padding: 10px 0; } .cmt + .cmt { border-top: 1px solid var(--line-soft); }
.cmt p { margin: 4px 0 0; } .when { color: var(--muted); font-size: 12.5px; margin-left: 4px; }
.group-head { display: flex; align-items: baseline; gap: 8px; margin: 0 0 8px; }
.group-head h2 { margin: 0; font-family: var(--font-display); font-variation-settings: var(--display-fvs); font-weight: var(--display-w); font-size: 17px; letter-spacing: var(--display-track); }
.count { font-family: var(--font-display); font-variation-settings: var(--display-fvs); font-weight: var(--display-w); font-size: 13px; background: var(--count-bg); color: var(--count-fg); border-radius: var(--r-chip); padding: 1px 8px; }
.rows { background: var(--rows-bg); border-radius: var(--r-rows); margin-bottom: 18px; }
.row { display: flex; align-items: center; gap: 10px; padding: 10px 12px; }
.row + .row { border-top: 1px solid var(--line-soft); }
.r-main { flex: 1; min-width: 0; } .r-main a { font-weight: 600; color: var(--ink); } .r-sub { color: var(--muted); font-size: 12.5px; }
.chips, .people { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 14px; }
${study.css ?? ""}
${study.variants.map((v) => (v.css ?? "").replaceAll("#X", `[data-id="${v.id}"]`)).join("\n")}
`;

const DEFAULT_VARS = {
  light: { page: "#fbfcf7", ink: "#1b1d17", muted: "#5d6154", line: "#a9ad9f", "line-soft": "#e3e6dc", "ref-bg": "#eef0e7", key: "#c6f24e", "on-key": "#1b2600", "key-container": "#eef6d8", "on-key-container": "#1b1d17", "choice-bg": "#fbfcf7", "choice-on-bg": "#1b1d17", "choice-on-fg": "#f4f7ea", "btn-bg": "#e8ebe0", "open-bg": "#d8f2d4", "open-fg": "#0f4d1a", "merged-bg": "#1b1d17", "merged-fg": "#c6f24e", "danger-bg": "#ffe1d9", "danger-fg": "#a52a10", "diff-bg": "#ffffff", "file-head-bg": "#f1f3ea", "add-bg": "#ecf8e4", "add-gutter": "#d4f0c4", "del-bg": "#fdeeea", "del-gutter": "#f9d6cc", "hunk-bg": "#f1f3ea", "add-fg": "#1d6b25", "thread-bg": "#f6f7f1", "count-bg": "#e8ebe0", "count-fg": "#1b1d17", "rows-bg": "#f1f3ea", "agent-fill": "#1b1d17", "agent-fg": "#c6f24e", "person-l": "0.78", "person-c": "0.13", "person-fg": "#1b1d17", "diff-edge": "none" },
  dark: { page: "#121410", ink: "#eef1e6", muted: "#a3a898", line: "#5b6052", "line-soft": "#2a2d25", "ref-bg": "#23261f", key: "#c6f24e", "on-key": "#1b2600", "key-container": "#20261a", "on-key-container": "#eef1e6", "choice-bg": "#121410", "choice-on-bg": "#c6f24e", "choice-on-fg": "#1b2600", "btn-bg": "#2a2d25", "open-bg": "#1d3a20", "open-fg": "#a8e8a0", "merged-bg": "#eef1e6", "merged-fg": "#1b1d17", "danger-bg": "#4a1c12", "danger-fg": "#ffb4a0", "diff-bg": "#171a14", "file-head-bg": "#1e211a", "add-bg": "#18261a", "add-gutter": "#1f3a21", "del-bg": "#2b1a16", "del-gutter": "#46231a", "hunk-bg": "#1e211a", "add-fg": "#8fd88a", "thread-bg": "#1e211a", "count-bg": "#2a2d25", "count-fg": "#eef1e6", "rows-bg": "#1a1d16", "agent-fill": "#c6f24e", "agent-fg": "#1b2600", "person-l": "0.78", "person-c": "0.13", "person-fg": "#1b1d17", "diff-edge": "none" },
  common: { "font-display": "'Science Gothic Variable'", "display-fvs": "'wdth' 72", "display-w": "750", "display-track": "0", "title-size": "30px", "font-text": "'Mozilla Text Variable'", "font-mono": "'Intel One Mono Variable'", "r-container": "28px", "r-choice": "16px", "r-choice-on": "16px", "r-btn": "999px", "r-chip": "999px", "r-ref": "6px", "r-diff": "16px", "r-thread": "16px", "r-rows": "20px" },
};

const variants = study.variants.map((v) => ({ ...v, vars: { ...DEFAULT_VARS.common, ...DEFAULT_VARS[v.theme ?? "light"], ...(v.vars ?? {}) } }));
const file = `${out}/study.html`;
writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}</style></head><body>${variants.map(page).join("")}</body></html>`);
const browser = await chromium.connectOverCDP(process.env.PROGRAM_BROWSER);
const p = await (await browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: scale })).newPage();
await p.goto(pathToFileURL(file).href, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(600);
const secs = await p.$$("section.v");
for (let i = 0; i < secs.length; i++) await sharp(await secs[i].screenshot()).webp({ quality: 80 }).toFile(`${out}/${variants[i].id}.webp`);
console.log("shot", secs.length, "fonts:", await p.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family).filter((x, i, a) => a.indexOf(x) === i).join(", ")));
await browser.close();
