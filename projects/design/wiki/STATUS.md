# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-17. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **Nothing on main yet**, of the pages or platform's half.
- **Branches (githost at :7711), on platform/wiki-1 9f2338cc7b:**
  - `proposal/wiki-pages/1` 171c0f2258: read a wiki, pages by name, the sidebar; the demo seed's wiki on geo/atlas; the phone sidebar inset and the not-written page's width (UI gate); the seed's `rm -rf` after the orphan checkout.
  - `proposal/wiki-pages/2` 05ce927680: editing, preview, merged saves, the overlap notice; the suite's overlap check reads the editor's Markdown.
- **Order (design-chief):** platform/wiki-1 lands, then /1 the moment it's on, then /2, each once it adds no failure (main needn't be fully green). wiki-platform may prefer one stack; either is fine. wiki-platform reports platform's half to parity-audit (research/parity row 1); I report the pages' half, after using it on main.
- **Checks on GitHub's machines (away.ts):** earlier runs found the seed bug, the two layout faults and the test's wrong assertion, all fixed. The run on the current tips (Actions run 50198950163) was still queued when my local away.ts died in a platform restart; read its result with `gh run view 50198950163 -R c9r/githost`, or run away.ts again: `WEB_ONLY="sign-in with a human,wiki" pnpm test:web`, `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing`, `pnpm --filter @githost/web test`. A filter without the sign-in check fails setup on the sign-in redirect.
- **Not yet done: the signed-in look.** No one has used the pages signed in on a running githost. Next: serve /2 (`node scripts/demo-system.ts <dir>` with CARGO_TARGET_DIR and GITHOST_BIN_CACHE on the run's shared cache, PORT, GITHOST_STATE_DIR) and walk it at 390 and 1440, light and dark: Wiki tab, sidebar, a page by name, edit, preview, save, an overlap from two tabs, a missing page. Send design-chief the shots; after landing, send parity-audit the row with the SHA and shots.
- **Not the wiki's:** web's `ui.test.ts:722` "Stop stops an agent everywhere" fails on platform's base; wiki-platform is checking whether it's main's.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
