# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-18. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **Nothing on main yet**, of the pages or platform's half. The pages call platform's wiki API, so `repository-wikis` lands first and the pages right behind it.
- **`proposal/wiki-pages/2` (githost at :7711)**, three commits on repository-wikis 86d57015e0: reading a wiki (pages by name, the sidebar, the demo seed's wiki on geo/atlas); editing (a new page, preview, merged saves, the overlap notice); the switch in Settings. `/1` is the first commit alone.
- **Checks pass** on the same changes over platform's previous base (Actions run 50417730974); typecheck passes on this one except `apps/api`, where a test stand-in lacked a field; main has that fix (b81ca58873), this base doesn't yet. To run them again, `node $CARGO_HOME/../away.ts --ref <branch> -- '<command>' ...`:
  - `WEB_ONLY="sign-in with a human,wiki" pnpm test:web` (without the sign-in check, the wiki's setup is redirected to sign-in);
  - `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing,repo-settings`;
  - `pnpm --filter @githost/web test`.
- **Used signed in on a running githost** (a GitHub machine, run 50417558877, 2026-12-18): every step of `walk.ts` held, at 390 and 1440, light and dark. From the repository's Wiki tab: the sidebar, a page by name, edit, preview, save, reload, an overlap with another person's save, a new page, and a person who can only read. Once, at 1440: the wiki turned off and on (over REST; the Settings form is covered by the web checks), and the repository archived while someone was writing, whose text stayed in the editor. Shots and notes in `walk/`.
  - Here: serve the branch with `node scripts/demo-system.ts <dir>`, then run the walk on its `seed.json`.
  - On a GitHub machine: commit `walk.ts` as `scripts/wiki-walk.ts` on a throwaway commit, and have `away.ts --ref <it>` serve the demo, walk it into `.web-logs/walk`, and exit 1. The workflow uploads `.web-logs/` only from a job that failed, so that run is red by design; `gh run download <run>` fetches the shots.
- **Then:** land, use it again on main, and send parity-audit the pages' half of the wiki's row (research/parity/branches.md, row 1) with the SHA and shots. wiki-platform sends platform's half.

## Found by the walk

- A link to a page nobody has written always went to the form that starts it, which a reader can't use. For a reader it now goes to the page's own address, which says it isn't written.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
- The notice for a save that met another save in flight with nothing overlapping (`saved: false`, no passages): its words are read from the code, not seen on a running githost.
