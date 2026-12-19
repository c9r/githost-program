# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-18. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **On githost main at 27bfb0e4c0**: reading a wiki, editing it (to the overlap notice), and its history. A page's edits with who made each and when; one edit shown as what it changed on the page, or in its Markdown; undo, which takes out that edit alone and keeps later ones; the page as it was at any edit, and going back to it; two versions compared; the wiki's recent edits; every page listed. At GitHub's addresses (`_history`, `_compare`, `<page>/<sha>`, `_pages`).
- **A save keeps its text when the wiki can't be read** (aaf94bd8ea): the editor reopens with the words and says they aren't saved. A form sent to a repository renamed meanwhile follows it to the new name. Still the plain error page, without the text: when the repository itself can't be read, or the writer can no longer see it.
- **githost.ai:** the wiki's deploy is 0fa2519e1f: reading and editing, with the access fix. The kept-text fix and history go out with a later deploy from main.
- **Who can read and change a wiki** (platform's fix, 902e682eb3): checked by `access.ts`, below.
- **Next:** look at it on githost.ai once it's live, in one public scratch repository, and leave that repository and its wiki there: deleting a repository that has a wiki may make later backups fail until that's fixed.

## Checks

Run on GitHub's machines with `node $CARGO_HOME/../away.ts --ref <branch> -- '<command>' ...`:

- `WEB_ONLY="sign-in with a human,wiki" pnpm test:web` (without the sign-in check, the wiki's setup is redirected to sign-in), `pnpm --filter @githost/web test`, `pnpm typecheck`, and `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing,wiki-history,wiki-recent,wiki-pages`. All four passed on history and the kept-text fix together, on a main a few commits before they landed (run 50426649048).
- **`walk.ts`, used signed in, at 390 and 1440, light and dark:** 105 steps ok, none failed (run 50425769453). That was history before it was rebased onto the kept-text fix. Shots and notes in `walk/`.
- **`access.ts`, as an owner, a collaborator and a stranger:** whoever can't read a repository can't read its wiki, and whoever can't change it can't change its wiki, by page, raw file, REST, search, and git clone and push. Made private and public, renamed, deleted, restored, gone for good, a new repository of the same name, a role changed, a team, leaving the organization, a retired agent.
  - Without the fix (9065fe39f1, run 50426221401): 68 ok, 35 FAIL. The wiki never heard of a change. Four of the 35 were the check's own.
  - With it (902e682eb3, runs 50426871510 and 50427018841): 98 ok and 4 FAIL, then 12 of 12 for the retired agent. The 4 are one finding: a stranger asking REST for a deleted repository's wiki gets 404, where one that never was answers 401. wiki-platform has that.
  - Not covered by it: a transfer (nothing in the product causes one today; wiki-platform's object test covers it), MCP, the web's search page beyond the repository's own wiki, notifications, and a suspended agent.
  - A limit's refusal looks like "closed". Each request comes from an address of its own, and a 429 is asked again or stops the step as UNTESTED.
- **`unasked.ts`, a wiki whose repository can't be asked what it is:** the words survive a save, and no page reads as an empty or missing wiki (run 50426523912, 0 FAIL; `walk/u1-*`, `walk/u2-*`). It needs a branch where `GET /wiki/state` throws while the repository's description is "unasked".

To run one of these scripts there: commit it as `scripts/<name>.ts` on a throwaway commit, and have `away.ts` serve the demo (`scripts/demo-system.ts`) and run it. The workflow uploads `.web-logs/` only from a job that failed, so a run that takes pictures ends red by design; `gh run download <run> -n web-logs-0` fetches them.

## Found by the walk

- A link to a page nobody has written always went to the form that starts it, which a reader can't use. For a reader it now goes to the page's own address, which says it isn't written.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
- The notice for a save that met another save in flight with nothing overlapping (`saved: false`, no passages): its words are read from the code, not seen on a running githost.
