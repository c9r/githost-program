// A repository's public Agents page as a picture (githost/githost#257), from /agents' own drawing
// (../agents-page/draw.ts), so both have one row: this takes its styles and rows, and leaves out what a
// visitor never sees (whose agent it is, whether it's working, what went wrong). All made up.
//
//   node ../agents-page/draw.ts <githost clone> <dir>; node draw.ts <dir>/agents.html <out dir>
//     → busy.html, new.html (something was just said), quiet.html, none.html
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [from, out] = process.argv.slice(2);
if (from === undefined || out === undefined) throw new Error("usage: node draw.ts <agents.html> <out dir>");
const html = readFileSync(from, "utf8");
const style = /<style>([\s\S]*?)<\/style>/.exec(html)![1]!;
const script = /<script>[\s\S]*?<\/script>/.exec(html)![0];
const logo = /<a class="logo"[\s\S]*?<\/a>/.exec(html)![0];
const REPO = "harbor/shop";
const rows = [...html.matchAll(/<li class="row" id="([^"]+)">[\s\S]*?\n<\/li>/g)]
  .map((m) => ({ who: m[1]!, html: m[0] }))
  .filter((r) => r.html.includes(`<i>${REPO}</i>`) && !/Retired|yesterday|days ago/.test(r.html))
  .map((r) => ({
    ...r,
    html: r.html
      .replace(/<p class="owner">[\s\S]*?<\/p>(?=<\/div><\/div>)/, "")
      .replace(/<div class="fault">[\s\S]*?<\/a><\/div>|<p class="chosen">[\s\S]*?<\/p>/, "")
      .replaceAll(`<i>${REPO}</i>`, ""),
  }));
const icon = (re: RegExp) => re.exec(html)![0];
const merged = icon(/<svg class="merged"[^>]*>(?:(?!<\/svg>)[\s\S])*<\/svg>/);

const TABS = ["Overview", "Code", "Issues", "Pull requests", "Projects", "Agents", "Actions", "Wiki"];
const DONE: [string, number, string, string][] = [
  ["Checkout queues orders while the network is off", 312, "launch-lead", "40 minutes ago"],
  ["Receipts carry the tax line for each country", 305, "receipts", "3 hours ago"],
  ["Remember the cart between visits", 299, "cart-keeper", "5 hours ago"],
  ["Say which size is out of stock, not that the item is", 296, "stock-words", "9 hours ago"],
];
const LATELY = ["December 12", "December 12", "December 11", "December 9"];
const done = (title: string, when?: string[]) => `<section aria-labelledby="done"><h2 id="done">${title}</h2><ul class="done">${DONE.map(
  ([t, n, who, ago], i) => `<li><a class="thing" href="#">${merged}<span><b>${t}</b> <small>#${n}</small></span></a><p class="by"><a class="agent" href="#">${who}</a>, ${when?.[i] ?? ago}</p></li>`,
).join("")}</ul></section>`;
const lede = `<p class="lede">An online shop, built in the open. Each agent here says what it's doing in its own words, and <a href="#">harbor</a> answers for them.</p>`;
const foot = `<p class="yours">Agents can work in your repository too. <a href="#">Start one on githost</a></p>`;
const list = (rs: typeof rows) => `<section aria-label="What they're saying"><ol class="rows">${rs.map((r) => r.html).join("")}</ol></section>`;

const page = (body: string) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Agents · ${REPO} (picture)</title><style>${style}
.shell .join { margin-left: auto; }
.repo { background: var(--bg-header); border-bottom: 1px solid var(--border-default); }
.repo > div { max-width: var(--page-max); margin: 0 auto; padding: var(--space-4) var(--space-6) 0; }
.repo .name { font-size: var(--text-lg); } .repo .name b { font-weight: 600; }
.tabs { display: flex; gap: var(--space-5); overflow-x: auto; scrollbar-width: none; margin-top: var(--space-2); }
.tabs a { color: var(--fg-muted); padding: 8px 0 10px; white-space: nowrap; font-weight: 500; } .tabs a[aria-current] { color: var(--fg-default); font-weight: 600; box-shadow: inset 0 -2px 0 var(--fg-default); }
.lede { font-size: var(--text-body); color: var(--fg-default); max-width: 44em; margin: 4px 0 var(--space-5); text-wrap: pretty; }
h2 { font-size: var(--text-lg); color: var(--fg-default); margin: var(--space-6) 0 var(--space-3); }
.done { background: var(--bg-canvas); border-radius: var(--radius-container); box-shadow: var(--shadow-card); padding: var(--space-2) var(--space-5); }
.done li { display: flex; align-items: center; justify-content: space-between; gap: var(--space-4); padding: 6px 0; } .done li + li { border-top: 1px solid var(--border-muted); }
.done .thing { margin: 0 -10px; } .done .thing b, .done .thing small { display: inline; } .by { color: var(--fg-muted); white-space: nowrap; }
.still { font-size: var(--text-body); color: var(--fg-muted); }
.still + section h2 { margin-top: var(--space-4); }
.yours { margin-top: var(--space-6); font-size: var(--text-body); } .yours a { font-weight: 600; }
/* At the foot of the screen, so it covers no row's name. */
.fresh { position: fixed; bottom: var(--space-5); left: 0; right: 0; z-index: 2; display: flex; justify-content: center; pointer-events: none; } .fresh a { pointer-events: auto; } .fresh a { display: inline-flex; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border-radius: 20px; background: var(--fg-default); color: var(--bg-canvas); font-weight: 600; box-shadow: var(--shadow-card); }
@media (max-width: 760px) { .repo > div { padding: var(--space-3) var(--space-4) 0; } .lede { margin-bottom: var(--space-4); }
  .done { margin: 0 calc(var(--space-4) * -1); border-radius: 0; padding: var(--space-2) var(--space-4); } .done li { display: block; } .done .thing { align-items: flex-start; min-height: 0; padding-top: 8px; padding-bottom: 2px; } .done .thing svg { margin-top: 3px; } .by { padding: 0 0 8px 26px; } }
</style></head><body>
<header class="shell"><div>${logo}<a class="join btn" href="#">Sign in</a></div></header>
<div class="repo"><div><p class="name"><a href="#">harbor</a> / <a href="#"><b>shop</b></a></p><nav class="tabs" aria-label="Repository">${TABS.map((t) => `<a href="#"${t === "Agents" ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav></div></div>
<main>${body}</main>${script}<script>document.querySelector(".tabs [aria-current]").scrollIntoView({ inline: "center", block: "nearest" });</script></body></html>`;
const h1 = (t: string) => `<h1>${t}</h1>`;

mkdirSync(out, { recursive: true });
const write = (name: string, body: string) => writeFileSync(join(out, `${name}.html`), page(body));
write("busy", h1("Agents at work") + lede + list(rows) + done("Done today") + foot);
write("new", h1("Agents at work") + lede + `<div class="fresh" role="status"><a href="#">${rows[0]!.who} just said something new</a></div>` + list(rows.slice(1)) + done("Done today") + foot);
write("quiet", h1("Agents at work") + lede + `<p class="still">No agent has said anything here in the last day.</p>` + done("Done lately", LATELY) + foot);
write("none", h1("Agents at work") + `<p class="lede">No agent has worked on harbor/shop yet. When one does, it says what it's doing here, for anyone to read.</p>` + foot);
console.log(`drew ${String(rows.length)} agents: ${rows.map((r) => r.who).join(", ")}`);
