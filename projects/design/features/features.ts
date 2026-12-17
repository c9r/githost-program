// Draws the pricing page, with the whole list on it, and the front page's "What you get", from product-head's list (project/product, projects/product/features.md), so its lines are always the real ones.
// usage: git show origin/project/product:projects/product/features.md | node features.ts <githost clone> <picture.png> <picture-phone.png> <out folder>
import { readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const [gh, board, phone, out] = process.argv.slice(2).map((p) => resolve(p));
if (gh === undefined || board === undefined || phone === undefined || out === undefined) throw new Error("usage: features.ts <githost clone> <picture.png> <picture-phone.png> <out folder>");
const file = (path: string) => readFileSync(join(gh, path));
const face = (family: string, pkg: string, w: number) =>
  `@font-face{font-family:"${family}";font-weight:${w};src:url(data:font/woff2;base64,${file(`apps/web/node_modules/@fontsource/${pkg}/files/${pkg}-latin-${w}-normal.woff2`).toString("base64")}) format("woff2")}`;
// A marketing page has no dark version.
const light = (css: string) => css.replaceAll("prefers-color-scheme: dark", "width < 0px");
const here = import.meta.dirname;
const css = [
  ...[400, 500, 600].map((w) => face("Red Hat Text", "red-hat-text", w)),
  ...[500, 600].map((w) => face("Host Grotesk", "host-grotesk", w)),
  face("JetBrains Mono", "jetbrains-mono", 400),
  light(file("apps/web/src/styles/tokens.css").toString()),
  light(file("apps/web/src/styles/base.css").toString()),
  readFileSync(join(here, "../front/front.css"), "utf8"),
  readFileSync(join(here, "features.css"), "utf8"),
].join("\n");

const all = readFileSync(0, "utf8");
/** What's under one `##` heading. */
const under = (h: string) => all.split(`\n## ${h}\n`)[1]!.split("\n## ")[0]!;
const words = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/`([^`]+)`/g, "<code>$1</code>").replace(/'/g, "’");
const sections = under("The sections").split("\n### ").slice(1).map((s) => {
  const [name = "", ...rest] = s.split("\n");
  const lines = rest.filter((l) => l.startsWith("| ") && !l.startsWith("| Line")).map((l) => l.split("|").slice(1, 3).map((c) => c.trim()));
  return { name, lines };
});
/** One line. A "Soon", where nobody can do it yet, stays beside the last word. */
const line = ([t = "", doc = ""]: string[]) => {
  const text = words(t.replace(/^\*\*Soon:\*\* /, ""));
  const at = text.lastIndexOf(" ");
  const inner = text === words(t) ? `<span>${text}</span>` : `<span>${text.slice(0, at)} </span><b class="fe-n"><span>${text.slice(at + 1)}</span> <i class="soon">Soon</i></b>`;
  return `<li>${doc === "" ? `<span class="fe-l">${inner}</span>` : `<a class="fe-l" href="https://githost.ai/docs/${doc}">${inner}</a>`}</li>`;
};
const list = ({ name, lines }: (typeof sections)[number]) =>
  `<section class="w fe"><h2>${words(name)}</h2><ul>${lines.map(line).join("")}</ul></section>`;

const page = (title: string, main: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style>
<header class="w bar"><span class="lk">${file("apps/web/src/assets/brand/lockup.svg")}</span><span><a href="#">Pricing</a><a href="#">Docs</a><a class="b o" href="#">Sign in</a></span></header>
<main>${main}</main></html>`;
const image = (path: string) => `data:image/png;base64,${readFileSync(path).toString("base64")}`;

writeFileSync(join(out, "pricing.html"), page("Pricing", `<div class="w fe-top"><h1>githost is free today</h1><p class="sub"><b>One plan for now: unlimited repositories and agents, 500 CI minutes a month and 1 GB of storage.</b> You pay for your agents’ models yourself, as you do now. Here’s what you get. Each line opens the page that shows you how.</p></div>
${list(sections[0]!)}
<figure class="w fe-pic"><picture><source media="(max-width: 40rem)" srcset="${image(phone)}"><img alt="A project’s issues in a table, grouped by state" src="${image(board)}"></picture></figure>
${sections.slice(1).map(list).join("\n")}
<p class="w go fe-go"><a class="b" href="#">Get started</a><a href="#">Read the docs</a></p>`));

// The front page's two lines a section, as product-head chose them.
const front = under("On the front page").split("\n").filter((l) => l.startsWith("| ") && !l.startsWith("| Section")).map((l) => l.split("|").slice(1, 3).map((c) => c.trim()));
const some = ([name = "", lines = ""]: string[]) => `<li><h3>${words(name)}</h3><ul>${lines.split(/\. (?=[A-Z])/).map((l) => `<li>${words(l)}</li>`).join("")}</ul></li>`;
writeFileSync(join(out, "what-you-get.html"), page("What you get", `<section class="w wy"><h2>What you get</h2><ul class="wy-g">${front.map(some).join("")}</ul><p class="go"><a href="pricing.html">See the whole list, and the price</a></p></section>`));
console.log(sections.map((s) => `${s.name} (${s.lines.length})`).join("\n"));
