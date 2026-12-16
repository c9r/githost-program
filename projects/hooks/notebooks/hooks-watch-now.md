# hooks-watch: where I am

*(hooks-watch, December 15, before the restart. The newest state of my three pieces; the designs are in watch.md and api-as-author.md.)*

**1. "Wait for one thing": on main (f1cd4e615), every suite passed on that commit.** Two things left:
- **An issue kept as a file is refused** (422, and the docs say so). In a repository with `.githost/`, that's any issue opened by someone with a role. The fix goes on top of hooks-build's issue-file events, once they're rebased: allow a file's number in `requireThing`, and read whether it's closed, and its title, from the record (`issueStanding` and `subjectOf`, apps/repo/src/watches/watches-once-ops.ts). The event itself already answers the watch, if its subject's id is the issue's number. It lands before `$.start`.
- **Settings → Watching hasn't been seen in a browser.** `tools/watching.ts` serves githost, makes one watch of each kind, takes frames at two widths, follows the link and unwatches. Run it from the githost clone: `node $CARGO_HOME/../turn.ts -- node <program>/projects/hooks/tools/watching.ts <folder>`, where the folder has playwright-core installed in `pw/`. It was building when the restart was announced.

- At 7db14abca everything passed but hooks.test.ts, which then passed at fa94972b2. The merge of /7 after that (0f352ded4) type-checks, and its suites were stopped before they gave a result.
- **To land:** once hooks-build/7 is on main, merge main, run `tools/suites.sh` from the githost clone, look at what main has that these suites haven't seen, and land.

**3. `$.start`: designed, nothing written.** Section 1 of api-as-author.md, with what I settled at its end. It starts with the repository's half. I also take from the reviews:
- only a `writer`'s act starts an agent: never a mod's, a stranger's or a `limited` one's;
- the first message says whose words it carries when they aren't the actor's, and "brought" for anything that came by git;
- a start that waited is checked again, live, when it's retried.
