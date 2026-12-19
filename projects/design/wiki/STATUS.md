# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-18. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **On githost main at 5ab708221e**: platform's half (b879ab31b9) and the pages. Reading a wiki (pages by name, the sidebar, the demo seed's wiki on geo/atlas), editing (a new page, preview, merged saves, the overlap notice), and the switch in Settings. Not yet on githost.ai: it goes out with the deploy of 9065fe39f1.
- **Missing:** GitHub's addresses for a page's history, the list of pages and comparing two versions (`/wiki/<page>/_history`, `/wiki/_history`, `/wiki/_pages`, `_compare`) answer 404, and there's no way back to an earlier version from a page. A page's History link opens the wiki repository's own commits page meanwhile.
- **Checks**, all passing on 59f453117c, the same wiki on a main a few commits earlier (Actions run 50420514950). To run them again, `node $CARGO_HOME/../away.ts --ref <branch> -- '<command>' ...`:
  - `WEB_ONLY="sign-in with a human,wiki" pnpm test:web` (without the sign-in check, the wiki's setup is redirected to sign-in);
  - `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing,repo-settings`;
  - `pnpm --filter @githost/web test`.
- **Used signed in on a running githost, at 5ab708221e** (a GitHub machine, run 50421709613, 2026-12-18): all 69 steps of `walk.ts` held, at 390 and 1440, light and dark. From the repository's Wiki tab: the sidebar, a page by name, edit, preview, save, reload, an overlap with another person's save, a new page, and a person who can only read. Once, at 1440 light: the wiki turned off and on (over REST; the Settings form is covered by the web checks), and the repository archived while someone was writing, whose text stayed in the editor. Shots and notes in `walk/`.
  - Here: serve the branch with `node scripts/demo-system.ts <dir>`, then run the walk on its `seed.json`.
  - On a GitHub machine: commit `walk.ts` as `scripts/wiki-walk.ts` on a throwaway commit, and have `away.ts --ref <it>` serve the demo, walk it into `.web-logs/walk`, and exit 1. The workflow uploads `.web-logs/` only from a job that failed, so that run is red by design; `gh run download <run>` fetches the shots.
- **Then:** look at it on githost.ai once deployed, and build what is missing above.

## Found by the walk

- A link to a page nobody has written always went to the form that starts it, which a reader can't use. For a reader it now goes to the page's own address, which says it isn't written.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
- The notice for a save that met another save in flight with nothing overlapping (`saved: false`, no passages): its words are read from the code, not seen on a running githost.
