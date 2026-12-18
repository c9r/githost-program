# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-17. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **Nothing on main yet**, of the pages or platform's half. The pages call platform's wiki API, so platform/wiki-1 lands first or with them.
- **Branches (githost at :7711), on platform/wiki-1:**
  - `proposal/wiki-pages/1`: read a wiki, pages by name, the sidebar, and the demo seed's wiki on geo/atlas.
  - `proposal/wiki-pages/2`, stacked on /1: editing, starting a page, preview, merged saves, the overlap notice.
- **Checks:** the web unit tests, the wiki's web-suite checks and the UI gate on its five pages passed on GitHub's machines over 9f2338cc7b (Actions run 50198950163). To run them again, with `away.ts`:
  - `WEB_ONLY="sign-in with a human,wiki" pnpm test:web` (without the sign-in check, the wiki's setup is redirected to sign-in);
  - `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing`;
  - `pnpm --filter @githost/web test`.
- **Not yet done: using it signed in on a running githost.** `walk.ts` here does it at 390 and 1440, light and dark: the Wiki tab, the sidebar, a page by name, edit, preview, save, an overlap from two tabs, a missing page. Serve /2 with `node scripts/demo-system.ts <dir>`, then look at every shot.
- **Then:** land, use it again on main, and send parity-audit the pages' half of the wiki's row (research/parity/branches.md, row 1) with the SHA and shots. wiki-platform sends platform's half.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
