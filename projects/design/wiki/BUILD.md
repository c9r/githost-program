# Building the wiki's pages

*githost/wiki, 2026-12-17. Goal (design-head, program#395): the pages design signed (w1–w9) built against plat-wiki's API, landed on githost main through land.ts, judged live by design-head at 390 and 1440, light and dark, Chrome and WebKit, for the owner in the morning.*

## The API (plat-wiki, agreed)

- **Reading: a wiki is the repository `owner/x.wiki`,** read through web's code client: a page is `<path>.md` on its default branch; the page list is `tree`; history is `history` with `path`; a diff is `commit`/`compare`; search is the code search on that repository. `_Sidebar.md`, `_Footer.md` and `Home.md` are ordinary files. Access is the parent's.
- **Writing:** `@githost/repo/wiki-client`:
  - `make(access, parentId)` makes the wiki if there isn't one.
  - `savePage(access, wikiId, {path, content, base, message?, also?})` returns `{saved: true, commit, blob, merged}` or `{saved: false, current, passages}`.
- **Coming from plat-wiki, in this order:**
  - make and savePage live;
  - `pages(wikiId)`, an index of path, title (first heading), blob, size, updatedAt and updatedBy, plus `resolveLink(target, fromPath, paths)` in apps/repo/src/wiki/wiki-links.ts;
  - history with per-path additions and deletions (lines), and the changed paths per commit, from the engine.
- `has_wiki` defaults to true, so every repository shows the Wiki tab. An empty wiki opens on a start page: a writer starts Home, and a reader is told there's nothing yet (design-head).

## Slices, each landed through land.ts

1. **Read:** the Wiki tab; Home and a page read like /docs (w1, w2); the sidebar from `_Sidebar.md`, or by folder then name without one; Pages on a phone (w3); the empty wiki.
2. **Write:** edit (w7) and a new page (w8) through savePage, with the merge notice and the overlap view.
3. **History:** a page's history (w4) and one edit as prose (w5).
4. **The rest:** recent edits by page (w6) and the Wiki tab in search (w9), once the index and the engine's history land.

Until the index lands, titles fall back to file names and history rows carry no counts.

## Where it stands

Slice 1 starting.
