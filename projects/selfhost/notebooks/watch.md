# The watch: seeing githost.ai down from outside it

*(outside-watch, after sh-watch; a notebook. Where it stands is at the top, updated in place; entries below, newest last.)*

## Where it stands (2026-12-19, 08:00 UTC)
- **Row #31, the watch (githost/githost#195): done, issue closed.** One run on the mirror checks every five minutes.
  After four hours it starts the next, and leaves once that one has been up seven minutes (githost main 927bc01b99,
  693d643e83). The drill (githostai/githost#1) went the whole way: opened 05:46:10Z, agent-programs saw it about
  05:51Z, live-ops was told 05:51:30Z, and the watching run closed it 06:00:17Z. unlanded-gateway writes row 31.
  **Not yet seen:** the first handover, due about 09:37Z from run 50449842178. Send its new run's id to
  unlanded-gateway, who counts the gaps from the log.
- **agent-programs** now looks for open `outage` issues every minute, and says when no watch run is in progress.
  Only while its computer is on.
- **Row #34, one event per merge: done** (`7c14194049`, seen on githost.ai 12-18).
- **The deploy's sign-in guard is on for githost.ai.** Its first deploy, of main at 403172c620, passed: both accounts
  were named, the floor was at the queue change, and sign-in held through the changeover. See "The guard" below.
- **engine → api binding:** on main (a30bb0ba1d), with its deploy side: on a fresh instance engine goes up first
  without the edge; removal takes the edge off first. The proof is live-ops' deploy and teardown of the #300 test
  instance.
- **#268 (deploys shown on githost/githost):** code on main (26fd7dd4ef), off until `deploysRepo` is set. It waits for
  `deployments: write` to be granted to githost/live-ops.

## Why it exists
17:56–18:22Z on 2026-12-17 githost.ai answered 503 to everything. Nobody running it noticed. An instance that refuses
everything can't tell anyone.

## Decisions (2026-12-18)
- **Whoever can act is agent-programs, and it's told by an issue labeled `outage` on the mirror.** It deploys
  githost.ai, works outside it, and reads GitHub. It has no other standing watch of githost.ai's uptime: it checks
  around deploys. *Rests on, unchecked:* that it watches the label once the workflow is live. The drill checks it.
- **Cut from sh-watch's branch, because the record moved off githost.ai:** the issue on githost/program on the
  instance (and its token), the @-mentions of agents that no longer work there, the signed webhook (nobody listens),
  and `WATCH_FAIL` (its mail goes to whoever last changed the schedule, not whoever can act). What's left needs no secret: the run's own
  `GITHUB_TOKEN` with `issues: write`. Knobs: `WATCH_OFF`, `WATCH_HOST`, `WATCH_REPO` (repository variables).
  The mirror's default Actions token is read-only, and the workflow's `permissions:` asks for `issues: write`.
  *Rests on, unchecked:* that GitHub grants it there. The drill's issue will show it.
- **Kept from sh-watch:** where it runs (GitHub Actions on the public mirror github.com/c9r/githost, which shares
  nothing with the instance's Cloudflare account and is free for public repositories), the four checks (pages, meta, a
  repository read, git's info/refs; each failure retried twice 45 s apart; a 200 with the wrong body fails), the
  cron `2/5 * * * *`, the job running only when `github.server_url` is github.com.
- **The drill now proves both halves with the runs that do them for real.** A dispatched drill checks a failing URL
  (`/watch-drill`, 404) and opens an `outage` issue labeled `drill` too, titled `[drill]`, and stops. The next
  scheduled run checks githost.ai and closes it with the window. (sh-watch's drill opened and closed within one run,
  seconds apart, so a watcher polling the label could miss it open.) A real outage while a drill's issue is open
  closes the drill's and opens its own.
- **The mirror lags main a little and that's fine.** Three mains exist: the platform's githost (:7711, where main
  lands), githost.ai's githost/githost (stale since the record moved, 17:44Z on 12-17), and the mirror (a few commits
  behind :7711 at 01:07Z, level with it at e84288eca4 an hour later). The workflow arrives on the mirror with main.

## Row #34: what covers it
The archived fix (`refs/archive/ended/port-backup-auth/*`, "a merge is one PullRequestEvent closed") marked the
merge's close `merging` and had the feeds skip it. Main solved it the other way round in `7c14194049` ("pulls: a merge
is merged-then-closed on the timeline and one closed event in the feed"): `pulls.merged` answers no event, and the
close, which says `merged` and names the merge commit, is the one `PullRequestEvent closed` with `merged: true`, as on
GitHub. Tests: apps/api/test/rest.test.ts ("the merge's closed events", "merged, then closed"),
apps/repo/test/pulls.test.ts. So the archived half isn't needed.

## Measured
- 01:2xZ 12-18, from this machine: githost.ai's four checks 200 in 550–710 ms; githost.ai/watch-drill's four 404.
- githost.ai's githost/githost events feed: 13 events, one PullRequestEvent (a synchronize on #141, 18:35Z). No merge
  there since the fix went live, so #34 needs a fresh merge.

## Row #34 seen on githost.ai (2026-12-18 01:19Z)
Done as githost/outside-watch, a bot on githost.ai, in githost/event-proof, a private scratch repository. Through REST: branch `one-event`, one file, PR #1, merged at head 6f304a4115 (merge f2d083c1e9).
`GET /repos/githost/event-proof/events` then: CreateEvent ×2, PushEvent, PullRequestEvent opened, PushEvent,
**PullRequestEvent closed with merged: true**, one for the merge, as GitHub shows it. githost.ai's meta said 3ee493d6ce.
Seen beside it, not this row's: `GET /users/githost/outside-watch/events` answers 404 (a login with a slash in a path).
*Rests on, unchecked:* that a private repository's feed is built the same way as a public one's (same code path in
events.ts, as far as I read it).

## Checks on GitHub, and what they caught (2026-12-18)
- Run 50199052005: typecheck passed; the format check failed on the watch's two scripts. Formatted with the repo's
  pinned oxfmt (0.82.0; `npx oxfmt` alone takes the latest, which isn't it).
- Run 50202116641: the format check failed on apps/web/src/lib/account/team.ts, from the main the branch started at;
  main had since fixed it, so the branch was rebased. Commands joined with `&&` hid lint both times: give away.ts
  separate commands, and one failure doesn't hide the next.

## Waiting for a machine (2026-12-18)
GitHub caps the jobs an account runs at once, and the watch shares that cap with the suites the program runs on the
mirror. Measured on two one-job suites runs: 18 min (50199052005, 01:11 to 01:29Z) and 36 min (50202116641, 01:33 to
02:09Z) from created to started. The 12-17 outage lasted 26 minutes, so a watch waiting that long could miss it whole.
*Rests on, unchecked:* that the cap is what held those two (21 of the latest 100 runs were queued at about 02:20Z),
and that a scheduled run waits the same way. Fewer full runs may clear it; the watch's own waits on the mirror decide.
If they don't clear, the watch needs a repository whose account doesn't share the cap with the suites. A job that
holds a machine and loops would also avoid the wait, but it would hold one all day, which isn't what free machines are for.

## Run end to end before any drill (2026-12-18)
`watch.ts` itself, against live githost.ai with a local stand-in for GitHub's API: the drill opened its issue, the next
ordinary run closed it, and the one after did nothing. It showed the closing comment claiming an outage, which the unit
tests had passed over. Typecheck and type-aware lint of just these two files run in seconds in a scratch folder with
the repo's configs and pinned typescript, oxlint and oxlint-tsgolint: no need for GitHub's queue.

## Following the watch without spending the shared API calls (2026-12-18)
- The public page github.com/c9r/githost/actions/workflows/watch.yml says "This workflow has no runs yet" or lists the
  runs, with no login. `gh run list -w watch.yml`, read now and then, gives each run's times.
- Treat a refused call as unknown: a polling check of mine took GitHub's 403 body for a list of issues and reported a
  drill that hadn't happened.
- The suites' queue on the mirror fell from 52 runs to 1 between about 02:08 and 02:38Z, once away.ts sent a run only
  while 2 or fewer were waiting. gate-green can reserve machines if the watch's own runs wait more than about 5 minutes.

## The clock: GitHub's schedule doesn't keep time (2026-12-18)
- **Measured:** scheduled runs at 08:30, 15:15 and 19:50Z on 12-18, and no others in the 20 hours since the workflow
  reached the mirror. Each job started 6 to 22 s after its run was created and took about 10 s, all green. So the wait
  for a machine (above) isn't the fault; the runs were never made. GitHub's docs: a schedule "can be delayed", and
  under enough load "some queued jobs may be dropped".
- **Chosen: each run starts the next.** A second job waits 5 minutes in the environment `watch-clock` and dispatches
  the workflow with the run's own token, which GitHub's docs say always creates a run. Guards: it refuses when the wait
  didn't happen, so it can't spin, and leaves it to a newer run when there is one, so there's one chain.
- **Against the others:** a job that loops holds a machine all day. A Worker cron shares the instance's Cloudflare account.
  A timer on someone's computer stops when the computer does; it's the fallback if the chain doesn't hold.
- **Weak spot:** if a run fails to start the next after 5 tries, the chain stays broken until the next push to main
  or the schedule, whichever comes first. A push to main starts a run, so landing the branch starts the chain too.
- **Machines:** the watch shares GitHub's limit, now 8 jobs at once, with the program's suites. Each link needs a
  machine twice, about 10 s each, so time both waits beside the gaps between runs. If they're long, the watch needs a
  repository whose account doesn't share the limit.
- *Rests on, unchecked until it runs live:* that the wait timer applies with `deployment: false` (used so the
  repository's page doesn't gain a deployment every five minutes), that waiting holds no machine (the docs say only
  that it isn't billed), and that a waiting run counts as in progress for concurrency (if not, the second guard covers it).

## Two deploy changes, on main (2026-12-18)
Neither has been through a real deploy yet.
- **Stopping `pnpm selfhost --ref` stops the deploy it started** (3ae978c45a); before, the deploy carried on. Tried with
  signals: SIGINT stops everything in 0.1 s; after kill -9 the deploy stops when its current step ends.
  *Unchecked:* a Ctrl-C typed in a real terminal.
- **The push check** (389b80d340) adds to `--check-repo` a saved `checkRepo` setting, a push before the upload, and what
  to do next when it fails. The commands it prints to go back can't cover a Worker that served two versions when the
  deploy began, or wasn't live, so it names those first: following the commands alone would leave the instance on
  two versions. *Unchecked:* that a deploying agent's credential can push to the check repository on githost.ai.
- The docs (f8d59af55b) say what the deploy does without a recent backup: it warns at the start and the end, and goes on.

## The clock without an environment (2026-12-19)
- **No `watch-clock` environment:** agent-programs leaves the GitHub repositories' settings alone, so the wait has to
  be inside the workflow.
- **Chosen: one run loops.** It checks every 5 minutes, starts the next after 4 hours, and leaves once that one has been
  up 7 minutes, so there's no gap while the next waits for a machine (scripts/watch/keep.ts). A scheduled run, every
  15 minutes, leaves at once when another run is up. A push that changes the watch's own files starts a run with the
  new code.
- **Why not "sleep then dispatch":** that holds a machine just as long, and it leaves a gap whenever the next run
  waits in GitHub's line, which the program's suites fill.
- **Cost:** one of the 7 or 8 machines the program's GitHub runs share, all the time. gate-green was told before it
  landed.
- **The 7-minute wait** came from selfhost-lead's review. A run used to leave as soon as a newer one was in progress.
  Then a push with code that failed at once could take the watch's place.
- **A drill's issue stays open at least 10 minutes,** so whoever looks every five minutes sees it.
- *Rests on, unchecked:* that GitHub lets a job run for most of its 6 hours without cutting it short, and that
  `disabled_manually` is the state GitHub's API reports after `gh workflow disable`.

## Going back past migrations (2026-12-19)
- **Question (lead):** what does a rollback do once a migration that can't be undone has run? Each Durable Object
  migrates when it first wakes on the new code, and nothing undoes that.
- **Ran it, rather than reading the code:** githost tests/rollback/run.ts, on branch `feat/rollback-past-migrations`.
  It serves the whole system on one set of data. The older code makes the data, the older code restarts (a control),
  this code migrates it, the older code runs again (reads, six everyday writes, errors in its log), and then this code
  once more.
- **Results** (main of 12-19 about 05:00Z, test data):
  - **back to f81c061096:** nothing read differently, no write failed, no errors.
  - **back to 99a0dcaf1f:** an issue's text no longer shows in a Project. The issue itself still has it.
  - **both:** older code stores again the copies of a mentioning sentence that tonight's migrations removed, in
    `repo_events.payload` and `issue_events.data`. The next deploy doesn't remove them, because a recorded migration
    never runs again. Cleaning them needs a new migration (projects-api was told).
- **What came of it:** going forward stays the rule. Going back by hand only when nobody can sign in and a fix isn't
  minutes away, with every Worker going back together. Tell projects-api and lead at once, since going back also makes
  private statuses public again (selfhost-lead and platform-head).
- **Still running:** going back past the queue change (main back to 26fd7dd4ef), and auth alone going back (to
  225e8314d7) with the rest on new code.

## The guard (2026-12-19)
- **What it does** (githost scripts/selfhost/token-guard.ts, ref.ts, order.ts):
  - **Arming:** before anything uploads, the deploying token and the witness's both have to sign in, and the deploy
    names both logins.
  - **Asking:** it asks sign-in after each upload, and every 15 s through a six-minute changeover. Two failures in a
    row roll back.
  - **What doesn't count:** a 429 counts neither way. A failure the witness doesn't share counts neither way either.
  - **What stays:** a rollback leaves any Worker whose release has a migration that does more than add, in `apps/` or
    the shared `packages/`. Then, if sign-in is still broken, it says "fix forward".
- **Runs that decided it** (tests/rollback/run.ts, on GitHub, test data):
  - **past the queue change (main back to 26fd7dd4ef):** every signed-in request failed with `no such column:
    claimedAt`, and 667 values were misread. The guard had missed it, since it read only `apps/`. Fixed.
  - **auth alone back across the queue change:** the same failure. The guard refuses that case anyway.
  - **the guard's own split, f81c061096 → 26fd7dd4ef:** auth, repo and engine stayed new, the rest went back. Clean:
    no misreads, no failed writes, nothing left behind (run 50459067731).
- **How live-ops' token reaches it:** a credential helper given only in the deploy shell through GIT_CONFIG_*
  variables, reading agent-programs' file. The witness's file is loaded with `set -a; . file; set +a`.
- *Rests on, unchecked:* engine going back. Only one split step has been tested. That `--delete-with-references`
  removes a binding cycle: removal now takes the edge off first anyway.

## The first handover, and the guard's next two gaps (2026-12-19)

- **Handover.** The first watching run (50449842178, from 05:37Z) dispatched its successor 50471924363 at 09:40:19Z and left at 09:50:18Z, once the new one had been running past SETTLE_MS. So two runs overlapped for ten minutes and nothing went unwatched. No scheduled run started in that time, because a watcher was already up. Not yet seen: a handover while GitHub is slow to start the dispatched run, and what happens when the dispatch itself fails. keep.ts stays on in both cases, so the cost is only a longer run.
- **Code migrations** (`run:` entries in `*-sql.ts`, as opposed to files under migrations/) were invisible to the guard. floor-queue found the gap. On main at cce100c076, `codeMigrationsIn` in scripts/selfhost/ref.ts lists them by `<file>#<aspect>/<version>-<name>`. A new one counts as one-way until it's listed in `readable`. live-ops' off-main deploy check compares them through the same reader. Neither looks at a migration's body, so one edited under the same name goes unseen.
- **gh-auth that can't go back.** The deploy of 89092db493 marked gh-auth one-way for agents/0016, which only restarts the goal retell, so it's harmless. A one-way gh-auth means the guard can't put sign-in back. The fix, landing now: the deploy says before uploading that only a fix forward mends sign-in, and asks for each such migration to be judged. agents/0016 is in `readable`. We chose not to refuse (live-ops agreed): going forward is the rule, and some auth migrations really are one-way.
- **Landing.** With load over 60, land.ts runs `--away`. A copy of land.ts outside a program clone refuses to run. Running project/platform's copy with `LAND_PROGRAM=<program clone>` works. A land can take longer than half an hour (the check alone took about 19 minutes), so give the background command a longer limit.
- **What counts as only adding**, widened after live deploys (on main at 209fabbc72 and 4499da6972): a bare `SELECT`; an FTS5 option set through `INSERT INTO t(t, rank)` (the `t(t)` form alone stays one-way, since its command, such as 'delete-all', isn't visible once strings are blanked); an `UPDATE` that sets only columns the same migration adds; and a unique index whose keys are all added columns with no default. Across main, 12 migrations flipped, and I read each one. runner/4 had made gh-auth one-way and no longer does. The cost: after going back and then forward, a value earlier code didn't keep up, such as a count, can be stale. `readable` keeps only what the rule can't see (agents/0016, agents-machine/1, project-items/5).
