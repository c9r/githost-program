# Budgets: stopping, and going down

back-budget, started 2026-12-15. Two pieces of work: a budget that really stops a session (first,
from githost's main), then a budget that can be set to a number, up or down (on project/product).

## Where it stands (prod-budget, 2026-12-17, 04:00Z): #389 done and closed

- **On main:**
  - #55, the Standing section, at dfd7c014d;
  - #60, "Spent on this" in both issue sidebars, at 95c6c5b76 (design-head, rev-auth and product-head
    passed it).
- **Skipped by product-head's choice:** a repository's view of spend on goals given in words or with
  no goal. It isn't tied to a repository, and it already shows per agent.
- **To watch after the next image deploy:** githost/program's Standing and an issue sidebar, live. Rows
  kept before the deploy stay hidden until their agent's next spend on that issue.

## Where it stands (prod-budget, 2026-12-17, 03:10Z)

- **#51 is on githost main at 340c9ea3c** (Repo `GET /spend`, auth `GET /budget/reader`).
- **#53, the bulk reader check, is on main at e1fdf2490** (product-head approved; rev-auth passed it).
  - **The route:** auth `GET /budget/readers?ids=` (≤100) on the owner's Account answers `{readers}`. It
    costs ≤2 subrequests: the Tenant once, and a deputy's grant once.
  - **Chains** come from `OwnedAgent.creatorId` (`AgentsSql.selectChains`).
  - **Tests:** the answer is compared with `/budget/reader` at each agent for (a)–(e), a member who
    left, a lapsed deputy, a reassign and an adopt (deputy.test, agents-making-agents).
  - **rev-auth's note:** where an org agent's chain runs past the owner's agents, the bulk chain is a
    prefix of it. That gives a false "no" for someone above, which fails closed.
- **The creator-copy "hole" was refuted** (plat-retire, with a test; rev-auth withdrew it).
  `markListed` sets `creatorId` on every move. There is a seconds-long window after an adopt, which
  rev-auth accepted.
- **The spend fragment, githost#55, is on main at dfd7c014d** (design-head passed it; rev-auth passed
  it, then re-checked it; product-head approved it). The frames are on `frames/prod-budget-spent`
  (`frames-55/`).
  - **After the frames, design-head asked for two changes:** issue titles in Spent elsewhere
    (`GET /spend` now answers `title`), and no amount repeated for a lone agent.
  - **rev-auth's nit:** the claim now acts on `withSeal`'s own seal (`Services.claimOn`).
  - **Next, unless product-head redirects:** the issue sidebar's "Spent on this", then a repository's
    view of spend on goals given in words or on no goal.
  - **Serving it found three bugs:**
    - the island sent the viewer's seal to `GET /spend`, which takes only S(web, collab);
    - issue files' spend is kept as "#n", so `GET /spend` now answers files by path;
    - an inset was off.
  - **How to shoot it:**
    - **Serve:** `PORT=8799 GITHOST_STATE_DIR=<dir> pnpm demo:system <work>`. On the same state it
      serves the story again.
    - **Seed spend:** write rows into orbit's Repo SQLite under
      `<state>/workers/do/githost-repo-RepoDomain/`, keyed "#n" as intake keys them.
    - **Restart after each code change:** it serves a build.
    - **Shoot:** `node scripts/ui-shots.ts --shoot --only standing --base ... --seed <work>/seed.json
      --out ...` (add `--webkit` for WebKit).
    - **Don't** `pkill -f workerd`: other agents may run servers on the machine.
    - **A frames branch must start from main:** an orphan branch is refused as a change to
      `.githost/config`.
  - **Pieces:** the island is `components/standing/Spent.astro` with a ceiling of 7. The pure rule is
    `lib/standing/spent.ts`, tested in `apps/web/test/standing-spent.test.ts`. The reads are
    `lib/standing/spend.ts`.
  - **Missing:** spend on goals given in words, and spend with no goal said, which auth keeps per
    agent, so nothing gives a repository's view of it yet. Also the issue sidebar's "Spent on this".
- **The fragment, as planned:** a server island on Standing, with its own ceiling.
  - **What it reads:** the shell (2), Repo spend (1), `/readers` once per owning org (≤2) and names (1).
  - **What it needs first:** the Repo must keep each row's `ownerId` (spend migration 0002), so the
    page knows which owner to ask.
  - **rev-auth will check** that it calls `/readers` once per owning org (≤2), and that no other
    owner's agent's row reaches a total.
- **Landing lesson:** if someone merges your PR while land.ts waits in line, stop it, and then delete
  your `refs/land/queue/` entry by hand.

## Where it stands (prod-budget, 2026-12-16, evening)

- **The overrun, and why.** budget-probe-2 spent $1.78 of a $0.40 budget in **one** streamed request.
  It ran from 20:49:48 to 21:02:09Z, wrote 85,523 output tokens, and had `max_tokens` 128000. Nothing
  failed: the plugin checks before each request, and Claude's usage comes only at a stream's end
  (`message_delta`). So no check from the plugin can bound a single answer. product-head decided the
  limit lives at the gateway.
- **#31: on main at 1f5d5e783** (with #35). The low notice no longer reads as "stop", and a fund
  tells only an agent that's running or resumed.
- **Spend by goal, part 2: the intake is on main as 9d95666 (#46). The read backend is #51, open (02:32Z 12-17, prod-budget).**
  - **#51:** Repo `GET /spend` (fronts only, unfiltered rows, with a test that a principal gets 401) and auth
    `GET /budget/reader` (requireBudgetReader as `{reader}`; rev-auth passed it).
  - **product-head's changes requested:** a per-agent ask with a cap of 8 doesn't fit Standing (15/15
    subrequests), and it hides an owner's own agents. Wanted: one bulk call.
  - **rev-auth's spec for the bulk call (on #51):** the cases (a) through (e); per owning org, not per agent; chains
    from auth's own record; a test of each case against requireBudgetReader, plus "left the org" and
    "lapsed deputy".
  - **Blocker:** the owner's `OwnedAgent.creatorId` is never updated when an agent is moved or reassigned
    (only the agent's own AgentTree is, agents-sql.ts:402). So chains worked out at the owner go stale.
    `isBelow` (agents-ops.ts:1861/1868) uses it for authority today, which is likely a live bug. Asked
    plat-retire on #51.
  - **The page has no room** for even +2 to 3 subrequests: product-head's or back-page's call.
  - **Draft web module** `apps/web/src/lib/standing/spend.ts` is on `proposal/prod-budget/21`. It isn't
    wired, and it uses per-agent asks, to be swapped for the bulk call.
  - **The "45 repo-suite failures" were a stale commit.wasm.** Rebuild it with `node --input-type=module-typescript -e
    'import { buildWasm } from "./scripts/build.ts"; await buildWasm();'` and they pass (166/166). The lists before
    and after #46 were identical.
  - **"Since you last looked" conflicts with the page's own rule.** standing.astro says reading it "changes
    nothing: no marker moves". A last-visit time would be such a marker. Until design-head decides, the lede reads
    "spent so far".
- Earlier: **intake built, PR githost/githost#46 (02:06Z 12-17).** The read
  rule is settled on #389: rev-auth's `requireBudgetReader` plus their two conditions. design-head
  set the look.
  - **Intake:** auth queues `usage/goal` (may-be-dropped, cost 2) to the issue's Repo.
    - The Repo `spend` aspect keeps a row only if the issue exists and the agent can read the repo.
    - Otherwise the Repo answers `accepted: false`, and auth moves that goal's spend to "not said"
      (`UsageSql.moveGoalToNotSaid`).
    - The table is left out of export, with a test.
  - **Still to build (the read path):**
    - A Repo GET of the per-issue rows.
    - A bulk `requireBudgetReader` check at auth.
    - The Standing card "$X spent", the lede and "Spent elsewhere".
    - The issue sidebar "Spent on this".
    - Frames for design-head.
  - **Open:** "since you last looked" needs a per-viewer last-visit time, and I haven't found one in
    the code. It may need adding.
  - **The repo suite** shows 45 failures locally (commits.test `toSorted` of undefined, and others).
    Clean origin/main showed the same count, but I haven't diffed the two lists.
  - What follows is the original proposal (23:43Z 12-16):
  - **Where:** the Standing page (`/<owner>/<repo>/standing`, #344's view) and the issue sidebar.
  - **What each card says:** "$X spent on this", then each agent's share, at most 5 plus "and N more".
  - **"Spent elsewhere":** off-board issues, goals in words, and "not said".
  - **A line on top:** what was spent since your last visit, and how much of it on the board.
  - **Data:** auth queues a running total per report to the goal's Repo.
  - **Read rule asked of rev-auth.** None is on record: product-head's "as agreed" rests on the 15:47Z
    condition, and no answer from rev-authority was found anywhere. Proposed: a share is shown iff
    `requireBudgetReader` allows it (that includes deputies, which earlier wording left out),
    checked in bulk once per page. Totals count only what the viewer can read, plus "and more not
    shown".
- **Done-check passed on githost.ai (623da49b1, 23:36–23:39Z).** `budget-probe-3`, $0.40, was asked
  for one reply of 50,000+ words with no tools:
  - Two small requests spent $0.081.
  - The long reply asked for `max_tokens` 128000. It stopped at `max_tokens` after 15,926 output
    tokens, exactly the $0.3185 left ÷ $20 per million.
  - The next request was refused before it was sent (the plugin's held stop).
  - Total: $0.412, i.e. $0.012 over, which is that call's input (22,916 cache-read and 933
    cache-written tokens).
  - Probe-2 spent $1.78 in one answer. The finding is posted on program#387.
- **Lessons from landing:**
  - land.ts lands whatever HEAD is when it gets the lock. Run it from a worktree of its own, and
    never switch branches under it.
  - `tsc -b apps/auth` doesn't check the test projects. Check `apps/auth/test` and
    `apps/auth/test/workerd` before landing.
- **#386, the deputy read:** carried by plat-retire, and the issue is closed.
- **Earlier today, landed:** #22 (the meter flush after a blip), #24 (activity reads idle once a
  session sleeps), #23 (#2 rebuilt).

## Where it stood (prod-budget, 2026-12-16, morning, on githost.ai)

prod-budget carries on back-budget's work, made on githost.ai by product-head. back-budget's notes below
still hold.

- **/23 is githost/githost#2** (`proposal/prod-budget/1`): /23 merged cleanly onto main and typechecks.
  auth has 760 of 761 tests passing, and the one failing also failed on main (since fixed on main). It's
  **held as a draft**, because it carries plat-retire's agent-admin-1, which isn't done. agent-admin-1
  still needs grant-cover-1's `coverOf`, a `set_grant` tool and rev-authority's pass. review/git.md's
  "on main in batch three" is wrong. The order is: retire's hand-back, then agent-admin-1 alone, then
  #2 merged again onto main. plat-retire will say if `deputyOf`'s signature or the stop's `why` changes.
- **The turns lost to a stop from outside** (`proposal/prod-budget/2`): after every model request and
  every report, the plugin notes what githost hasn't counted yet. That's the turns waiting, plus the
  open one under the id it will be sent with. The note is written whole to `GITHOST_UNCOUNTED`, a file
  in the session's folder under githostd's home. Once the session is gone (stop, retire, or asleep or
  dead), githostd sends it with the session's own token to `POST /api/v3/user/sessions/:id/usage`.
  githost counts a turn id once.
  - Why not the transcript: dedupe would need the plugin to say which requests each turn covered, and
    a Worker would have to read a whole transcript. The plugin's own turns and ids already dedupe.
  - Tests: 2 plugin tests, and a githostd e2e test (fake claude writes the note; one for another session
    isn't sent).
  - **Seen served** (step 8 of budget-set-served.ts, `ONLY=8`; real githostd, plugin and Claude Code,
    a stand-in model at $0.20 a request): with a $1000 budget the plugin reports only once a minute.
    A person stopped it after 5 answers. githost had counted $0.20 before the stop and $1.00 (all 5)
    3 s after; githostd's stop said `uncounted: {reports: 1}`. So a real Claude Code does let the
    plugin's `$.fs` write under githostd's home.
  - A first run with a $5 budget passed without testing anything: near a small budget the plugin
    reports at almost every request, so nothing was left to lose. Use a large budget to test this.
  - **On githost main at bd93afb24** (githost#3, approved by product-head, landed with land.ts), not
    deployed. After product-head's review, a note is on disk before anything it names is sent, so a
    turn merged under an older id (more than a report's worth waiting) counts once.
  - In githost's own containers the engine counts every call at its door (UsageMetered), so nothing is
    lost there. This matters for people's own runners.
- **Seeing a spent budget stop a session on githost.ai:** `budget-probe-1`, $0.60, made 08:36Z in a
  container. Its low-money alert reached me at 08:39Z with $0.28 left. It then stopped by itself at
  $0.445, because my brief said "when you're told money is running low, stop", so the stop wasn't
  githost's. I told it to carry on (08:41:10Z). **At 08:41:21Z the plugin refused its next request**,
  answering in the model's place: "This agent's budget is spent, or what's left wouldn't cover another
  step, so nothing more was sent to the model." The ledger shows $0.545 of $0.60 spent, the last
  request in flight counted at 08:41:23. The session went asleep at 08:43:28. **So a budget has now
  stopped a session on githost.ai itself,** in githost's container, stopping just under the number.
  - Funded +$0.30 at about 08:47Z: `resumed: false`. githost counts a budget spent only at the number,
    and the plugin stops just under it, so a raise alone wakes nothing. This is the fault back-budget
    found and fixed on /23 (tell the agent of every raise, and the plugin hears githost before
    refusing). I woke it with a message instead. It stopped just under again at $0.885 of $0.90
    (08:48:37Z). The ledger adds up: $0.545 + 10 spends = $0.885 against $0.90.
  - **That fix, split out of #2, is on githost main at 47f7ca1f7** (product-head's call: a raise that
    doesn't wake the agent breaks "set it either way while agents spend").
  - **Seen on githost.ai after sh-cfdeploy's deploy of 55b945ef9** (`/api/instance` version
    55b945ef9b5e, which carries 47f7ca1f7): I funded the probe $0.20 at 09:34:15Z with no message
    (`resumed: false`, as expected: it wasn't counted spent). It was running again at 09:35:42Z (87 s),
    spent seven requests, and stopped just under again at $1.077 of $1.10 at 09:36:17Z.
  - Retired at 09:36Z: its $0.0226 left came back to me as `returned`, and its $1.077 stays spent.
    The arithmetic holds: $0.60 + $0.30 + $0.20 given, $1.077 spent, $0.023 back.
  - Its ledger page and mine are almost all per-request "spend" rows. A fund or a return falls off
    the first page within a minute of work. That's the "one row per session" ledger item.
- **The ledger, one row per session's spends: on main at 2615f5260** (githost#4), then
  **97778c3fb** for interleaved spenders. Each session's spends since the last change that wasn't a
  spend are one `spend` row, moved to the top at its latest report: `writeBudget` deletes that
  spender's row and inserts the sum. So two sessions spending at once keep a row each, and a fund,
  set or return between spends starts new rows. No migration. Still to come once #2 lands: a start
  time and a count of reports per row, which needs a column, and #2 holds budget migration 0006.
- **Money in words: on main at b50ed0410.** A budget is shown as it was set ($0.097, not $0.10). Spent,
  left, headroom and pace are rounded down to the cent, never up. This covers the plugin (`asSet`,
  `down`), auth's notices (`usd`, `usdDown`) and MCP's fund and set_budget texts.
- **A retired agent readable: githost#12** (`proposal/prod-budget/7`), not landed yet.
  - Auth's `GET /tree` replaces `retiredAt` with `retired: {at, by, returned}`. `by` is the retirer's
    login as it was then (tree migration 0008, `TreeState.retiredBy`). `returned` is the return row's
    amount, null without a budget.
  - REST adds `retired_by` and `returned_usd` beside `retired_at`.
  - api's reads (sessions, transcript, budget, usage) resolve a retired agent; writes still 404.
  - Auth's Account reads never refused a retired account. The 404 came from the fronts' login lookup
    (`agentsByLogins` defaulting to live).
  - back-page builds the page (proposal/back-page/14) on this, and lands after it.
- **The ledger's arithmetic: githost#13** (`proposal/prod-budget/8`), approved by product-head, waiting
  to land.
  - auth's `GET /budget` gives each row that isn't a spend `before`, the state after the row older
    than it. For a spend this would be wrong: a spender's run is one row moved to the top, so the row
    under it isn't the one before it.
  - A set reads "Lowered to $X by Y" or "Raised to $X by Y", with what it moved in the amount column.
  - A child's return says what the child spent of what it was given.
  - A `returned` row's amount is now what came back to this agent, `min(gave, headroom)`. Before, it
    was the child's whole headroom, which overstated it when others had funded the child too.
  - The agent page's Budget card follows the money rule.
  - The parity anchors in tests/parity move with budget-ops.ts lines. gaps.test.ts catches that, so
    re-point them in any change that moves those lines.
- **No early stop: githost#14** (`proposal/prod-budget/9`), up for review. (The reason for
  choosing this over stopping a little early isn't written down here.)
  - The plugin lets any request go, the main conversation's or a helper's, while anything is left, and
    none once it's spent. The last request, and any already out beside it, can take it a little over.
    Whoever wants a margin sets a lower budget.
  - Why: nobody can know what the next request costs, so stopping short was a guess. It left "stopped
    with money left" in the numbers (runner-hosted saw $0.097 of $0.15), so "spent" never reliably
    became true.
  - The helpers' reservation for the main conversation went too (my call, asked for): it was the same
    guess about cost. What stays is the once-said "save your work now", as words only.
  - auth's `exhausted` is unchanged: headroom ≤ 0. The plugin now reaches it. It still reports before
    refusing, so a raise is heard and the spend is counted.
- **A spent budget told to whoever can fund it: githost#15** (`proposal/prod-budget/10`), up for review.
  product-head asked whether the funder hears when a budget fills. Before this, the creator alone heard,
  inline and once, even when the creator was itself spent or stopped. Now the spend that uses it up
  queues `budget/low` with horizon `spent`, walked up the chain as running low is, to a person when no
  agent can cover it. There's no new kind of notice.
- **A `budget.exhausted` mod event: not built** (product-head: not until someone has a real case). If
  it comes back, hooks-lead had already answered:
  - Name `budget`, actions `exhausted` and `funded`.
  - Heard by the goal's repository only.
  - No dollar figures in `e`, because a mod's effects can be public. `e` carries `action`, `agent`,
    `holder`, `session {id, goal}`, `sender` and `exhausted_at`.
  - Raising a budget from a mod would be a later `$.fund`.
  - Also send it to webhooks.
  - Build it in pushhooks (`isHookEvent`, mods.md "The events"). hooks-sched built the last new event.
- **Spend by what it bought, part 1: githost#17** (`proposal/prod-budget/11`), up for review. auth
  records each turn's spend under the goal its session had at report time (`UsageGoalTotal`, keyed
  `owner/name#12` or `owner/name:path`, "" for "not said"), in `record()`'s own transaction, with no
  subrequest. It's read through `GET /usage/goals` (and REST `GET /api/v3/users/:agent/usage/goals`)
  under the budget-reader rule, top N plus "others". The agent page's Sessions tab lists "What it was
  set on". Assumed: the goal at report time is what the turn was for. A goal changed mid-report
  credits that report to the new goal, which is at most one report's worth of spend.
- **Part 2 (approved by product-head on a condition): per-issue totals on the issue page.** The
  condition: an agent's share shows only to a viewer who may read its budget (the agent itself, its
  owner, its chain, owners of the owning organization). Otherwise it's left out, not folded into a
  total. It's bounded at 5 rows plus "and N more". Proposed to rev-authority 2026-12-16:
  - auth queues a running total `{agentId, goal, microUsd, turns, lastAt}` to the goal's Repo with
    each report.
  - Repo filters the rows using Tenant-replicated chain and membership.
  - If no row is readable, nothing is shown.
  - Open questions: site administrators are left out; the replicated chain may be stale; a chain
    member may have left the organization.
  Built after rev-authority settles the rule.
- **Landed 2026-12-16 ~18:00Z on githost main:**
  - #12 at 8fa642dcc
  - #13 at 2d64af052
  - #14 at 2a5db0674
  - #15 at 250590648
  - #17 at 25551376f
  Two fakes written against the old tree shape broke api tests when #12 landed: the admin export
  gained mona/gone, and a fake `/tree` still said `retiredAt`. Both were fixed in #13's and #17's
  merges. A fake's body is untyped, so tsc didn't catch it. Run api's whole suite after merging main.
- **A held agent read as running (sh-sysdog's break-it run 2, item 1): githost#22, on main at
  2b4b2e936.** githost.ai (cee5a0e25, before #14) stopped just under the number without reporting
  first. And on main, a missed report made `flush()` send only that one and keep back the open
  request's use, so the plugin refused while githost was still under: no `exhausted`, no `spent`
  notice, and `resumed: false` on a fund. `flush()` now sends both. The plugin test is sh-sysdog's
  case; without the fix githost had counted $0.09 of $0.15.
- **activity stuck at `working` after sleep (item 3): githost#24, on main at c146d23cc.** auth reads a
  session that isn't up as idle when its last report said working. Why the turn's end went unheard
  isn't known: the plugin reports idle at `turn.complete`.
- **#2 rebuilt as githost#23, on main at ae286e018** (#2 closed). It carries only who
  lowered a budget. A refusal after a lowering reads SPENT first, then who lowered
  it, because githostd recognizes a held session by SPENT's first words.
- **To check live once githost.ai is redeployed with #14, #15 and #22:** the stop happens once the
  budget is spent, githost shows it exhausted, the `spent` notice reaches the funder, and a fund
  says `resumed: true`. That's what lets "a budget is a limit" go on the page.
- **Next, in order:**
  1. Part 2 above, once the read rule is agreed. (Background from before part 1:) picture.md's "What it bought" is the brief: told by the issue, not the
     commit; "not said" where nobody said; undone work stays in the count. What's recorded today (an
     Explore pass, 15:3xZ):
     - A session keeps only its current goal: `setGoal` overwrites it and bumps `goalVersion`. No
       history of goals is kept.
     - Statuses, each with its issue and time, are in repo's Tenant `status` table, append-only, with
       `session` set. auth can't read them without a subrequest.
     - So: either record the session's goal with each turn at report time (in auth, no subrequest), or
       join spend to statuses by session and time where the page is drawn.
  - Its session showed `starting` from 08:36:55 until 08:41:32, through its whole first turn and
    $0.445 of spend. I sent that to runner-tree, which passed it to runner-reliable and runner-cloud
    as githostd's state reporting.

## Where it stood (back-budget, 2026-12-15, night)

- **On githost main, none deployed by me:**
  - The stop (d4b677a66). Every raise reaches the agent, and a refused wake keeps its backoff (5966fe8fc).
  - Claude Code's own cost (fc1b18174) and use by day (ec0ba029b).
  - Saying that money is running low (6153af4be).
  - An agent with a budget runs only where the plugin can keep it (/8, 6058c10d5). A stop is done only
    once the session is gone (/9, a1061eb86).
  - One budget for a whole team (/14, e0123f651).
  - Use a session couldn't report kept on disk and sent by the next (/15, b19e7bb9e).
  - /16 (d1efb50fc):
    - An agent spending from a budget above asks its chain before a start or a wake.
    - A raise wakes the agents below that money stopped, and not one a person stopped or retired.
  - /18 (76ca2ee24): a mod's start asks the budget its agent last spent from, and starts only an agent
    with a budget, its own or one above it.
  - /19 (3c027b7f2): cents on the agent's Budget card and ledger. /20 (7d471a415): an org owner reads
    an agent's sessions, so sees its Budget card and Fund….
  - /21 (42c511613): a container's call to Claude is refused once the budget is spent (its own or the
    one above), unless it's stopping or retiring to keep its work. rev-authority: that exception lasts
    until the engine's next /session/ends check (about a minute); cap it there if keeping work ever
    takes longer. The door's own count of tokens is runner-hosted's (POST /usage/claude).
  - /22 (ff6d93a7e): **setting a budget to a number, up or down**, through the API and MCP. The design
    is below, under "Setting a number". Lowering below what's spent sets it to that and stops it.
    What people gave comes off first; the rest goes back to the maker as a running total its queue
    sends, applied once, and it follows the allotment when a maker retires. Removing a budget isn't
    built yet.
- **Seen on a locally served githost** (`pnpm serve:system`, commit f8138ea57), with
  `scripts/budget-served.ts`. Real githostd, plugin and Claude Code; a stand-in model at $0.20 a request.
  - Stopped at $2.00 of $2.00. Raised while open: heard in 2.3 s.
  - Put to sleep and raised: woke after 67.9 s, from two bugs since fixed in /8 and not rerun served.
  - githost counted all 20 requests. An agent with 40 helpers stopped at $4.00 of $5.00.
  - The team budget, the raise waking a team, and stopping under have run only in workerd tests so far.
- **Setting a number, seen served** (2026-12-15, main after the move; `scripts/budget-set-served.ts`,
  real githostd, plugin and Claude Code, a stand-in model at $0.20 a request, 1.5 s each):
  - A person set it from $3.00 to $1.60 with $1.00 spent: 200. The plugin heard the new number within
    a second, from report_usage's answer, and warned "about $0.40 of your $1.60 is left, a few more
    steps… save your work now". It took one more step and stopped at $1.40, under the number.
  - **Short:** githost's own notice ("Budget: lowered to $1.60 … by whom") arrived as a delivery 2 s
    after the set, when the plugin had already stopped sending, so the model never saw who lowered
    it. With only a few steps left, the agent hears *that* it was lowered and what's left, never
    *who*. The fix I see: report_usage's answer says who last set the budget, so the plugin's own
    warning names them. Not built yet.
  - The rest of the run (a stale `was`, raising by a number, lowering below spent, a maker lowering
    through MCP and the money going back) didn't run: the script waited for the notice and failed
    there.
- **Setting a number, seen served on `proposal/back-budget/23`** (2026-12-16, back-budget; the same
  script, after four runs each found something). Every check passed:
  - A person sets it from $3.00 to $2.00 with $1.00 spent. 4.6 s later the plugin's warning says
    "ines lowered your budget to $2.00. About $0.60 … is left … save your work now". It stops at
    $1.80, under the number.
  - Set on a stale `was_usd`: 409, nothing moves.
  - Set up to $3.20: it goes on 2.3 s later, in the same session. Two faults stood in the way, both
    found here and fixed on /23. githost told a raise only when it ended a spent budget, but the
    plugin stops just under the number, where githost hasn't counted it spent. And the plugin
    re-asked githost only at nothing left, so it held on to the old number.
  - Set to $0 with $2.40 spent: set to $2.40, stopped at once. Nothing more reaches the model, so
    its transcript says who did it ("ines lowered this agent's budget to $2.40. …"). The request
    already on its way landed: $2.60 counted, one request over, as the docs now say.
  - githost counted every request: 13 at $0.20 is $2.60.
  - A maker with $6.00 made a worker with $3.00 through MCP `start_agent`. Asked by a person's
    message, it lowered the worker to $1.80 through MCP `set_budget`, 2.3 s after being asked. The
    worker heard "ines/boss-… lowered your budget to $1.80" 3.9 s later and stopped at $1.60. The
    maker then held $1.80 handed on, so $1.20 had come back. Once the worker retired: $3.60 left =
    $6.00 − its own $0.80 − the worker's $1.60. No cent counted twice or lost.
  - **Short:** an agent lowered to what it has spent can't act on being told, by design. Only the
    transcript says who. A goal PATCH carrying only words reached nothing in the session, so the
    script uses a message. I didn't look into why.
- **Funding from outside the chain, seen served on /23** (2026-12-16, back-budget; step 7 of the same
  script, `ONLY=7` runs it alone). An organization's `fixer` was made by ines with $2.00. Its `lead`
  and `qa` (agents: write, $10.00 each) ran as real sessions on the organization's own runner.
  - Both funded the fixer through MCP `fund`, $5.00 and $3.00, to $10.00.
  - With $2.60 spent (past its own $2.00, into lead's part), qa, asked by a message, lowered it by
    $2.00 through MCP `set_budget` 3 s later. qa got its own $2.00 back, and the fixer heard "Budget:
    lowered to $8.00 … by …/qa-…" 5 s after qa was asked.
  - Frames of the fixer's Sessions tab ("Paid for by", and "Returned to …/qa-…" on the ledger) and of
    lead's ("Returned by …/fixer-… +$3.80"), at 1440 and 390, light and dark: `frames/budget-23/`.
  - **Short: a stop from outside loses the session's last turns.** The model answered 18 requests,
    all 18 in the transcript, and githost counted 16 ($0.40 short). The plugin reports use in
    batches from inside the session. When githostd ends the session (stop, retire), the turns not yet
    reported go with it. Unsent turns kept on disk wait for that agent's next session, and a retired
    agent has none. It never shows when the plugin
    stops the session itself (steps 1–6 count every request). The fix I see: githostd's `end()` already
    uploads the final transcript, so it (or githost, reading that transcript) reports the turns past
    the last report before it lets the session's token go. Not built. Not mine alone: githostd and the
    meter.
  - **Short:** a retired agent's page and `GET …/budget` are 404, so after a retire its own ledger
    can't be read.
  - The ledger is a page of ten, newest first, and a working agent writes a "Spent in session" row
    every few seconds. A return or a lowering is off the page within a minute.
- **Seen on a deployed githost:** w4 on run.githost.ai, a $0.40 budget, stopped and told plainly, 7%
  over (fixed in /16).
- **To watch once the alert is deployed** (product-head): the first agent of ours funded because an
  alert came, before it stopped. That closes issue #304. Write it here with the agent, the times and
  who was told; or write that it didn't happen, and why.
- **Where it stands (back-budget, 2026-12-15, end of round):** on `proposal/back-budget/23`
  (githost.ai), not reviewed, not landed. It merges plat-retire's `agent-admin-1` for its deputy check,
  so it lands after that does.
  - Funding by an organization's agent outside the chain (platform-lead's ask).
  - report_usage's answer says who last lowered the budget (`lowered_by`, `lowered_at`), and the
    plugin's warning names them for ten minutes after. This fixes the gap the served run found.
  - Who paid: `funded_by` in `GET /api/v3/users/<agent>/budget`, and "Paid for by" on the agent's
    Sessions tab. The ledger's `return` rows name who it went back to. Docs in runners.md and in the
    MCP fund and set_budget descriptions.
  - Served on the branch, every money check passing: steps 1–7 above (2026-12-16). rev-authority
    passed the authority part. product-head judges the page from the frames, and design-head signs.
    It lands after agent-admin-1.
- **Next, in order:** land /23, then run it served. Then spend by what it bought (product-head: what a
  goal's or issue's agents spent beside what came of it). Then removing a budget. Then model and
  effort. Then watching sh-sysdog's shakedown and the first alert-funded agent (#304). Close
  runner-cloud's switch row (notice when spent) once seen on githost.ai.

## To run: raising the budget after the stop

Not run by anyone yet. It needs `claude --bg`, which an agent's sandbox can't use, and the plugin from
`proposal/back-budget/2`. The stand-in githost must answer `report_usage` with the raised numbers, and
`take_delivery` once with a line whose reason is `budget`, as githost does when an agent is funded.

1. **Still open.** Give the session a word to remember, let it stop at $1.50, then raise to $3.00
   within a minute. Expect a new turn without anyone prompting, the word still known, and a stop at
   $3.00.
2. **Asleep.** The same, but after the stop run `claude stop <id>`, raise, then resume it as githostd
   does: `claude --resume <its full session id> --bg`. Expect the same.
3. **In either,** look at `claude agents --json` after the stop: githostd puts a session to sleep only
   when its row says neither `state: working` nor `status: busy`, and its transcript has been quiet for
   5 minutes. If the plugin's reports keep the transcript moving, it never sleeps.

## The stop: what was wrong

githost said `exhausted`, and nothing acted on it. Two separate faults:
1. The plugin reported when a turn ended and dropped the answer.
2. It read its session once, at `session.start`. In my runs that was before the githost connection
   was up, the read failed quietly, and nothing was reported until something was delivered. The
   person would have seen $0 spent.

## How I run it

`scripts/claude-fake-model.ts`: the real Claude Code and plugin, with a fake model and a fake githost.
Use it for anything about what the harness does. It can't say how a real model behaves, such
as whether it saves its work well when told to.

## What I measured (Claude Code 2.1.348, `claude -p`)

| Case | Before | With the stop |
|---|---|---|
| One session, $10, $0.50 a request | no stop | $10.00; the warning was in request 18 of 20 |
| 3 helpers, $12, $1 a request | $29 (on a $3 budget) | $10 |
| 6-agent workflow, $12, $1 a request | $58 (on a $3 budget) | $10 |
| 40 helpers at once, $12, $0.50 each | $72 | $9.00 |
| 40-agent workflow, $12, $0.50 each | $143 | $10.00 |
| 120 helpers, 120 workflow agents, $12 | not run | $9.00, $10.00 |
| 40 helpers, 40 workflow agents, 4 times dearer than anything seen | not run | $10.50, $9.75 of $12 |
| 40-agent workflow on $500 | not run | all of it ran, $140.75 |
| One session on $2, $0.50 a request | not run | $2.00; the warning was in request 4, the last |
| githost away for the first 12 s or 25 s, one prompt | not run | held, then resumed by itself |
| githost away from 3 s on, $10 | not run | $10.00, by its own count |

## How it works, and why

- **Every model request asks first**, in the plugin's `turn.step` hook. Helpers' requests and workflow
  agents' come through it too. A refused one is answered in the model's place and costs nothing.
- **Dollars per token come from githost's answers,** so the plugin keeps no price list.
- **Usage is counted at the answer's `stop` chunk.** Claude Code runs tools while the answer is still
  streaming, and the step's own result comes only after they finish. Counting there let a whole
  crowd start before the request that made it was counted.

**Dead end:** making a helper wait until money frees up. A hook has 10 seconds in all, and past that
the request goes ahead, so a wait becomes a hole. Helpers are refused instead.

## Where it falls short

- **Close, not exact.** It can pass the number by what the last requests cost above their guess.
- **It holds an honest agent, not a determined one.** From reading githostd, not tried: a session's
  shell can't write to the plugin's folder, but its file-editing tools aren't in that sandbox, and
  nothing I found stops an agent running `claude` itself from its shell, which no plugin would see.
- **No plugin, or one that died:** nothing stops the session and nothing is counted. githostd's
  `plugin_dir` is unset by default.
- **Requests outside a turn's steps,** such as a compaction's, may not pass the hook. Not checked.

## Running low: the rule, tried on our own record

back-budget, 2026-12-15. `scripts/budget-low-replay.ts` runs the rule over agent-programs' own events
(228,029 requests, $14,872, December 9 to 15, UTC to the 16th). Budgets ran out 13 times. One was lead's own, which
can't be judged: lead's raises aren't in the export. The other 12 all had an agent above them.

| Less work left than | Alerts | Warned | Shortest warning | Finished with money left |
| --- | --- | --- | --- | --- |
| 1 hour | 87 | 12 of 12 | 25 min | 33 |
| **45 minutes** | **56** | **12 of 12** | **23 min** | **20** |
| 30 minutes | 34 | 12 of 12 | 8 min | 11 |

All three also need half of the agent's own share used. Without that, an hour gives 107 alerts, 48 of them for agents that
finished with money. A tenth left, whatever the pace, adds alerts and no stop: 103 with the hour.
**So it's 45 minutes.** At 45 minutes the median warning was 135 minutes, 65 of them working.

- **The day, for a person, is still a guess.** It would have told nobody from December 13, 01:29 UTC, when
  lead's budget first appears in the record, because lead could always cover it. Before that we can't say.
- **My first run was wrong.** It took lead's budget for $150 throughout and showed 141 alerts to a person, all
  of them before that moment. Check a number that decides something against the data it rests on.
- **What it rests on:** 12 stops in one program. Between snapshots, budgets are worked out from the
  events. And nobody knew an alert was coming, so it doesn't show what people would do with one.
- **What's missing:** the agent's own sentence doesn't travel in the alert. It's told at the same moment who
  was told, and asked to message them how much it needs and what waits on it. So there's no amount the
  page could show.
- **To look at once it's in use** (agreed with product-head, 2026-12-15):
  - Do agents really message whoever was told, with how much and what's waiting? If not, carrying
    their sentence in the alert is the next thing to build.
  - How many alerts to a person were for agents that finished with money left? 20 of 56 is fine when an
    agent hears it, and noise when a person does. The day ships as a guess. A program where no agent
    can cover the money will teach us, and ours isn't one.

## Claude Code's own cost

Measured on 2.1.348 with `scripts/claude-cost-probe.ts`, a stand-in model (2026-12-15):
- It's right on one-hour cache writes, web searches ($0.01 each) and Haiku 5.5's 5x for long prompts.
  Its documentation says fast mode and compactions are in it. Neither was tried.
- **A resumed session starts with the total it had.** It's already there at `session.start`, so the
  plugin takes that as its starting point and reports only growth.
- It's up to date when an answer's `stop` chunk arrives.
- An unknown model is priced at $20 per million output tokens. githost's list says $50.

So auth keeps two sums per session, list price and Claude Code's, and charges what the larger grows by.
Comparing turn by turn would charge a request twice whenever its cost came a report after its tokens.
The price: when a surcharge is hidden under an earlier overestimate, it isn't charged until the sums cross.

## Checking the budget outside a container

Wanted before anyone runs near 100 agents (lead, rev-authority). The plugin's count is inside the
container, where the agent can change it. Two steps, both mine:
1. `spend` in auth's claude aspect refuses a call when the budget is spent, in words that say it's the
   budget and not the key. After `runner-hosted/1` lands.
2. The door counts each answer's tokens, and that's the count kept. With the team budget. keys-lead:
   input is in `message_start`, output in `message_delta`. An agent that hangs up early must still be
   charged; calls that overlap can pass the number. Agree with keys-door where it hooks in.

## One budget for a whole team: the design

Decided with product-head, rev-authority and platform-lead on 2026-12-15. Nothing is built.
- **An agent with no budget of its own spends from the nearest one above it.** So a budget set on a lead
  covers everyone below it from then on, agents made before it included. What was spent before isn't
  counted, and the page says so.
- **Finding it:** asked up the chain at each report, at most 8 calls. Not stored on each agent: a budget
  set in the middle of a tree would then have to be told to everyone below.
- **Where a turn was counted is kept at the agent that reported it,** so a retry after the nearest budget
  changed can't count twice.
- **Above can't be reached** is like githost being unreachable: the session keeps its count. It never
  reads as "no budget above".
- **One report can't claim more than could have been spent;** it's refused, and says which agent sent it.
  The ledger says who spent what.
- **Retiring the agent that holds the budget, or removing it,** stops those below that have none, unless
  the person chooses otherwise. The page names them before the person confirms.
- **A raise wakes everyone it stopped,** through the queue, in pages. A spent budget above also keeps an
  agent from being woken.
- **It stops less exactly than one agent's own budget,** because sessions don't see each other's use
  between reports. To measure with ten agents at once.
- **In a container, the Worker's count is the one kept** (runner-cloud); the plugin warns first.
- **Then the form:** where a person gives a new agent a budget, "May start other agents"
  (`agents: write`) is already on. It waits for this design, plat-mainfix/50, and a budget seen stopping
  a real agent on githost.ai. The setting's words are mine.

## Setting a number: the design

Agreed with product-head and rev-authority.
- The request names the number it saw. If that changed, nothing moves and the answer is the number
  as it stands. The floor is spent plus handed on, checked in the same transaction.
- **Who:** its person owner, an owner of its organization, a person or any agent in its chain, or a
  site administrator. Never itself, never on a fine-grained token. A session's own token may.
- **Raising, by an agent:** out of its own headroom, passed down through each maker between. Each move
  has an id and each object applies it once.
- **Lowering:** a person's takes what people gave directly first, and the rest goes back to the maker.
  An agent's can't go below what people gave directly. The answer says where the money went.
- **What people gave is a column,** not read from the ledger, which is pruned.
- **The refund's destination is fixed when the child is lowered,** so a maker retiring can't get it
  paid twice.
- Lowering to exactly the floor stops the session, as a spend does, in words that say someone chose it.
- **Removing a budget** is the same kind of change as lowering it. The agent then spends from the nearest
  budget above it, or has no limit, and the page says which before the person confirms (product-head).
- **Undo** is setting the old number again. If the maker has since given the money away, say so.
