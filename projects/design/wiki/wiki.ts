// Draws githost's wiki (program#395) whole, as pages that open on their own: githost.ai's served CSS
// (live/githost.css), its real header markup (live/), its icons and critters, and this program's own
// pages as they'd read in githost/githost's wiki (material/).
// usage: node wiki.ts <githost clone> <dir holding node_modules/marked> <outdir>
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";

const [gh, tools, out] = process.argv.slice(2).map((p) => resolve(p));
if (gh === undefined || tools === undefined || out === undefined) throw new Error("usage: node wiki.ts <githost clone> <tools dir> <outdir>");
const here = import.meta.dirname;
const { marked } = createRequire(join(tools, "package.json"))("marked") as typeof import("marked");
const web = join(gh, "apps/web");
const { individual } = (await import(join(web, "src/lib/critters/colony.ts"))) as {
  individual: (name: string, kind: "person" | "agent", mode: "day" | "night", size: number, o: object) => string;
};
const { ICONS } = (await import(join(web, "src/components/icons.ts"))) as { ICONS: Record<string, string> };

// ── The pieces githost already has.
export const icon = (name: string, size = 16, cls = "") =>
  `<svg class="octicon ${cls}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true" focusable="false">${ICONS[name] ?? WIKI_ICONS[name] ?? ""}</svg>`;
/** Icons githost doesn't have yet: the wiki tab's (octicon "note"-like pages, drawn here). */
const WIKI_ICONS: Record<string, string> = {
  pages: `<path d="M3.75 0h6.5c.966 0 1.75.784 1.75 1.75v10.5A1.75 1.75 0 0 1 10.25 14h-6.5A1.75 1.75 0 0 1 2 12.25V1.75C2 .784 2.784 0 3.75 0Zm0 1.5a.25.25 0 0 0-.25.25v10.5c0 .138.112.25.25.25h6.5a.25.25 0 0 0 .25-.25V1.75a.25.25 0 0 0-.25-.25ZM13.25 3a.75.75 0 0 1 .75.75v10.5A1.75 1.75 0 0 1 12.25 16h-6.5a.75.75 0 0 1 0-1.5h6.5a.25.25 0 0 0 .25-.25V3.75a.75.75 0 0 1 .75-.75ZM4.75 4h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5Zm0 3h4.5a.75.75 0 0 1 0 1.5h-4.5a.75.75 0 0 1 0-1.5Zm0 3h2.5a.75.75 0 0 1 0 1.5h-2.5a.75.75 0 0 1 0-1.5Z"/>`,
};
let seq = 0;
/** An account's critter, as IdentityMark draws it (both moods; CSS shows the page's). */
export const mark = (login: string, size = 20) => {
  const person = !login.includes("/");
  const id = `w${seq++}`;
  const draw = (mode: "day" | "night") =>
    individual(login, person ? "person" : "agent", mode, size, { ground: "none", shape: person ? "round" : "slab", glow: false, id: id + mode[0] }).replace("<svg ", `<svg class="cr-${mode}" `);
  return `<span class="mark critter ${person ? "round" : "square"}" style="--size:${size}px" aria-hidden="true">${draw("day")}${draw("night")}<span class="critter-l">${login.split("/").at(-1)!.slice(0, 1)}</span></span>`;
};
const font = (fam: string, w: number) => readFileSync(join(web, `node_modules/@fontsource/${fam}/files/${fam}-latin-${w}-normal.woff2`)).toString("base64");
const css =
  [400, 500, 600].map((w) => `@font-face{font-family:"Red Hat Text";font-weight:${w};src:url(data:font/woff2;base64,${font("red-hat-text", w)}) format("woff2")}`).join("\n") +
  [400, 500].map((w) => `@font-face{font-family:"JetBrains Mono";font-weight:${w};src:url(data:font/woff2;base64,${font("jetbrains-mono", w)}) format("woff2")}`).join("\n") +
  readFileSync(join(here, "live/githost.css"), "utf8") +
  readFileSync(join(here, "wiki.css"), "utf8");
const brand = readFileSync(join(here, "live/brand.html"), "utf8").replace('aria-label="githost"', 'aria-label="githost, Home"');

/** The signed-in header, as AppHeader draws it inside a repository: search scoped to it. c9r is reading. */
const header = (q = "") => `<header class="app-header"><div class="app-header-inner">
<button type="button" class="icon-btn drawer-btn" aria-label="Open navigation">${icon("three-bars")}</button>
${brand}
<span class="section-title">Repositories</span>
<nav class="sections" aria-label="Main"><ul>${["Home", "Repositories", "Agents", "Activity"].map((s) => `<li><a href="#" ${s === "Repositories" ? 'aria-current="page"' : ""}><span class="section-label" data-text="${s}">${s}</span></a></li>`).join("")}</ul></nav>
<div class="app-header-tools">
<form class="search scoped" role="search" aria-label="Site" style="--scope-ch:7">${icon("search", 16, "search-icon")}<label class="search-scope"><input type="checkbox" checked aria-label="Search only in githost/githost"><span class="search-scope-name">githost</span>${icon("x", 12)}</label><input type="search" value="${q}" placeholder="Search githost" aria-label="Search"><kbd class="search-key" aria-hidden="true">/</kbd></form>
<a class="icon-btn search-link" href="#" aria-label="Search githost/githost">${icon("search")}</a>
<div class="header-account">
<span class="menu create-menu"><button type="button" class="menu-btn icon-btn has-caret" aria-label="Create new…">${icon("plus")}${icon("triangle-down", 16, "caret")}</button></span>
<a class="icon-btn notif" href="#" aria-label="Notifications, 2 unread">${icon("bell")}<span class="notif-dot" aria-hidden="true"></span></a>
<span class="menu avatar-menu"><button type="button" class="menu-btn avatar-btn" aria-label="Account: c9r">${mark("c9r", 24)}</button></span>
</div></div></div></header>`;

/** The repository's header, as githost.ai serves it, with the Wiki tab after Actions. */
const repoHeader = (current: "wiki" | "code") => {
  let h = readFileSync(join(here, "live/repo-header.html"), "utf8").replace(/ aria-current="page"/g, "");
  const tab = `<li><a href="#"${current === "wiki" ? ' aria-current="page"' : ""}>${icon("pages")}<span class="underline-nav-label" data-text="Wiki">Wiki</span></a></li>`;
  h = h.replace(/(<\/li>)(<\/ul><\/nav>)/, `$1${tab}$2`);
  if (current === "code") h = h.replace('href="/githost/githost/tree"', 'href="/githost/githost/tree" aria-current="page"');
  return h;
};

// ── The wiki: its pages, its links, its sidebar.
type Page = { key: string; title: string; section?: string };
const PAGES = new Map<string, Page>();
const sidebarMd = readFileSync(join(here, "material/_Sidebar.md"), "utf8");
for (const m of sidebarMd.matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)) {
  const key = m[1]!;
  const [sec, name] = key.includes("/") ? key.split("/") : [undefined, key];
  PAGES.set(key, { key, title: m[2] ?? name!, section: sec && sec[0]!.toUpperCase() + sec.slice(1) });
}
// Pages that are written but not in the sidebar.
for (const key of ["Notes", "lessons/Lead", "design/Walk", "product/Terms", "platform/Packs"]) PAGES.set(key, { key, title: key.split("/").at(-1)!, section: key.includes("/") ? key[0]!.toUpperCase() + key.slice(1, key.indexOf("/")) : undefined });
/** `[[Page]]` and `[[Page|words]]`: a page that's written links to it; one that isn't yet is a quiet link that starts it. */
const links = (md: string) =>
  md.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, key: string, text?: string) => {
    const words = text ?? key.split("/").at(-1)!;
    return PAGES.has(key) ? `<a class="wk-link" href="#">${words}</a>` : `<a class="wk-link wk-new" href="#" title="Not written yet: start it">${words}</a>`;
  });
const slug = (s: string) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/&[a-z#0-9]+;/g, "").replace(/[^a-z0-9 -]/g, "").trim().replace(/ +/g, "-");
/** Markdown as githost renders it, h1 out (the page header shows it), headings with GitHub's ids. */
const render = (md: string) => {
  let html = marked.parse(links(md).replace(/(^|[\s(])#(\d+)\b/g, '$1<a href="#">#$2</a>'), { async: false }) as string;
  const h1 = /<h1>(.*?)<\/h1>\n?/.exec(html);
  html = html.replace(/<h1>.*?<\/h1>\n?/, "");
  const heads: { level: number; text: string; id: string }[] = [];
  html = html.replace(/<h([2-4])>(.*?)<\/h\1>/g, (_, l: string, t: string) => {
    const id = `user-content-${slug(t)}`;
    heads.push({ level: Number(l), text: t.replace(/<[^>]+>/g, ""), id });
    return `<h${l} id="${id}">${t}</h${l}>`;
  });
  return { title: h1?.[1], html, heads };
};

/** The sidebar, from _Sidebar.md: its headings are the groups, its links the pages, a nested list a section that opens. */
const sidebarNav = (current: string, id: string) => {
  const lines = sidebarMd.split("\n");
  let html = `<nav class="docs-nav wk-nav" aria-label="${id === "side" ? "Wiki" : "Wiki pages"}">`;
  let open = false; // inside a <ul>
  let parent: { key: string; title: string; kids: string[] } | null = null;
  const item = (key: string, title: string) => `<li><a href="#"${key === current ? ' aria-current="page"' : ""}>${title}</a></li>`;
  const flush = () => {
    if (parent === null) return;
    const p = parent;
    parent = null;
    if (p.kids.length === 0) {
      html += item(p.key, p.title);
      return;
    }
    const inside = p.key === current || p.kids.some((k) => k.includes('aria-current'));
    html += `<li><details class="wk-fold"${inside ? " open" : ""}><summary><a href="#"${p.key === current ? ' aria-current="page"' : ""}>${p.title}</a></summary><ul>${p.kids.join("")}</ul></details></li>`;
  };
  for (const line of lines) {
    const head = /^###\s+(.*)$/.exec(line);
    const top = /^- \[\[([^\]|]+)(?:\|([^\]]+))?\]\]/.exec(line);
    const kid = /^\s+- \[\[([^\]|]+)(?:\|([^\]]+))?\]\]/.exec(line);
    if (head) {
      flush();
      if (open) html += "</ul></div>";
      html += `<div class="docs-nav-group"><h2 id="${id}-${slug(head[1]!)}">${head[1]}</h2><ul>`;
      open = true;
    } else if (top) {
      flush();
      if (!open) {
        html += `<div class="docs-nav-group wk-first"><ul>`;
        open = true;
      }
      parent = { key: top[1]!, title: top[2] ?? top[1]!, kids: [] };
    } else if (kid && parent) {
      parent.kids.push(item(kid[1]!, kid[2] ?? kid[1]!));
    }
  }
  flush();
  if (open) html += "</ul></div>";
  return html + "</nav>";
};
const wikiSearch = (id: string) =>
  `<form class="docs-search" role="search" aria-label="Search the wiki"><label class="sr-only" for="${id}">Search the wiki</label><input class="input" id="${id}" type="search" placeholder="Search the wiki" autocomplete="off"></form>`;
const sideFoot = `<ul class="wk-sidefoot">
<li><a href="#">${icon("plus")}New page</a></li>
<li><a href="#">${icon("history")}Recent edits</a></li>
<li><a href="#">${icon("list-unordered")}All 214 pages</a></li>
</ul>`;

/** The outline, githost's own (Outline.astro), beside the page where there's room. */
const outline = (heads: { level: number; text: string; id: string }[]) => {
  type B = { h: (typeof heads)[number]; kids: B[] };
  const top: B[] = [];
  const path: B[] = [];
  for (const h of heads) {
    while (path.length > 0 && path.at(-1)!.h.level >= h.level) path.pop();
    const b: B = { h, kids: [] };
    (path.at(-1)?.kids ?? top).push(b);
    path.push(b);
  }
  const list = (bs: B[], cls = ""): string => `<ol class="outline-list${cls}">${bs.map((b) => `<li><a href="#${b.h.id}">${b.h.text}</a>${b.kids.length ? list(b.kids) : ""}</li>`).join("")}</ol>`;
  return `<nav id="wk-outline" class="outline pop-panel align-end" popover="auto" aria-labelledby="wk-outline-h" style="position-anchor: --wk-outline" data-outline><div class="outline-head"><h2 id="wk-outline-h">On this page</h2><button type="button" class="btn btn-sm btn-invisible outline-x" aria-label="Close">${icon("x")}</button></div>${list(top)}</nav>`;
};

const doc = (title: string, body: string, note: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title><style>${css}</style>
<body>${body}<aside class="wk-note">${note}</aside><script>for (const n of document.querySelectorAll(".repo-tabs .underline-nav")) { const c = n.querySelector("[aria-current]"); if (c) n.scrollLeft = c.offsetLeft - 16; }</script></body></html>`;

/** A wiki page as it reads: the sidebar, the page, its outline. */
const reading = (o: { key: string; md: string; edited: { by: string; when: string; edits: number; authors: number }; prev?: string; next?: string; pagesOpen?: boolean; note: string }) => {
  const r = render(o.md);
  const p = PAGES.get(o.key)!;
  const title = r.title && o.key === "Home" ? r.title : p.title === "Charter" ? "Home" : (r.title ?? p.title);
  const outlined = r.heads.length >= 3;
  const crumb = p.section ? `<p class="wk-crumb"><a href="#">${p.section}</a></p>` : "";
  const file = `${o.key}.md`;
  return doc(
    `${title}${p.section ? ` · ${p.section}` : ""} · githost/githost wiki`,
    `${header()}<main id="main">${repoHeader("wiki")}<div class="page wk">
<div class="docs">
  <aside class="docs-side">${wikiSearch("wk-q")}${sidebarNav(o.key, "side")}${sideFoot}</aside>
  <details class="docs-contents"${o.pagesOpen ? " open" : ""}><summary>${icon("pages")}Pages</summary>${wikiSearch("wk-q-phone")}${sidebarNav(o.key, "phone")}${sideFoot}</details>
  <div class="with-outline"><div class="outline-grid">
  <article class="docs-main">
    <div class="docs-head wk-head">
      ${crumb}
      <div class="page-header"><div class="page-header-title"><h1>${title}</h1></div>
        <div class="page-header-actions">
          <a class="btn btn-sm" href="#">${icon("pencil")}<span>Edit</span></a>
          ${outlined ? `<button type="button" class="btn btn-sm outline-btn outline-btn-icon outline-btn-narrow" aria-label="On this page">${icon("list-unordered")}</button>` : ""}
        </div>
      </div>
      <p class="wk-by">${mark(o.edited.by, 20)}<span><a class="wk-who" href="#">${o.edited.by.split("/")[1] ?? o.edited.by}</a> edited this <time>${o.edited.when}</time></span><span aria-hidden="true">·</span><a href="#">${icon("history")}History</a></p>
    </div>
    <div class="markdown docs-prose">${r.html}</div>
    <footer class="docs-foot">
      ${o.prev || o.next ? `<nav class="docs-pager" aria-label="Previous and next in the sidebar">${o.prev ? `<a class="prev" href="#" rel="prev"><span>Previous</span>${o.prev}</a>` : "<span></span>"}${o.next ? `<a class="next" href="#" rel="next"><span>Next</span>${o.next}</a>` : ""}</nav>` : ""}
      <p class="docs-source">${icon("file")}<a href="#">${file}</a><span aria-hidden="true">·</span><a href="#">${o.edited.edits} edits</a><span aria-hidden="true">·</span><a href="#">Clone the wiki</a></p>
    </footer>
  </article>
  ${outlined ? outline(r.heads) : ""}
  </div></div>
</div></div></main>`,
    o.note,
  );
};

mkdirSync(out, { recursive: true });
const md = (f: string) => readFileSync(join(here, "material", f), "utf8");
const pages: Record<string, string> = {
  "w1-home": reading({
    key: "Home",
    md: md("Home.md"),
    edited: { by: "githost/lead", when: "yesterday at 9:12 pm", edits: 31, authors: 3 },
    next: "Principles",
    note: `<p><b>The Wiki tab: Home.</b> githost/githost's wiki opens on its Home page, which for this program is the charter. The sidebar is the program's own _Sidebar page: its headings are the groups, and a nested list is a section that opens, with the current one open. The page reads like /docs: the same column, type, outline and previous and next, taken from the sidebar's order. The byline says who last edited it and when, in the reader's zone; History is one step away.</p>`,
  }),
  "w2-page": reading({
    key: "product/Status",
    md: md("product-Status.md"),
    edited: { by: "githost/product-head", when: "32 min ago", edits: 58, authors: 4 },
    prev: "Product",
    next: "Plan",
    note: `<p><b>Reading a page: Product, Status.</b> The page's name is its title, and its folder (product/) is the small line above it. product-head's status as it would read in the wiki. A page that isn't written yet links quietly with a dotted underline ("Mapping draft"), and following it starts the page. #393 and the rest link to their issues.</p>`,
  }),
  "w3-pages-phone": reading({
    key: "product/Status",
    md: md("product-Status.md"),
    edited: { by: "githost/product-head", when: "32 min ago", edits: 58, authors: 4 },
    prev: "Product",
    next: "Plan",
    pagesOpen: true,
    note: `<p><b>The sidebar on a phone.</b> Pages opens at the top of every wiki page, as Contents does in /docs, with the wiki's search, the sidebar and its three ways onward (New page, Recent edits, All pages).</p>`,
  }),
};
for (const [n, h] of Object.entries(pages)) writeFileSync(join(out, `${n}.html`), h);
console.log("wrote", Object.keys(pages).join(" "), "to", out);
