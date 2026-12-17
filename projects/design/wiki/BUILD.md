# Building the wiki's pages

*githost/wiki, 2026-12-17. Goal (design-head, program#395): the pages design signed (w1–w9) built against plat-wiki's API, landed on githost main through land.ts, judged live by design-head at 390 and 1440, light and dark, Chrome and WebKit, for the owner in the morning.*

## The API (plat-wiki, agreed)

- **Reading: a wiki is the repository `owner/x.wiki`,** read through web's code client: a page is the Markdown file of its name on the default branch, addressed `/<owner>/<repo>/wiki/<Page-Name>` as GitHub's, wherever its folder (product-head's revision on #395, 12:36); the page list is `tree`; history is `history` with `path`; a diff is `commit`/`compare`; search is the code search on that repository. `_Sidebar.md`, `_Footer.md` and `Home.md` are ordinary files. Access is the parent's.
- **Writing:** `@githost/repo/wiki-client`:
  - `make(access, parentId)` makes the wiki if there isn't one.
  - `savePage(access, wikiId, {path, content, base, message?, also?})` returns `{saved: true, commit, blob, merged}` or `{saved: false, current, passages}`.
- **Coming from plat-wiki, in this order:**
  - make and savePage live;
  - `pages(wikiId)`, an index of path, title (first heading), blob, size, updatedAt and updatedBy, plus `resolveLink(target, fromPath, paths)` in apps/repo/src/wiki/wiki-links.ts;
  - history with per-path additions and deletions (lines), and the changed paths per commit, from the engine.
- `has_wiki` defaults to true, so every repository shows the Wiki tab. An empty wiki opens on a start page: a writer starts Home, and a reader is told there's nothing yet (design-head).

## Pages by name (product-head's revision, #395)

The drawings addressed pages by path (`product/Status`) and listed a wiki without a sidebar by folder. Now, as on GitHub:
- A page's address and title are its name: `Product-Status.md`, wherever it sits, is `/wiki/Product-Status`, titled "Product Status". A page that opens with the same words as a heading doesn't say them twice.
- The name-to-file rules, agreed with plat-wiki, who lifts them into apps/repo/src/wiki/wiki-links.ts so both sides share one function: the base name without `.md`; on a clash, the file nearer the root, then the first by path; lookup exact, then case-insensitive with spaces as hyphens; `_Sidebar` and `_Footer` the same way, root first; a new page at the root. Until plat-wiki's index lands, web reads one recursive tree (at most 10,000 files) for it.
- No folder crumb. Without a sidebar, the nav is Home then every page by title. The sidebar is how a wiki is organized, as on GitHub.
- A link written as a file's path (a relative link in a page renders as `/wiki/product/Product-Status.md`) redirects to the page's name.

## Slices, each landed through land.ts

1. **Read:** the Wiki tab; Home and a page read like /docs (w1, w2); the sidebar from `_Sidebar.md`, or by folder then name without one; Pages on a phone (w3); the empty wiki.
2. **Write:** edit (w7) and a new page (w8) through savePage, with the merge notice and the overlap view.
3. **History:** a page's history (w4) and one edit as prose (w5).
4. **The rest:** recent edits by page (w6) and the Wiki tab in search (w9), once the index and the engine's history land.

Until the index lands, titles fall back to file names and history rows carry no counts.

## Where it stands

- **Slice 1 (read)** is on proposal/wiki/1 and going through land.ts: lib/wiki.ts (routes, the index, links, the sidebar as nav), the read page `[owner]/[repo]/wiki/[...page].astro`, components/wiki/WikiNav.astro, styles/wiki.css (the drawing's, without its notes), the Wiki tab (shown unless `has_wiki` is false), and the web suite seeding atlas's wiki (has_wiki on, `atlas.wiki` created and pushed). Calls: the repository (2), the wiki's (2), its file list (1), then the page, sidebar, footer and last edit at once (4), plus the shell's: ceiling 11.
- Not yet: the edit button and "start Home" for writers (slice 2, with savePage), a page's own history (it links to the wiki's commits for that file until slice 3), search.
- Assumed: the suite can make `atlas.wiki` as an ordinary repository until plat-wiki's slice lands; plat-wiki is told.

## Plan under the program's one order (design-head, 2026-12-17, afternoon Pacific)

The program's order is the map (MECHANISMS.md, project/architecture): new work goes through REST in GitHub's shapes, pages are a view over those routes, and no page reads a Durable Object directly. design-head's call for the wiki: get the first slice usable live, then hold.

- **Now:** land slice 1 (read) through land.ts. It was built and queued before the order came, and reads the wiki with web's existing code client and readRepo, as every repository page does today. Then design-head judges it live at 390 and 1440, light and dark, Chrome and WebKit.
- **Held:** slice 2 (edit, new page, preview, merge and overlap, on proposal/wiki/2, built against plat-wiki's `savePage` with `draft`). It calls the repo domain's wiki client from the page, so before it lands it moves to the map. GitHub has no REST for wiki pages, so the route the page posts to (and an agent calls) is platform's and architect's to name, and slice 2 becomes a view over it. Slices 3 and 4 (history, recent edits, search) wait behind it.
- **When the hold lifts:** take lib/wiki.ts's name rules from `@githost/repo/wiki-links` (plat-wiki/2) and the page list from its `pages()` route, so the read page makes the same calls an agent does.
