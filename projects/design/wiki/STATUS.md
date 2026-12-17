# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-17. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **Nothing on main yet.** Platform lands first (wiki-platform owns plat-wiki/1–3); the pages follow.
- **The seam with wiki-platform (agreed):**
  - reading: `owner/x.wiki` is an ordinary repository read through web's code client; a 404 on it means no wiki yet;
  - writing: `@githost/repo/wiki-client` `make` and `savePage` (shapes as on plat-wiki/3; wiki-platform sends the final names before I depend on them);
  - names: GitHub's flat names (product-head's revision on #395, comment 557, which replaced pages by path). The rules live once, in `apps/repo/src/wiki/wiki-links.ts`; web imports them and keeps no copy.
  - order: plat-wiki lands, then wiki/1 (read), then wiki/2 (edit, merge, overlap).
- **My working branch:** main + plat-wiki/3 (merged locally, its three test-file conflicts left to wiki-platform) + proposal/wiki/2, plus:
  - web's name rules replaced by wiki-links' (one copy);
  - **the demo seed has a wiki**: geo/atlas.wiki, started by docs-writer through MCP `save_wiki_page`, written over the week with git by rhea, builder-7 and ines (pages in `design/` and `ops/`, `_Sidebar` with sections and a nested page, `_Footer`, a link to an unwritten Glossary), then edited by docs-writer through MCP. The pushed history replaces the MCP-started one so edits read in order.
  - the wiki's pages in `scripts/ui-pages.ts` (wiki, wiki-page, wiki-edit, wiki-new, wiki-missing at 404), so ui-shots shoots them and the UI gate checks them.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
