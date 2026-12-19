// The new /agents as a picture, in githost's own tokens, fonts, icons and creatures.
//
//   node draw.ts <githost clone> <out dir>      → agents.html, and agents-failed.html (the read failed)
//
// The statuses are the page. At 1440 a row is three columns: who and when, what they said, and the
// issues and pull requests they named, so each can be run down by eye on its own. At 390 they stack in
// that order. A status's first sentence is set strong, so the page reads in those alone; a long one
// shows a few more lines, then Show all. What an agent names is linked in its words and again beside
// them with its title and state, so nobody has to open #301 to learn what it is.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { ITEMS, ROWS, TEAM, type Item, type Row } from "./data.ts";

const [githost, out] = process.argv.slice(2);
if (githost === undefined || out === undefined) throw new Error("usage: node draw.ts <githost clone> <out dir>");
const web = resolve(githost, "apps/web");
// The app's modules import without extensions, as its bundler reads them.
registerHooks({
  resolve: (spec, ctx, next) => {
    try {
      return next(spec, ctx);
    } catch (e) {
      if (spec.startsWith(".")) return next(`${spec}.ts`, ctx);
      throw e;
    }
  },
});
const { critter, critterId } = (await import(pathToFileURL(join(web, "src/lib/critters/index.ts")).href)) as {
  critter: (name: string, person: boolean, size: number, id: string) => { day: string; night: string };
  critterId: () => string;
};
const { ICONS } = (await import(pathToFileURL(join(web, "src/components/icons.ts")).href)) as { ICONS: Record<string, string> };
const tokens = readFileSync(join(web, "src/styles/tokens.css"), "utf8");
const faces = ([["Red Hat Text", "red-hat-text", 400], ["Red Hat Text", "red-hat-text", 500], ["Red Hat Text", "red-hat-text", 600]] as const)
  .map(([family, pkg, w]) => `@font-face { font-family: "${family}"; font-weight: ${w}; font-display: block; src: url("${pathToFileURL(join(web, "node_modules/@fontsource", pkg, "files", `${pkg}-latin-${w}-normal.woff2`)).href}") format("woff2"); }`)
  .join("\n");

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const icon = (name: string, cls = "") => `<svg class="${cls}" viewBox="0 0 16 16" aria-hidden="true">${ICONS[name] ?? ""}</svg>`;
const mark = (name: string, size: number, person = false) => {
  const c = critter(person ? name : `harbor/${name}`, person, size, critterId());
  return `<span class="mark critter ${person ? "round" : "square"}" style="--size:${size}px" aria-hidden="true">${c.day}${c.night}</span>`;
};
const ago = (m: number): string => {
  if (m < 60) return `${m} minute${m === 1 ? "" : "s"} ago`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "1 hour ago" : `${h} hours ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
};

// ---- what a status names ----------------------------------------------------------------------------------

const LOOK: Record<string, { icon: string; cls: string; word: string }> = {
  "pull open": { icon: "git-pull-request", cls: "open", word: "Open" },
  "pull merged": { icon: "git-merge", cls: "merged", word: "Merged" },
  "pull closed": { icon: "git-pull-request-closed", cls: "shut", word: "Closed" },
  "issue open": { icon: "issue-opened", cls: "open", word: "Open" },
  "issue done": { icon: "issue-closed", cls: "merged", word: "Closed" },
  "issue dropped": { icon: "skip", cls: "quiet", word: "Closed as not planned" },
};
const look = (i: Item) => LOOK[`${i.pull ? "pull" : "issue"} ${i.state}`]!;
const REF = /(?<![\w./#&@:-])(?:([\w-]+\/[\w.-]+))?#([1-9]\d*)(?![\w#])/g;
const NAMES = new Set(ROWS.map((r) => r.who));

/** The words with what they name linked; a reference mara can't read stays the agent's plain words. */
function linked(text: string, home: string): string {
  let s = "", at = 0;
  for (const m of text.matchAll(REF)) {
    const item = ITEMS[`${m[1] ?? home}#${m[2]!}`];
    if (item === undefined) continue;
    s += esc(text.slice(at, m.index)) + `<a class="ref" href="#" title="${esc(item.title)}">${esc(m[0])}</a>`;
    at = m.index + m[0].length;
  }
  return s + esc(text.slice(at));
}
/** Each thing the words name, once, in the order they name them. */
function named(text: string, home: string): [string, Item][] {
  const seen = new Map<string, Item>();
  for (const m of text.matchAll(REF)) {
    const key = `${m[1] ?? home}#${m[2]!}`;
    const item = ITEMS[key];
    if (item !== undefined) seen.set(key, item);
  }
  return [...seen];
}
const NAMED = 4;
function things(text: string, home: string): string {
  const all = named(text, home);
  if (all.length === 0) return "";
  const row = ([key, i]: [string, Item]) => {
    const l = look(i);
    return `<li><a class="thing" href="#">${icon(l.icon, l.cls)}<span><b>${esc(i.title)}</b> <small><i>${esc(key.split("#")[0]!)}</i>#${key.split("#")[1]!}<i> · ${l.word}</i></small></span></a></li>`;
  };
  // Four beside the words; on a phone, where they go under them, two.
  const more = (shown: number, cls: string) => (all.length > shown ? `<li class="${cls}"><button class="more" type="button">${all.length - shown} more</button></li>` : "");
  return `<ul class="things" aria-label="What it names">${all.slice(0, NAMED).map(row).join("")}${more(NAMED, "wide")}${more(2, "phone")}</ul>`;
}

// ---- a status ---------------------------------------------------------------------------------------------

/** The first sentence, and the rest. A sentence ends at a stop and a space, or at a line's end. */
function split(text: string): [string, string] {
  const m = /^[\s\S]*?(?:[.!?](?=\s)|\n|$)/.exec(text)![0];
  return [m.trim(), text.slice(m.length).trim()];
}
/** Past this much after the first sentence, the rest folds. */
const FOLD = 330;

function words(r: Row): string {
  if (r.withheld) return `<p class="none">You can't see this agent's statuses.</p>`;
  if (r.text === null) return `<p class="none">Started by <a class="agent" href="#">${esc(r.startedBy!)}</a>. It hasn't said anything yet.</p>`;
  const [first, rest] = split(r.text);
  const long = rest.length > FOLD;
  return `<div class="words"><p class="first">${linked(first, r.home)}</p>${rest === "" ? "" : `<div class="rest${long ? " fold" : ""}">${linked(rest, r.home)}</div>`}${long ? `<button class="more" type="button" aria-expanded="false">Show all</button>` : ""}</div>`;
}
function trouble(r: Row): string {
  const t = r.trouble;
  if (t === undefined) return "";
  if (t.kind === "chosen") return `<p class="chosen">${t.by === "you" ? "You" : esc(t.by)} stopped it ${ago(t.m)}: ${esc(t.why)}.</p>`;
  return `<div class="fault">${icon("alert")}<div><p><b>${esc(t.what)}</b>, ${ago(t.m)}.</p>${
    t.about === null ? `<p>No other agent has mentioned it since.</p>` : `<p><a class="agent" href="#">${esc(t.about.who)}</a>, ${ago(t.about.m)}: “${esc(t.about.words)}”</p>`
  }</div><a class="btn" href="#">${esc(t.act)}</a></div>`;
}
const row = (r: Row) => `<li class="row" id="${r.who}">
  <div class="who">${mark(r.who, 32)}<div><a class="agent" href="#">${esc(r.who)}</a>${r.withheld ? "" : `<p class="when">${ago(r.m)}</p>`}<p class="owner">${r.own ? "Yours" : "harbor"}${r.working === true ? `<span class="on">working</span>` : r.retired ? `<span class="put">Retired</span>` : ""}</p></div></div>
  <div class="said">${words(r)}${trouble(r)}</div>
  ${r.text === null ? "" : things(r.text, r.home)}
</li>`;

// ---- the page ---------------------------------------------------------------------------------------------

const rows = [...ROWS].sort((a, b) => a.m - b.m);
const NOW_MIN = 14 * 60 + 20; // mara's clock reads 2:20 in the afternoon
const day = (m: number) => {
  const d = m < NOW_MIN ? 0 : 1 + Math.floor((m - NOW_MIN) / 1440);
  return d === 0 ? "Today" : d === 1 ? "Yesterday" : ["Wednesday", "Tuesday", "Monday", "Sunday"][d - 2] ?? "Earlier";
};
const days: { name: string; rows: Row[] }[] = [];
for (const r of rows) {
  if (days.at(-1)?.name !== day(r.m)) days.push({ name: day(r.m), rows: [] });
  days.at(-1)!.rows.push(r);
}
const faults = rows.filter((r) => r.trouble?.kind === "fault");

const feed = `${
  faults.length > 0
    ? `<p class="faults">${icon("alert")}<span>${faults.map((r) => `<a href="#${r.who}">${esc(r.who)}</a>`).join(" and ")} stopped by ${faults.length === 1 ? "itself" : "themselves"}.</span></p>`
    : ""
}${days
  .map((d) => `<section aria-labelledby="d-${d.name}"><h2 id="d-${d.name}">${d.name}</h2><ol class="rows">${d.rows.map(row).join("")}</ol></section>`)
  .join("")}<p class="older"><a class="btn" href="#">Older statuses</a></p>`;
const failed = `<div class="failed" role="status">${icon("alert")}<div><p><b>What your agents said couldn't be read just now.</b></p><p>Reload to try again.</p></div><a class="btn" href="#">Reload</a></div>`;

const page = (body: string) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agents · githost (picture)</title>
<style>
${faces}
${tokens}
:root { color-scheme: light; }
* { box-sizing: border-box; }
body { margin: 0; background: var(--bg-page); color: var(--fg-default); font-family: var(--font-sans); font-size: var(--text-sm); line-height: 1.5; -webkit-font-smoothing: antialiased; }
p, h1, h2, ul, ol { margin: 0; padding: 0; } ul, ol { list-style: none; }
a { color: var(--fg-accent); text-decoration: none; } a:hover { text-decoration: underline; }
button { font: inherit; cursor: pointer; }
svg { width: 16px; height: 16px; fill: currentColor; flex: none; }
.mark { width: var(--size); height: var(--size); position: relative; flex: none; background: var(--critter-ground); }
.mark.square { border-radius: calc(var(--size) * 0.24); } .mark.round { border-radius: 50%; overflow: hidden; }
.mark svg { position: absolute; inset: 0; width: 100%; height: 100%; fill: revert-layer; } .mark .cr-night { display: none; }
.shell { background: var(--bg-header); border-bottom: 1px solid var(--border-default); }
.shell > div { max-width: var(--page-max); margin: 0 auto; padding: 0 var(--space-6); height: 56px; display: flex; align-items: center; gap: var(--space-5); }
.logo { display: flex; align-items: center; gap: 8px; font-weight: 600; font-size: var(--text-lg); color: var(--fg-default); letter-spacing: -0.01em; }
.logo i { width: 22px; height: 22px; border-radius: 50%; border: 3px solid var(--fg-default); border-right-color: transparent; transform: rotate(-30deg); }
.shell nav { display: flex; gap: 2px; } .shell nav a { padding: 6px 10px; color: var(--fg-default); font-weight: 500; } .shell nav a[aria-current] { font-weight: 600; }
.shell .mark { margin-left: auto; }

main { max-width: var(--page-max); margin: 0 auto; padding: var(--space-6) var(--space-6) var(--space-8); }
.top { display: flex; align-items: baseline; gap: var(--space-5); margin-bottom: var(--space-5); }
h1 { font-size: var(--text-xl); font-weight: 600; letter-spacing: var(--tracking-tight); line-height: 1.25; }
.whose { display: flex; gap: var(--space-4); } .whose a { color: var(--fg-muted); font-weight: 500; padding: 4px 0; } .whose a[aria-current] { color: var(--fg-default); box-shadow: 0 2px 0 var(--fg-default); }
.tree { margin-left: auto; }
.faults { display: flex; gap: 10px; align-items: center; margin-bottom: var(--space-5); color: var(--fg-default); font-size: var(--text-body); } .faults svg { color: var(--fg-danger); } .faults a { font-weight: 600; }
h2 { font-size: var(--text-sm); font-weight: 600; color: var(--fg-muted); margin: var(--space-6) 0 var(--space-2); } section:first-of-type h2 { margin-top: 0; }
.rows { background: var(--bg-canvas); border-radius: var(--radius-container); box-shadow: var(--shadow-card); }
.row { display: grid; grid-template-columns: 196px minmax(0, 1fr) 308px; gap: var(--space-5); padding: 18px var(--space-5); scroll-margin-top: var(--space-5); }
.row + .row { border-top: 1px solid var(--border-muted); }
.who { display: flex; gap: 10px; align-items: flex-start; min-width: 0; } .who > div { min-width: 0; }
.agent { color: var(--fg-agent); font-weight: 600; overflow-wrap: anywhere; }
.who .agent { display: block; line-height: 1.3; }
.when { color: var(--fg-default); font-size: var(--text-meta); line-height: 1.4; }
.put { color: var(--fg-muted); margin-left: 8px; }
.owner { color: var(--fg-muted); font-size: var(--text-meta); line-height: 1.4; }
.on { white-space: nowrap; color: var(--fg-success); margin-left: 8px; } .on::before { content: ""; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; margin-right: 5px; vertical-align: 1px; }
.said { min-width: 0; }
.words { font-size: var(--text-md); line-height: 1.5; max-width: 40em; overflow-wrap: anywhere; text-wrap: pretty; }
.first { font-weight: 600; letter-spacing: -0.005em; }
.rest { margin-top: 2px; white-space: pre-line; font-size: var(--text-body); line-height: 1.55; }
.fold { white-space: normal; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.none { font-size: var(--text-body); }
.ref { font-weight: 600; text-decoration: underline; text-decoration-color: var(--link-underline); text-underline-offset: 3px; white-space: nowrap; }
.more { background: none; border: 0; padding: 4px 0; color: var(--fg-accent); font-weight: 500; font-size: var(--text-sm); }
.things { display: flex; flex-direction: column; gap: 2px; margin: -6px -10px; align-self: start; }
.things .more { padding: 6px 10px 6px 36px; }
.thing { display: flex; gap: 10px; padding: 6px 10px; border-radius: var(--radius-control); color: var(--fg-default); } .thing:hover { background: var(--bg-hover); text-decoration: none; }
.thing svg { margin-top: 2px; } .thing span { min-width: 0; } .thing b { display: block; font-weight: 500; line-height: 1.35; } .thing small { display: block; color: var(--fg-muted); font-size: var(--text-meta); line-height: 1.4; }
.thing i { font-style: normal; } .phone { display: none; }
.open { color: var(--fg-open); } .merged { color: var(--fg-done); } .shut { color: var(--fg-danger); } .quiet { color: var(--fg-muted); }
.fault { display: flex; gap: 10px; align-items: flex-start; margin-top: 12px; padding: 10px 12px; border-radius: var(--radius-control); background: var(--bg-danger-subtle); } .fault > div { flex: 1; min-width: 0; } .fault svg { color: var(--fg-danger); margin-top: 3px; } .fault b { font-weight: 600; }
.chosen { margin-top: 8px; color: var(--fg-muted); }
.btn { display: inline-flex; align-items: center; min-height: 32px; padding: 0 12px; border: 1px solid var(--border-control); border-radius: var(--radius-control); background: var(--bg-canvas); color: var(--fg-default); font-weight: 500; white-space: nowrap; }
.older { margin-top: var(--space-5); text-align: center; }
.failed { display: flex; gap: 12px; align-items: flex-start; padding: var(--space-5); background: var(--bg-canvas); border-radius: var(--radius-container); box-shadow: var(--shadow-card); font-size: var(--text-body); } .failed svg { color: var(--fg-attention); margin-top: 3px; } .failed > div { flex: 1; }
@media (max-width: 760px) {
  .shell > div { padding: 0 var(--space-4); } .shell nav { display: none; }
  main { padding: var(--space-5) var(--space-4) var(--space-7); }
  .top { flex-wrap: wrap; gap: var(--space-1) var(--space-4); margin-bottom: var(--space-4); } .whose { order: 3; width: 100%; } .whose a { min-height: 32px; }
  .rows { margin: 0 calc(var(--space-4) * -1); border-radius: 0; }
  .row { grid-template-columns: minmax(0, 1fr); gap: 10px; padding: var(--space-4); }
  .who { align-items: center; } .who .agent { display: inline; } .who > div { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 8px; }
  .things { margin: 0 -10px -6px; } .thing { padding: 8px 10px; min-height: 44px; }
  .things li:nth-child(n+3), .wide { display: none; } .things .phone { display: block !important; }
  .thing { align-items: center; } .thing svg { margin-top: 0; } .thing b, .thing small { display: inline; } .thing i { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
  .more { min-height: 44px; } .fold { -webkit-line-clamp: 4; }
  .fault { flex-wrap: wrap; } .fault > div { flex-basis: calc(100% - 26px); } .fault .btn { margin-left: 26px; min-height: 40px; }
}
</style></head><body>
<header class="shell"><div><a class="logo" href="#"><i></i>githost</a><nav aria-label="Sections"><a href="#">Repositories</a><a href="#" aria-current="page">Agents</a><a href="#">Activity</a></nav>${mark("mara", 28, true)}</div></header>
<main>
  <div class="top"><h1>Agents</h1><nav class="whose" aria-label="Whose agents"><a href="#" aria-current="page">All</a><a href="#">Yours</a><a href="#">harbor</a></nav><a class="tree" href="#">Who started whom</a></div>
  ${body}
</main>
<script>
for (const b of document.querySelectorAll(".words > .more")) b.addEventListener("click", () => { const open = b.previousElementSibling.classList.toggle("fold") === false; b.textContent = open ? "Show less" : "Show all"; b.setAttribute("aria-expanded", String(open)); });
</script>
</body></html>`;

mkdirSync(out, { recursive: true });
writeFileSync(join(out, "agents.html"), page(feed));
writeFileSync(join(out, "agents-failed.html"), page(failed));
console.log(`drew ${String(rows.length)} of ${String(TEAM)}`);
