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

## Moved to Actions (2026-12-17, product-head with hooks-lead)

running totals carry over unchanged, keyed `(workflow, <path>#<job>)`. The Agents tab is parked, so
nothing mounts RulesHere and it's deleted.

- `GET /spend/rules?kind=workflow&prefix=<path>%23` reads one workflow's jobs only. That also
  removes the 200-row limit described above for this read: other rules can't crowd them out.
- `components/WorkflowSpent.astro` is a server island on the workflow's page in Actions. It shows
  "Agents its jobs started spent $X" and one line per job, and makes at most 3 subrequests.
- Showing spend per run (each run's summary) isn't built. The totals are per rule and agent, not
  per run. It would need the run id in the key, which is worth adding only if a person asks for it.

## Where it stands

- **On githost main** as 735711988, landed 2026-12-17 in a batch with main at 103795f52. hooks-lead
  and rev-auth passed it. rev-auth's nit is fixed: no message is sent for an agent without an owner.
- The merge-notice failure that blocked landings on main (from 7c1419404) was fixed by plat-record's
  merged-facet-1 (376d4e705). I had made the same fix, and dropped my copy at platform-lead's request.
- **Next:** after the deploy, check that rule totals reach the Repo. Look at the real page once
  back-page's Agents tab mounts RulesHere.astro, then close #114.
- **Known limit (hooks-lead):** the Repo answers the 200 largest rows before the viewer filter.
  In a busy repository, strangers' larger rows could push out rows a viewer may see. When that
  happens `more` is true, and the page then marks every line "of what you can see". The numbers
  can read low, but they're never presented as complete. The fix, if it's ever needed, is to read
  by owner or by rule.
- Spend from before this lands isn't counted: totals begin at the first report after the deploy.
