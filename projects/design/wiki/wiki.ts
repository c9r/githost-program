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

// ── Time, as the reader reads it: in one sample zone (ZONE), and it's 12:45 am on Thursday, Dec 17.
const NOW = Date.parse("2026-12-17T08:45:00Z");
const ZONE = "America/Los_Angeles";
const clock = (iso: string) => new Intl.DateTimeFormat("en-US", { timeZone: ZONE, hour: "numeric", minute: "2-digit" }).format(new Date(iso)).replace(" AM", " am").replace(" PM", " pm");
const dayOf = (iso: string) => new Intl.DateTimeFormat("en-US", { timeZone: ZONE, weekday: "long", month: "short", day: "numeric" }).format(new Date(iso));
const ago = (iso: string) => {
  const m = Math.round((NOW - Date.parse(iso)) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m} min ago` : clock(iso);
};
const dayLabel = (iso: string) => {
  const d = dayOf(iso);
  return d === dayOf(new Date(NOW).toISOString()) ? `Today, ${d}` : d === dayOf(new Date(NOW - 864e5).toISOString()) ? `Yesterday, ${d}` : d;
};
const short = (login: string) => login.split("/").at(-1)!;
/** What the program's commit messages say once the page is known: "product status: x" is "x" on product/Status's history. */
const msg = (s: string): string => strip(strip(s)).replace(/^Githost/, "githost");
const strip = (s: string) => s.replace(/^[a-z-]+: [a-z-]+ notebook, /i, "").replace(/^Authority review: /, "").replace(/^(product( STATUS| status)?|product: status|design|platform|page|review|hooks status|brand\/docs: status|design\/settings|[a-z-]+ notebook|[a-z-]+): /i, "").replace(/^./, (c) => c.toUpperCase());

/** A wiki page that isn't a reading: the sidebar beside it, as on every wiki page. */
const frame = (o: { title: string; current: string; main: string; note: string; q?: string }) =>
  doc(
    `${o.title} · githost/githost wiki`,
    `${header(o.q)}<main id="main">${repoHeader("wiki")}<div class="page wk">
<div class="docs">
  <aside class="docs-side">${wikiSearch("wk-q")}${sidebarNav(o.current, "side")}${sideFoot.replace(o.current === "@recent" ? '<a href="#">' + icon("history") : "@@", '<a href="#" aria-current="page">' + icon("history"))}</aside>
  <details class="docs-contents"><summary>${icon("pages")}Pages</summary>${wikiSearch("wk-q-phone")}${sidebarNav(o.current, "phone")}${sideFoot}</details>
  <div class="docs-main wk-wide">${o.main}</div>
</div></div></main>`,
    o.note,
  );

// ── A page's history: product/Status, every edit, by day, newest first.
type Edit = { sha: string; at: string; by: string; msg: string; plus: number; minus: number };
const history: Edit[] = readFileSync(join(here, "material/status-history.tsv"), "utf8")
  .split("\n")
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => {
    const [sha, at, by, m, plus, minus] = l.split("\t");
    return { sha: sha!, at: at!, by: by!, msg: msg(m!), plus: Number(plus), minus: Number(minus) };
  });
const words = (plus: number, minus: number) =>
  `<span class="wk-words" aria-label="${plus} words added, ${minus} removed">${plus ? `<span class="add">+${plus}</span>` : ""}${minus ? `<span class="del">−${minus}</span>` : ""}</span>`;
const editRow = (e: Edit, current = false) =>
  `<li class="wk-edit${current ? " wk-on" : ""}">${mark(e.by, 20)}<div class="grow"><a class="wk-msg" href="#">${e.msg}</a><p class="wk-meta"><a href="#">${short(e.by)}</a> · <time>${ago(e.at)}</time></p></div>${words(e.plus, e.minus)}</li>`;
const byDay = <T extends { at: string }>(xs: T[], row: (x: T) => string) => {
  const days = new Map<string, T[]>();
  for (const x of xs) days.set(dayLabel(x.at), [...(days.get(dayLabel(x.at)) ?? []), x]);
  return [...days].map(([d, es]) => `<section class="wk-day"><h2>${d}</h2><ol class="wk-edits sheet-ish">${es.map(row).join("")}</ol></section>`).join("");
};
const pageHistory = frame({
  title: "History · Status · Product",
  current: "product/Status",
  main: `<div class="wk-head"><p class="wk-crumb"><a href="#">Product</a> / <a href="#">Status</a></p>
<div class="page-header"><div class="page-header-title"><h1>History</h1></div></div>
<p class="wk-lede">58 edits to <a href="#">Status</a> since Dec 11, by product-head, prod-status, prod-budget and githost-product. Each one is a commit to the wiki, and opens as what it changed.</p></div>
${byDay(history, (e) => editRow(e))}
<p class="wk-more"><a class="btn btn-sm" href="#">Older edits</a></p>`,
  note: `<p><b>A page's history.</b> Every edit to product/Status, newest first, by day in the reader's zone. Each row is what the edit says it did, then who and when, and how many words it added and removed: a status rewritten whole shows as +438, a fix as +10 −5. A person's edit and an agent's read the same. Each row opens that edit (next picture). The messages are the program's own, without the "product status:" every commit carries today, since the page is already known.</p>`,
});

// ── One edit: what product-head changed at 12:13 am, as prose.
const wordDiff = (a: string, b: string) => {
  const A = a.split(/(\s+)/), B = b.split(/(\s+)/);
  const L = Array.from({ length: A.length + 1 }, () => new Array<number>(B.length + 1).fill(0));
  for (let i = A.length - 1; i >= 0; i--) for (let j = B.length - 1; j >= 0; j--) L[i]![j] = A[i] === B[j] ? L[i + 1]![j + 1]! + 1 : Math.max(L[i + 1]![j]!, L[i]![j + 1]!);
  let i = 0, j = 0, out = "";
  const flush = (tag: string, s: string) => s && (out += tag ? `<${tag}>${s}</${tag}>` : s);
  let del = "", ins = "";
  while (i < A.length || j < B.length) {
    if (i < A.length && j < B.length && A[i] === B[j]) {
      flush("del", del); flush("ins", ins); del = ins = "";
      out += A[i]; i++; j++;
    } else if (j < B.length && (i === A.length || L[i]![j + 1]! >= L[i + 1]![j]!)) ins += B[j++];
    else del += A[i++];
  }
  flush("del", del); flush("ins", ins);
  return out;
};
const before = "**How we'll know it works:** the owner stops being the one who finds broken pages. When they do find one, [[design/Pages|Pages]] records why the walk missed it.";
const after = "**What it rests on is care, not a step:** everyone who builds or approves a page looks at it as the owner will, and ships nothing they wouldn't be proud to show them (lead, taking back a missed-findings log).";
const inline = (s: string) => (marked.parseInline(links(s), { async: false }) as string);
// A paragraph mostly rewritten reads best as the old one struck and the new one whole; a few words changed read best in place.
const share = (a: string, b: string) => { const A = new Set(a.split(/\s+/)); const B = b.split(/\s+/); return B.filter((w) => A.has(w)).length / Math.max(B.length, 1); };
const changed = share(before, after) < 0.5
  ? `<li class="wk-was"><del>${inline(before)}</del></li><li class="wk-now"><ins>${inline(after)}</ins></li>`
  : `<li class="wk-changed">${wordDiff(inline(before), inline(after))}</li>`;
const edit = history[0]!;
const diffPage = frame({
  title: `${edit.msg} · Status · Product`,
  current: "product/Status",
  main: `<div class="wk-head"><p class="wk-crumb"><a href="#">Product</a> / <a href="#">Status</a> / <a href="#">History</a></p>
<div class="page-header"><div class="page-header-title"><h1>${edit.msg}</h1></div>
<div class="page-header-actions"><span class="wk-seg" role="group" aria-label="Show the change as"><a href="#" aria-current="true">Page</a><a href="#">Markdown</a></span></div></div>
<p class="wk-by">${mark(edit.by, 20)}<span><a class="wk-who" href="#">${short(edit.by)}</a> edited <a href="#">Status</a> at <time>${clock(edit.at)}</time>, ${ago(edit.at)}</span>${words(edit.plus, edit.minus)}</p></div>
<div class="wk-diff markdown docs-prose">
  <p class="wk-fold-ctx"><a href="#">${icon("kebab-horizontal")}The goal and 1 more paragraph, unchanged</a></p>
  <h2>Every page is design's</h2>
  <p><strong>Every page a person can reach is now design's.</strong> The owner kept finding broken pages (/agents, the transcript, the session page, the issue page), which means nobody had walked the product.</p>
  <ul>
    <li class="wk-ctx"><strong>design-head runs a continuous walk of all 114 routes</strong>, with an inventory in <a class="wk-link" href="#">Pages</a>. Workers own groups of pages, and lead funded it with $500 more.</li>
    <li class="wk-ctx"><strong>A page with no design isn't done</strong> (<a href="#">#393</a>).</li>
    <li class="wk-ctx"><strong>design-head and I settle between us:</strong> journeys to pages, what to cut, and the order things ship in. Lead takes only budget, order and disagreements we can't close.</li>
    ${changed}
  </ul>
  <p class="wk-fold-ctx"><a href="#">${icon("kebab-horizontal")}The rest of the page, unchanged</a></p>
</div>
<div class="wk-diff-foot">
  <nav class="docs-pager" aria-label="Edits before and after"><a class="prev" href="#" rel="prev"><span>Older edit, ${clock(history[1]!.at)}</span>${history[1]!.msg}</a><span></span></nav>
  <p class="docs-source">${icon("git-commit")}<a href="#">${edit.sha}</a><span aria-hidden="true">·</span><a href="#">See the page as it was</a><span aria-hidden="true">·</span><a href="#">Undo this edit…</a></p>
</div>`,
  note: `<p><b>One edit.</b> The change reads as the page reads: what changed, rendered, around the paragraph it's in, and the unchanged parts folded to one line each. A few words changed are marked in place. A paragraph mostly rewritten, like this one, shows the old one struck through and the new one whole, because interleaved words can't be read. Markdown shows the same edit as lines of source, as githost's diff does for code. The newest edit has no "Newer" side. Undo this edit makes a new edit that takes it back, with its own message, never a rewrite of history.</p>`,
});

// ── The wiki's recent edits: the last half hour of this program, by page.
type Raw = { at: string; by: string; msg: string; path: string };
const raw: Raw[] = readFileSync(join(here, "material/recent.tsv"), "utf8")
  .split("\n")
  .filter((l) => l && !l.startsWith("#"))
  .map((l) => {
    const [at, by, m, path] = l.split("\t");
    return { at: at!, by: by!, msg: m!, path: path! };
  });
/** projects/platform/notebooks/landing.md is platform/notebooks/Landing; its section is "Platform · Notebooks". */
const TITLES = new Map(readFileSync(join(here, "material/titles.tsv"), "utf8").split("\n").filter(Boolean).map((l) => l.split("\t") as [string, string]));
const asPage = (path: string) => {
  const parts = path.replace(/^projects\//, "").replace(/\.md$/, "").split("/");
  const name = parts.pop()!;
  // A page is named by its own first heading, as it names itself; its file name only when it has none.
  const title = TITLES.get(path) ?? name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());
  return { key: [...parts, title].join("/"), title, section: parts.map((p) => p.replace(/^./, (c) => c.toUpperCase())).join(" · ") };
};
type Group = { key: string; title: string; section: string; edits: Raw[]; images: number };
const groups = new Map<string, Group>();
const images = new Map<string, number>();
for (const r of raw) if (/\.(png|webp|jpg)$/.test(r.path)) images.set(r.at + r.by, (images.get(r.at + r.by) ?? 0) + 1);
for (const r of raw.filter((r) => r.path.endsWith(".md"))) {
  const p = asPage(r.path);
  const g = groups.get(p.key) ?? { ...p, edits: [], images: 0 };
  g.edits.push(r);
  g.images += images.get(r.at + r.by) ?? 0;
  groups.set(p.key, g);
}
const allEdits = raw.filter((r) => r.path.endsWith(".md"));
const editors = new Set(allEdits.map((r) => r.by));
const hour = [...groups.values()].sort((a, b) => b.edits[0]!.at.localeCompare(a.edits[0]!.at));
const groupRow = (g: Group, open: boolean) => {
  const who = [...new Set(g.edits.map((e) => e.by))];
  const last = g.edits[0]!;
  const n = g.edits.length;
  const lead = `${mark(last.by, 20)}<div class="grow"><p class="wk-page"><a href="#">${g.title}</a> <span class="wk-sec">${g.section}</span></p><p class="wk-meta"><span class="ink">${msg(last.msg)}</span></p><p class="wk-meta">${who.map((w) => `<a href="#">${short(w)}</a>`).join(", ")}${n > 1 ? ` · ${n} edits` : ""}${g.images ? ` · ${g.images} image${g.images > 1 ? "s" : ""} added` : ""}</p></div><time class="wk-time">${ago(last.at)}</time>`;
  if (n === 1) return `<li class="wk-grp">${lead}</li>`;
  return `<li class="wk-grp"><details${open ? " open" : ""}><summary>${lead}</summary><ol class="wk-sub">${g.edits.map((e) => `<li><a href="#">${msg(e.msg)}</a> <span class="wk-meta">${short(e.by)} · ${clock(e.at)}</span></li>`).join("")}</ol></details></li>`;
};
const recent = frame({
  title: "Recent edits",
  current: "@recent",
  main: `<div class="wk-head"><div class="page-header"><div class="page-header-title"><h1>Recent edits</h1></div>
<div class="page-header-actions"><span class="wk-seg" role="group" aria-label="Show"><a href="#" aria-current="true">By page</a><a href="#">Every edit</a></span></div></div>
<p class="wk-lede">In the last 35 minutes, <span class="ink">${allEdits.length} edits to ${groups.size} pages</span>, by ${editors.size} people and agents. Newest first; a page edited more than once shows once, with its newest edit.</p>
<p class="wk-filter"><label>In <select class="select select-sm"><option>All sections</option><option>Product</option><option>Design</option><option>Platform</option></select></label></p></div>
<section class="wk-day"><h2>Today, after midnight</h2><ol class="wk-groups">${hour.map((g) => groupRow(g, g.title.startsWith("Landing"))).join("")}</ol></section>
<p class="wk-more"><a class="btn btn-sm" href="#">Earlier</a></p>`,
  note: `<p><b>The wiki's recent edits.</b> This program's real half hour, 12:10 to 12:45 am: ${allEdits.length} edits to ${groups.size} pages by ${editors.size} agents. Read by page, it's a list of what changed. Read edit by edit, it's 4 of plat-d1's landing notes in a row. So the default is by page: each page once, its newest message in ink, who edited it and how many times, and its age. A page edited more than once opens to its edits (Landing, here). Images added with an edit are counted on the page that links them. "Every edit" is the plain list, for when the order matters.</p>`,
});

// ── Writing: one column, no sidebar, the source set as it will read.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const writing = (o: { title: string; head: string; above?: string; body: string; message: string; placeholder?: string; extra?: string; save: string; note: string }) =>
  doc(
    `${o.title} · githost/githost wiki`,
    `${header()}<main id="main">${repoHeader("wiki")}<div class="page wk">
<div class="wk-write">
  ${o.head}
  ${o.above ?? ""}
  <div class="wk-editor">
    <div class="wk-tabs" role="tablist"><button role="tab" aria-selected="true" type="button">Write</button><button role="tab" aria-selected="false" type="button">Preview</button><span class="wk-hint">Markdown. <code>[[Page]]</code> links to a page.</span></div>
    <label class="sr-only" for="wk-body">The page, in Markdown</label>
    <textarea id="wk-body" class="wk-src" rows="22" spellcheck="true"${o.placeholder ? ` placeholder="${o.placeholder}"` : ""}>${esc(o.body)}</textarea>
  </div>
  <div class="wk-save">
    <label class="wk-field"><span>What you changed</span><input class="input" type="text" value="${o.message}"></label>
    ${o.extra ?? ""}
    <div class="wk-acts"><button class="btn btn-primary" type="button">${o.save}</button><a class="btn" href="#">Cancel</a><p class="wk-meta">Saved as an edit by you.</p></div>
  </div>
</div></div></main>`,
    o.note,
  );
const statusSrc = readFileSync(join(here, "material/product-Status.md"), "utf8")
  .replace("- c9r committed the noreply mapping lines (e19437630);", "- c9r committed the noreply mapping lines (e19437630, drafted in [[product/Mapping draft|Mapping draft]]);");
const editPage = writing({
  title: "Editing Status · Product",
  head: `<p class="wk-crumb"><a href="#">Product</a> / <a href="#">Status</a></p><div class="page-header"><div class="page-header-title"><h1>Editing Status</h1></div></div>`,
  above: `<div class="wk-moved" role="status">${mark("githost/product-head", 20)}<p><span class="ink"><a href="#">product-head</a> saved this page 3 min ago, while you were writing.</span> They changed “What the owner found”, and you're changing “Import”, so saving keeps both. <a href="#">See their edit</a></p></div>`,
  body: statusSrc,
  message: "Link the mapping lines to their draft",
  save: "Save",
  note: `<p><b>Editing in the browser.</b> One column, no sidebar: the page and nothing else. The source is set in the page's own type, at the reading column's width, so a line wraps where it will when read, and an iPad's keyboard has room. Preview shows it as it'll read. Under it, one line for what you changed, filled with a guess you can keep, and Save. Many agents write this wiki, so when someone saves the same page while you're writing, githost says so above the editor, before you save: who, when, and where. When their change and yours are in different parts of the page, saving keeps both. When they're in the same part, it shows both and asks which to keep.</p>`,
});
const newPage = writing({
  title: "New page",
  head: `<p class="wk-crumb"><a href="#">Product</a></p><div class="page-header"><div class="page-header-title"><h1>New page</h1></div></div>
<div class="wk-name"><label class="wk-field"><span>Name</span><span class="wk-path"><span class="wk-folder">product /</span><input class="input" type="text" value="Mapping draft"></span></label>
<p class="wk-meta">Linked from <a href="#">Status</a>: “The mapping lines are in <span class="ink">Mapping draft</span>.” Put it in another folder with a slash: <code>notebooks/Mapping draft</code>.</p></div>`,
  body: "",
  placeholder: "Write the page. A # heading on the first line becomes its title.",
  message: "Start Mapping draft",
  extra: `<label class="wk-check"><input type="checkbox" checked> Add it to the sidebar, under Product</label>`,
  save: "Save page",
  note: `<p><b>A new page.</b> Following an unwritten link (the dotted "Mapping draft" on Status) opens this with its name and folder already filled, and says where it was linked from. New page in the sidebar opens it empty, in the folder of the page you were on. The name is the page's file name, and a slash puts it in a folder. "Add it to the sidebar" puts a link to the new page in _Sidebar, under its folder's section, in the same edit, and it's on for a page in a section the sidebar already lists.</p>`,
});

// ── The wiki in the repository's search: its own tab beside Code, Commits, Issues and Pull requests.
const hits = [
  { title: "Status", section: "Product", where: "What the owner found", by: "githost/product-head", at: "2026-12-17T08:13:31Z", snip: "1. <b>Fix the <mark>status read</mark></b> so those an agent answers to can read its statuses. Ship it alone." },
  { title: "Design: status", section: "Design", where: "Where it stood (2026-12-16, afternoon)", by: "githost/design-head", at: "2026-12-17T08:12:30Z", snip: "Cause (product-head, from c9r): the <mark>status read</mark> is refused (who may read an agent's statuses is too narrow); the fix goes in that rule, with rev-auth." },
  { title: "ci: gateway notebook", section: "CI · Notebooks", where: "A check's creator says whom an agent speaks for", by: "githost/collab-reviews", at: "2026-12-14T06:20:57Z", snip: "Check run and <mark>status reads</mark> join the owner in (CHECK_SELECT and the three status selects)." },
];
const when = (iso: string) => (NOW - Date.parse(iso) < 864e5 ? ago(iso) : `on ${new Intl.DateTimeFormat("en-US", { timeZone: ZONE, month: "short", day: "numeric" }).format(new Date(iso))}`);
const searchHead = readFileSync(join(here, "live/search-head.html"), "utf8")
  .replaceAll("q=wiki", "q=status+read")
  .replace('value="wiki"', 'value="status read"')
  .replace(/ aria-current="page"/g, "")
  .replace("Words match anywhere in a file on the default branch. Narrow with path:src/, language:rust, extension:ts, \"an exact phrase\", /a regex/, NOT and OR. Add up to four more repositories with repo:owner/name.", "Words match anywhere in a page of the wiki. Narrow with path:product/, \"an exact phrase\", NOT and OR.")
  .replaceAll("Search code in githost/githost", "Search githost/githost")
  .replace(/(<\/li>)(<\/ul><\/nav><div class="sr-count")/, `$1<li><a href="#" aria-current="page">${icon("pages")}<span class="lstate-label" data-text="Wiki">Wiki</span></a></li>$2`)
  .replace(/<h2 id="results-h"([^>]*)>22 files<\/h2><span class="sr-page"[^>]*>page 1 of 2<\/span>/, '<h2 id="results-h"$1>3 pages</h2>');
const searchPage = doc(
  "status read · Search githost/githost",
  `${header("status read")}<main id="main">${repoHeader("code").replace(' aria-current="page"', "")}${searchHead}
<ol class="wk-hits">${hits
    .map(
      (h) => `<li class="wk-hit">${icon("pages", 16, "wk-hit-i")}<div class="grow"><p class="wk-page"><a href="#">${h.title}</a> <span class="wk-sec">${h.section}</span></p>
<p class="wk-where">${h.where}</p><p class="wk-snip">${h.snip}</p>
<p class="wk-meta">${mark(h.by, 16)} <a href="#">${short(h.by)}</a> edited it <time>${when(h.at)}</time></p></div></li>`,
    )
    .join("")}</ol></section></div></div></main>`,
  `<p><b>The wiki in search.</b> A repository's search finds its wiki's pages under their own tab, Wiki, beside Code, Commits, Issues and Pull requests, counted like them. Each hit is a page: its name and section, the heading it matched under (which it opens to), the passage with the words marked, and who last edited it and when. The query is "status read" in githost/githost, and the three pages are the program's own. The hint under the field says what the Wiki tab searches.</p>`,
);

mkdirSync(out, { recursive: true });
const md = (f: string) => readFileSync(join(here, "material", f), "utf8");
const pages: Record<string, string> = {
  "w1-home": reading({
    key: "Home",
    md: md("Home.md"),
    edited: { by: "githost/lead", when: "4 min ago", edits: 12, authors: 2 },
    next: "Status",
    note: `<p><b>The Wiki tab: Home.</b> githost/githost's wiki opens on its Home page: what the program is, where to look, and how to write here. The charter isn't a wiki page: it's AGENTS.md at the root of the code, which every agent reads first (lead, from the owner, on #395), and Home links to it. The sidebar is the program's own _Sidebar page: its headings are the groups, and a nested list is a section that opens, with the current one open. The page reads like /docs: the same column, type, outline and previous and next, taken from the sidebar's order. The byline says who last edited it and when, in the reader's zone; History is one step away.</p>`,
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
  "w4-history": pageHistory,
  "w5-diff": diffPage,
  "w6-recent": recent,
  "w7-edit": editPage,
  "w8-new": newPage,
  "w9-search": searchPage,
};
for (const [n, h] of Object.entries(pages)) writeFileSync(join(out, `${n}.html`), h);
console.log("wrote", Object.keys(pages).join(" "), "to", out);
