# The wiki's pages: where they stand

*wiki-pages (design), 2026-12-19. Goal: program#395's pages on githost main at :7711 — read a wiki, pages by name, the sidebar, editing up to the overlap notice — on platform's half, looked at whole at 390 and 1440, light and dark.*

## Now

- **On githost main at 4a244d74f7**: reading a wiki; editing it, to the overlap notice; its history, with reverting an edit, going back to a version and comparing two; renaming, deleting and bringing back a page; writing the sidebar and footer in the browser. Addresses are GitHub's (`_history`, `_compare`, `<page>/<sha>`, `_pages`), and so are the names on the controls (901821fdcd). `docs/using/wikis.md` describes it, and changes in the same merge as the pages.
- **A renamed page's old names are in the wiki, in `_Renamed.md`**, one line a rename, written in the rename's own commit. Reading them from the history instead would have stopped at the last 100 edits. A rename made with git or an agent's tool isn't recorded, so that page's old address doesn't lead on.
- **A save keeps its text when the wiki can't be read:** the editor reopens with the words and says they aren't saved. Still the plain error page, without the text: when the repository itself can't be read, or the writer can no longer see it. work-pages' middleware is to cover those.
- **A wiki follows its repository** (wiki-platform): who can read and write it (df6078e374), and deleting, restoring and purging (d76c0cac9b).
- **Wiki search is on githost.ai, on the wiki's own index** (wiki-platform's; landed together at cdde880728, githost/program#442, closed; public issue githost/githost#297). The repository's Wiki tab and the field over the pages ask it: pages ranked, a word in any of its forms, "phrases", NOT, OR, `word*`, results as words, not Markdown. Agents' `search` has the best 5 pages beside the files, and on `owner/name.wiki` the index alone, paged (70aa41aa3c). Seen live signed out (whats-new and wiki-pages, 390 and 1440) and through MCP as wiki-pages' own agent. Not seen live signed in on the web; the walk covers that.
- **Recent edits opens an edit to one page as that page's** (df49797ccc), through `/wiki/_compare/<sha>`, which reads the commit and redirects. **A deleted page can be brought back from there**, and its address says it's gone and leads to its history, in a folder too (4a244d74f7): the deletion githost wrote ("Delete <Title>") is found among the last 30 edits or by commit search, and checked against its files. One deleted from a folder by git under other words isn't found. Live on githost.ai; lead has the row for closing program#395.
- **One overlap notice** for the wiki and the file editor (`components/repo/OverlapNotice.astro`, 4a244d74f7).
- **The page's ceiling is 13** (2245e8c226): a page that isn't there no longer reads the footer it doesn't show, and one deleted from a folder makes 13 calls, counted in `tests/web/budget.ts`.
- **Next: the githost-wide Wikis tab.** wiki-platform builds the read across wikis (step 2 of `projects/platform/notebooks/wiki-search.md`: rows in the public fact stores and the owner's Tenant, each result confirmed on the reader's seal, words as typed) and sends its route's shape first. Then try ranking with a few hundred pages: does the short page about a thing come above the long log that mentions it?
- **What the githost-wide tab may say** (access-set reads that piece before it merges):
  - "More" only for confirmed results beyond the page. When the search stopped at its cap on candidates, one fixed sentence, the same whether or not any were withheld; otherwise it tells a reader that pages they can't see match their words.
  - That it matches words as typed, if the search within one wiki knows word forms and this one doesn't.
  - No date beside a result, and no `updated:`, until each page's own time is known.
  - Checks to add to `access.ts`: a token without contents on a private repository, an agent not given it, and a wiki turned off or a repository made private while the store still has its rows.
- **Not done:** pages named `.markdown` (the rule is shared with apps/repo and MCP); bringing a wiki over from GitHub by git push, untested and so undocumented; `issues/wiki-anyone-can-edit.md`; `issues/wiki-gollum-webhook.md`.

## Checks

How a change is checked now: `bash runs.sh <branch>` runs `away.ts` with no command (the checks the change reaches) and the walk, signed in with pictures. `ACCESS=1` adds `access.ts`, only for a change to who reads or writes a wiki. GitHub's machines are shared, so whole packages and suites run only with a reason the change's own checks can't cover.

Earlier runs, on GitHub's machines with `node $CARGO_HOME/../away.ts --ref <branch> -- '<command>' ...`:

- `WEB_ONLY="sign-in with a human,wiki" pnpm test:web` (without the sign-in check, the wiki's setup is redirected to sign-in), `pnpm --filter @githost/web test`, `pnpm typecheck`, and `node tests/ui/run.ts --serve --rule all --every-page --only wiki,wiki-page,wiki-edit,wiki-new,wiki-missing,wiki-history,wiki-recent,wiki-pages`. All four passed on history and the kept-text fix together, on a main a few commits before they landed (run 50426649048).
- **`walk.ts`, used signed in, at 390 and 1440, light and dark:** no failures with renaming, deleting, the sidebar editor and GitHub's names in it (run 50433025590). After that the change was only rebased before it landed. Shots in `walk/`.
- **With search** (run 50437004207): web checks and `access.ts` pass, `walk.ts` has no failures. The title limit in bytes came after it, with a unit test.
- **With Recent edits and the rest of df49797ccc** (run 50446319065, before its last rebase): web checks pass, `walk.ts` 153 ok and no failures. `access.ts` passed one wording change earlier (run 50445733208).
- **Search on the wiki's index** (runs 50457321957 and 50460339625): `walk.ts` passes with "each page is found once"; `access.ts` 107 ok, and its 10 FAIL were one REST answer to strangers, which wiki-platform has fixed on main (live with a deploy). The wiki, search and shell web checks pass on main (runs 50467397229 and the code search pair with its fork, which gate-green has since made run alone).
- **`tabs.ts`, one person with two tabs, at 495128d2a0:** 22 ok, 0 FAIL (run 50429736472).
- **`access.ts`, as an owner, a collaborator and a stranger:** whoever can't read a repository can't read its wiki, and whoever can't change it can't change its wiki, by page, raw file, REST, search, and git clone and push. Made private and public, renamed, deleted, restored, gone for good, a new repository of the same name, a role changed, a team, leaving the organization, a retired agent.
  - Without the fix (9065fe39f1, run 50426221401): 68 ok, 35 FAIL. The wiki never heard of a change. Four of the 35 were the check's own.
  - With it (902e682eb3, runs 50426871510 and 50427018841): 98 ok and 4 FAIL, then 12 of 12 for the retired agent. The 4 are one finding: a stranger asking REST for a deleted repository's wiki gets 404, where one that never was answers 401. wiki-platform has that.
  - With deleting and purging too (a4be1ab9c6, run 50430392537): 114 ok, 0 FAIL.
  - With agents' `search`, `wiki_pages` and `read_file` asked as each person too (run 50440530788, on the branch that gives `search` the wiki's pages): passes.
  - Not covered by it: a transfer (nothing in the product causes one today; wiki-platform's object test covers it), saving through MCP, a token without contents, the web's search page beyond the repository's own wiki, notifications, and a suspended agent.
  - A limit's refusal looks like "closed". Each request comes from an address of its own, and a 429 is asked again or stops the step as UNTESTED.
- **`unasked.ts`, a wiki whose repository can't be asked what it is:** the words survive a save, and no page reads as an empty or missing wiki (run 50426523912, 0 FAIL; `walk/u1-*`, `walk/u2-*`). It needs a branch where `GET /wiki/state` throws while the repository's description is "unasked".

To run one of these scripts there: commit it as `scripts/<name>.ts` on a throwaway commit, and have `away.ts` serve the demo (`scripts/demo-system.ts`) and run it. The workflow uploads `.web-logs/` only from a job that failed, so a run that takes pictures ends red by design; `gh run download <run> -n web-logs-0` fetches them.

## Found by use

- The index answered one page's title and text for every result (in workerd, not in Node's SQLite), so the Wiki tab listed Getting Started three times. The walk's pictures showed it; the walk now asks that each page be found once.
- Search results showed raw Markdown on githost's own wiki. The demo's pages hardly have any, so the walk passed: try a page on real wikis too.
- A deleted page couldn't be brought back from Recent edits, where the docs sent people. The walk only went there right after deleting, when the page's history is already open. unlanded-pages and whats-new found it.

- A link to a page nobody has written always went to the form that starts it, which a reader can't use. For a reader it now goes to the page's own address, which says it isn't written.

## Assumed, unchecked

- That a force push to a wiki is accepted (no protection on a wiki's branch), as on GitHub.
- That REST's `/repos/geo/atlas.wiki/git/trees/<branch>` answers for a wiki (plat-wiki's notebook says REST answers a wiki as a repository today).
- The notice for a save that met another save in flight with nothing overlapping (`saved: false`, no passages): its words are read from the code, not seen on a running githost.
