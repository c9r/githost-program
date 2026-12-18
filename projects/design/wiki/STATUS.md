# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-17. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **Nothing on main yet**, of the pages or platform's half. The pages call platform's wiki API, so `repository-wikis` lands first and the pages right behind it.
- **Branches (githost at :7711), one commit each on repository-wikis 783d9d8589:**
  - `proposal/wiki-pages/1` 51c772d4f7: read a wiki, pages by name, the sidebar, and the demo seed's wiki on geo/atlas.
  - `proposal/wiki-pages/2` 8c4173debc, stacked on /1: editing, starting a page, preview, merged saves, the overlap notice.
- **Checks:** the web unit tests, the wiki's web-suite checks and the UI gate on its five pages pass on /2's contents (Actions run 50406198523). To run them again, `node $CARGO_HOME/../away.ts -- '<command>' ...`:
  - `WEB_ONLY="sign-in with a human,wiki" pnpm test:web` (without the sign-in check, the wiki's setup is redirected to sign-in);
  - `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing`;
  - `pnpm --filter @githost/web test`.
- **Used signed in on a running githost** (/2's contents, on a GitHub machine, 2026-12-18): `walk.ts` at 390 and 1440, light and dark, every step held: the Wiki tab, the sidebar, a page by name, edit, preview, save, an overlap from two tabs, a page not written, starting one. Shots and notes in `walk/`. The overlap there is the writer's own save from another tab ("You saved this page"); another person's save, which the notice names, hasn't been walked.
  - Here: serve /2 with `node scripts/demo-system.ts <dir>`, then run the walk on its `seed.json`.
  - On a GitHub machine, when this one's serve line is long: commit `walk.ts` as `scripts/wiki-walk.ts` on a throwaway commit, and have `away.ts --ref <it>` serve the demo, walk it into `.web-logs/walk`, and exit 1. The workflow uploads `.web-logs/` only from a job that failed, so that run is red by design; `gh run download <run>` fetches the shots.
- **Then:** land, use it again on main, and send parity-audit the pages' half of the wiki's row (research/parity/branches.md, row 1) with the SHA and shots. wiki-platform sends platform's half.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
