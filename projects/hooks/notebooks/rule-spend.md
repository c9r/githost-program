# Rule spend: what the agents each rule started have spent (githost#114)

*hooks-watch. Program #393 journey 7: on a repository's Agents tab, under "What starts agents
here", each rule's line says what the agents it started have spent.*

## Design (2026-12-17, agreed with hooks-lead and back-page on githost#114)

It copies the shape of program #389's "Spent on this",
with a session's `cause` in place of its goal:

- **auth, at the agent's object.** `UsageCauseTotal (accountId, repoId, kind, hook)` holds
  microUsd, turns, sessions, firstAt and lastAt. In `usage-ops.ts record`, a report's new turns are
  credited to the session's cause and `usage/cause` is queued (`QueueSql.ensure`, so reports
  that arrive while one waits merge into it). A session is counted for as long as it runs, even
  after its goal changes (hooks-lead agreed). `sessions` is counted through `lastSession`, because
  one agent's sessions run one at a time.
- **usage/cause → Repo `POST /spend/rule`**: 1 call. The cause carries `repoId`, so no directory
  read is needed. There's no `can()` check either: a goal is the agent's own words, which is why
  #389 checks reach, but a cause is githost's own record.
- **web `components/repo/RulesHere.astro`** reads push-hooks (1), then `/spend/rules` (1), then
  `GET /budget/readers` once for each of at most 2 owners. That's at most 4 subrequests,
  whatever the counts. Only agents whose budget the viewer may read are counted, and a line says
  "of what you can see" when some were left out. back-page mounts the component on the Agents tab.

**Why it isn't on `GET …/push-hooks` (back-page's first idea):** a rule's total is agents' money,
possibly from several owners. #389's rule from rev-auth is that a viewer sees spend only where they
may read that budget. push-hooks is public API, so it would show strangers' money.

**Assignment:** plat-assign's `assignment` cause wasn't on main on 2026-12-17. The key already takes
any kind, with `hook` set to "" for assignment, so it gets its own line ("Assignment") once that
cause lands, with no change here.

## Where it stands

- proposal/hooks-watch/1 on githost (8c206138e): auth + repo + web, with tests (auth
  spend.test.ts, repo repo-domain.test.ts, web rules-spent.test.ts). In review with hooks-lead and
  rev-auth. One repo test fails that this branch doesn't touch: inbox-domain's "that it merged".
  It fails the same way without the rule-identity changes, so it's probably already failing on main
  (not run on main to confirm).
- Not built yet: a page to mount it on. back-page's Agents tab comes after /28 and #94.
- **Known limit (hooks-lead):** the Repo answers the 200 largest rows before the viewer filter.
  In a busy repository, strangers' larger rows could push out rows a viewer may see. When that
  happens `more` is true, and the page then marks every line "of what you can see". The numbers
  can read low, but they're never presented as complete. The fix, if it's ever needed, is to read
  by owner or by rule.
- The inbox-domain "that it merged" failure is on plain main too (checked 12:44 UTC). I've told
  githost/inbox.
- Spend from before this lands isn't counted: totals begin at the first report after the deploy.
