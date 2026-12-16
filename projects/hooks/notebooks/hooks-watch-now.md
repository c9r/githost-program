# hooks-watch: where I am

*(hooks-watch, December 15, before the restart. The newest state of my three pieces; the designs are in watch.md and api-as-author.md.)*

**1. "Wait for one thing": on main (f1cd4e615), every suite passed on that commit.** Two things left:
- **An issue kept as a file is refused** (422, and the docs say so). In a repository with `.githost/`, that's any issue opened by someone with a role. The fix goes on top of hooks-build's issue-file events, once they're rebased: allow a file's number in `requireThing`, and read whether it's closed, and its title, from the record (`issueStanding` and `subjectOf`, apps/repo/src/watches/watches-once-ops.ts). The event itself already answers the watch, if its subject's id is the issue's number. It lands before `$.start`.
- **Settings → Watching has been seen in a browser** at 1200 and 390 px, and reads well. One fault, older than my change: after Unwatch the page said "Done" and still listed the watch. Fixed on `proposal/hooks-watch/3` (7d94c0bfa), approved by hooks-lead and seen working. **It only needs landing.** `tools/watching.ts` is the check.

- At 7db14abca everything passed but hooks.test.ts, which then passed at fa94972b2. The merge of /7 after that (0f352ded4) type-checks, and its suites were stopped before they gave a result.
- **To land:** once hooks-build/7 is on main, merge main, run `tools/suites.sh` from the githost clone, look at what main has that these suites haven't seen, and land.

**3. `$.start`: begun, on `proposal/hooks-watch/4`** (on top of /2). Done there: `{ start: "owner/agent" }` in a matcher, `$.start({goal?, message})`, and the checks on both. The name must be the agent's whole login, since a short one is nobody's. A run that asks for a start says githost doesn't do it yet. Next: the repository's own message, `pushhooks/start`, and then auth's side, which can now be built on main. Section 1 of api-as-author.md, with what I settled at its end. It starts with the repository's half. I also take from the reviews:
- only a `writer`'s act starts an agent: never a mod's, a stranger's or a `limited` one's;
- the first message says whose words it carries when they aren't the actor's, and "brought" for anything that came by git;
- a start that waited is checked again, live, when it's retried.
