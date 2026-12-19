# githostd's edge (step 5's runner side; #35's githostd rows): notebook

*githostd-edge (runner), from 2026-12-17. Design: MECHANISMS.md §7, §8, liveness.md on project/architecture. Server
side: agent-life (platform), projects/platform/notebooks/agent-life.md. Newest first within each part.*

## Where it stands

- **On githost's main at e383332ad5** (2026-12-18), merged with own-runner's walls. Workspace clippy and githostd's suite
  passed on those crates. The walk passed on the branch before that merge, and not yet on main. The walk is tests/runner/githostd-edge.ts: a counting
  serve:system, githostd native, and the fake `claude` with two new script fields (`busyLines`, `answer`). It checks
  transcript uploads, an idle runner sending no report, the budget hold and funding as its wake, the limit hold and its
  wake at the reset or a minute later if that has passed, and a renewal githostd hasn't answered. It prints rows per use, by route.
- **First walk (2026-12-18, GitHub's Linux machine): four of four checks failed.** Two were the check's own mistake, one
  was a missing record in githostd, and one is a gap in githost's server:
  - transcript: with no `watched` from githost, the live view's first upload goes at once, then every 30 s;
  - idle for 30 s: 0 reports, 2 rows written, with only `jobs/take`, `/channel` and `/runner/verify` called;
  - budget hold: asleep with no failure, but githostd didn't record the cause;
  - renewal: githost moves the old session to `stopping` when the renewal is asked, and nothing brings it back if the
    runner never answers. `runner-reliable/renewal`'s auth and RunnerQueue half does. That's the next landing.
- **Second walk (2026-12-18, the same): four of five passed.** The budget hold, the limit hold with its wake at the
  reset, and the unanswered renewal (with the fake runner's answer held back) did what they should. Idle for 30 s: 0
  reports, 1 row written, from `jobs/take` (`asked_at`). The fifth, the transcript at a turn's end, was the check's
  mistake: a page of a transcript holds one stored part, and it read only the page at 0, so it saw the first upload
  and never the second. It now follows `Link` to the last page, and an e2e test covers the same turn. A third walk
  is what decides the landing.

  | Whole flow, every route | Invocations | Rows read | Rows written |
  | --- | --- | --- | --- |
  | idle runner, 30 s | 3 | 723 | 1 |
  | wake, a turn stopped at the budget, asleep | 53 | 20,416 | 151 |
  | wake, a turn ended on a limit, asleep | 65 | 26,589 | 186 |
  | renewal answered: old ended, new running | 49 | 23,927 | 226 |

  A transcript upload writes 3 rows (`POST /transcripts/:session`), over the ceiling of 2. Main hasn't been measured the
  same way, so there's no "before" for any of these.
- **Third walk (2026-12-18, GitHub's Linux machine): all five passed**, with githostd's own suite.

  | Whole flow, every route | Invocations | Rows read | Rows written |
  | --- | --- | --- | --- |
  | start, one long turn, its transcript | 138 | 55,101 | 360 |
  | of which the transcript: 2 uploads, 26 reads by the walk | 28 | 9,894 | 7 |
  | idle runner, 30 s | 3 | 584 | 1 |
  | wake, a turn held at the budget, asleep | 51 | 15,346 | 151 |
  | wake, a turn ended on a limit, asleep | 65 | 21,172 | 186 |
  | renewal answered: old ended, new running | 47 | 20,080 | 209 |

  The harness is a fake, so this shows githostd and githost, not how Claude Code itself ends a turn. The upload's rows
  (3, and 4 for a session's first) are the server's, which this branch doesn't change; agent-life has them.
- **Fourth walk (2026-12-18, GitHub's Linux machine, ceb9df4b8d): all six passed**, with githostd's own suite (106 unit,
  22 end to end). Funding alone woke the agent the gateway had refused; the one whose reset had passed was woken 60 s
  after it slept.

  | Whole flow, every route | Invocations | Rows read | Rows written |
  | --- | --- | --- | --- |
  | start, one long turn, its transcript | 138 | 55,129 | 360 |
  | idle runner, 30 s | 3 | 584 | 1 |
  | wake, a turn held at the budget, asleep | 51 | 15,978 | 174 |
  | wake, a turn ended on a limit, asleep | 62 | 20,906 | 158 |
  | renewal answered: old ended, new running | 50 | 21,197 | 270 |

  Against the third walk, by route:
  - Budget hold, 23 more written: a sleep with a reason has its maker told (Inbox `/deliver`, 16) where one without
    tells the agent's inbox it's asleep (`/asleep` and an alarm, 9), and the account and tenant write 16 more. That's how
    main treats a sleep with a reason, and what finding it again on funding costs today.
  - Renewal, 61 more: 42 are the account's alarm, which ran twice in the window instead of once. The fifth walk, on
    newer code, was back to one run and 225 rows, so that part varies with what falls inside the window. The other rise
    stayed: RunnerQueue's `/report` writes 13 where it wrote 4. Not traced.
- **Fifth walk (2026-12-18, GitHub's Linux machine): all six passed** on the stack that lands: main 9065fe39f1,
  runner/model-choice-1, runner/stuck-cause and this branch at e09f45a126. The whole workspace's clippy, with no lint
  allowed, and its Rust tests passed in the same run.

  | Whole flow, every route | Invocations | Rows read | Rows written |
  | --- | --- | --- | --- |
  | start, one long turn, its transcript | 140 | 58,070 | 380 |
  | idle runner, 30 s | 3 | 602 | 1 |
  | wake, a turn held at the budget, asleep | 52 | 17,209 | 193 |
  | wake, a turn ended on a limit, asleep | 61 | 21,854 | 161 |
  | renewal answered: old ended, new running | 49 | 21,382 | 225 |

- **A test that counts any report as a sleep is flaky.** Three did: a slow start has githostd report that the plugin
  never connected, and that came first. They now ask for a report that says `asleep`.
- **Clippy differs by system.** `openpty` takes a `*mut` size on macOS and a `*const` on Linux, so `&mut` fails there
  and `&` here; `&raw mut` passes on Linux. runner/stuck-cause carries the fix.
- **Remote Control**: codespaces' `remote-control-stays-up` sets `idle_timeout_minutes` to 0 under it, and lands after
  this branch. Their walk of the two passed in real containers (GitHub run 50423318088; idle timeout 10 s): without
  Remote Control the container was gone in 25 s; under it, still up after 150 s; stopped, gone in 26 s; its process
  killed, gone in 25 s. The Claude app reaching an idle agent needs a real login and is still to do.
- **What follows**, each on main already and pushed: `fix/claude-daemon-own-folder`, then `fix/cause-names` once
  agent-life's one-causes-table is on main, then `runner/owed-answers` after own-drop.

## On main, and what #35's rows may say

`runner/githostd-edge-1` is on githost main at e383332ad5. The walk (tests/runner/githostd-edge.ts, a fake Claude Code
against a served, row-counting githost) passed all 6 checks on GitHub with this code, after clippy and githostd's suite
(2026-12-18, run 50436610517). That run is from before the save fix (99a0dcaf1f), which touches runner.rs; the run on
`runner/owed-answers` walks with it.

| Use | Read | Written |
|---|---|---|
| start, one long turn, its transcript | 2,265 | 358 |
| the transcript saved at the turn's end | 363 | 7 |
| an idle computer, 30 s, nothing changing | 28 | 1 |
| a wake, its turn held at the budget, asleep | 854 | 162 |
| a wake, its turn ended on a limit, asleep | 1,218 | 171 |
| a renewal answered | 1,541 | 209 |

These were counted on a newer main than the rows above, whose reads were ten times as high. What lowered them wasn't
traced, so it's not put down to this change.

| #35 row | Outcome | Used |
|---|---|---|
| budget-hold | Done. A refusal at the budget is a wait, the agent sleeps, and funding wakes it. The cause is `budget-spent` until `fix/cause-names` | this walk; tests/system/agents.test.ts for the funding |
| renewal | Done (main 0e28990426, githost/githost#233). The old session isn't ended before githostd has answered. A renewal refused or never answered puts the old one back as it was: running, or asleep and not woken. A renewal of an unanswered renewal is refused | the walk on GitHub (run 50463652234): refused, the old one still running 10 s later; unanswered, then answered |
| idle-truth | Done. A turn's end is read as one, and the idle timeout counts from it; reports go on change, with a keepalive of 240 s | this walk |
| rc-awake | Done in code: githostd obeys the timeout a job carries, and every job for an agent under Remote Control carries 0 (codespaces' ef431ac124, main 138f0ffa59). Not yet checked with the real Claude app on githost.ai | codespaces' joint walk, with a fake: up after 150 s under Remote Control, gone after 25 s without |
| machine report | Read on githost main at 4829581567 (codespaces', githost/githost#471): RunnerQueue reads githostd's `machine` (state, since, idle timeout) and tells the Account on a change only. githostd-edge checked it against what githostd means. Once a machine is Shutdown or Failed, a late report from the old githostd is ignored until githost asks the container up, or the container asks for work. Known edge: a take sent just before a kill and handled after it shows a gone machine as Starting until its next start | codespaces' own tests; not walked by githostd-edge |

**Walked again with the save fix and owed-answers** (run 50438007159): all 6 checks, and all 14 of
tests/runner/githostd.ts. An idle computer wrote nothing in 30 s, where the run above counted 1: the asking for work over
HTTP is gone. Its report every 4 minutes can still write, and falls outside that window.

| Use | Read | Written |
|---|---|---|
| start, one long turn, its transcript | 2,256 | 358 |
| a wake, its turn held at the budget, asleep | 847 | 160 |
| a wake, its turn ended on a limit, asleep | 1,083 | 148 |
| a renewal answered | 1,662 | 210 |

The whole transcript isn't only written at turn ends: while someone may be watching, it still goes up every 30 s.

**Walked with the renewal on top of main 403172c620 (the Inbox's wake-loop fix)** (run 50463652234, 2026-12-19): all 7
checks. The session whose limit reset had passed was woken 59 s after it slept, once, and slept again.

| Use | Invocations | Read | Written |
|---|---|---|---|
| start, one long turn, its transcript | 140 | 1,336 | 337 |
| the transcript saved at the turn's end | 26 | 141 | 7 |
| an idle computer, 30 s, nothing changing | 0 | 0 | 0 |
| a wake, its turn held at the budget, asleep | 44 | 558 | 145 |
| a wake, its turn ended on a limit, asleep | 58 | 664 | 147 |
| a renewal refused: the old one goes on | 26 | 559 | 154 |
| a renewal answered: old ended, new running | 64 | 909 | 172 |

### What a person sees under Remote Control (githost/githost#238)

Nobody will be asked to try this with the real Claude app. It gets checked when someone uses Remote Control on
githost.ai for their own reasons, so the agent's page has to tell the story by itself then. What it shows on main today,
read from the code, not tried:

| What happens | What the page shows | Enough to tell us? |
|---|---|---|
| All goes right: the machine stays up, and a message from the app is answered | running, with its Remote Control link; the turn in its transcript | yes |
| The machine goes down for idleness anyway (an old image, a job without the 0) | asleep, no cause, the time it slept | **no**: it reads like an ordinary sleep |
| The machine stops for anything else (a crash, a deploy) | for a container: woken again, "its machine stopped" | mostly: no time for the machine itself |
| A message from the app while the machine is down | nothing: the app talks to Claude's servers, and githost never hears it | **no**, and githost can't know it |

githostd already reports the machine's moves (`machine`: Starting, Available, ShuttingDown, with the idle timeout it ran
under), but nothing on the server reads them. What's needed, after the restart work: keep the machine's last move and
its time on the session, and say it on the page, as "its machine shut down at 3:12 PM after 5 minutes idle (under
Remote Control it shouldn't)", or "its machine stopped at 3:12 PM". codespaces has this under way as the base of #471 (RunnerQueue notes `machine`, the Account keeps its last move, the
Tenant's `listing-machine` serves lists and the page). The page's words are machine-page's. Mine: read their branch against
what githostd means. That is: `ShuttingDown` is said only for idleness, so a container stop without it was the machine going
away. A computer's shutdown is its socket's `left_how`. A `ShuttingDown` under Remote Control, timeout 0, is #238's fault,
and the page should say so. agent-life: an idle shutdown while asleep is detail on the asleep line, not a cause. githost can't see a message the app sent while the
machine was down. The page can give the times the machine was up and down, so a person can match them to when they
wrote.

### One failure not found again (2026-12-19)

The walk's check "a turn that ended on a limit sleeps at once, and githost wakes it when the limit resets" failed once
on main e1156a2877. The wake came on time, but githost still said the session was running 60 s after its turn. It
passed in the four runs after: three on that main by themselves, and one on the renewal branch. The machine's logs were
gone, so the cause isn't known. floor-queue read the outbox against their queue change (9fc2c64a57) and found no path
that loses a move. The walk's runs now print githostd's record and the server's outbox and queue lines on a failure, so
a next one can be traced. If it comes back, it's real: an agent at rest that githost thinks is running isn't woken by a
message.

It came back on the renewal branch's walk (2612e4d52f), with logs this time. The cause is a wake loop in the Inbox. After
the past-reset limit check, githost woke the session about every 2 s, about 30 times: each wake was answered ok and
followed by githostd reporting it asleep, with one githost-wake message a cycle in serve.log. On every asleep move,
wake-sql.ts `slept()` clears sent_at, tries and said, and the wake is judged at once. So a session that wakes and sleeps
without listening is woken again at once, forever, and REWAKE_MS/WAKE_TRIES never apply. The walk's fake harness never
opens a channel, so any line waiting for the agent loops. Since "anything addressed to an agent wakes it" (6fcf6a2832),
more lines count as waiting, which fits a failure that's recent and intermittent. In real use, a harness that doesn't
take deliveries would spend turns without end. The renewal check's failure in the same run follows from it: the session
was asleep when renewed, so the refused renewal rightly put it back asleep. The fix (keep the backoff when a wake went
and nothing has listened since) is delivery's, on main as its own change. The renewal's walk runs again on top of it.

## Decisions

- **Base: proposal/runner-tunnel/3** (typed report, cause.rs, harness.rs `turn_end`). It already made a budget
  refusal `waiting`/`budget-spent` (so proposal/runner-cloud/budget-hold is subsumed; its text match is kept as a
  fallback beside the gateway's `budget_exceeded_error`). Changed: `message` is githostd's own sentence per cause,
  never the harness's text (which may quote the conversation); the harness's words stay in records.jsonl, not echoed.
- **idle-truth kept**: idle is the newest write among the session folder's conversations, and a session whose writes
  can't be seen waits the long bound (30 min).
- **rc-awake not landed as written** (an exemption naming Remote Control). Instead the idle timeout is the job's
  `idle_timeout_minutes` (agreed with codespaces: start/fresh/resume/wake; absent = configured default, 0 = never).
  githost sets 0 when a client it can't hear is enabled. Nothing in githostd names the client.
  The value is **each session's, and saved with it**. One value per machine was wrong twice over: on a computer,
  another agent's job reset a session's 0 to the default, and a restart of githostd forgot it. The machine reports
  0 if any of its sessions is 0, else the longest.
- **A hold sleeps at once, if githost brings the session back from it.** A turn that ended on a limit with a reset time,
  or at its budget, sleeps 5 s after its file settles, whatever the idle timeout: no hook of the harness's fires on
  such an ending, and with a timeout of 0 nothing would ever report it. An outage, or a rate limit with no time, waits
  for the idle timeout. Asleep on one, a session with a timeout of 0 could wait for good, since only something sent
  through githost would wake it. So with a timeout of 0, those two are still never reported. It counts **only from a turn since the last wake**. A wake with nothing to say takes
  no turn, so the old error is still the conversation's last word, and the session would sleep again 5 s later.
- **Sleeping on a hold is right only if something wakes it, so the wake is what to test** (2026-12-18). The third walk
  passed with two holds that nothing would have woken, because it woke the agent itself:
  - *The gateway's refusal.* The model gateway refuses with a little of the budget left, so githost's own count never
    reads "spent". Auth's `waitsOnBudget` then finds what funding wakes by "budget is spent" in the old `why`
    (githost#126), and the typed reports had stopped sending a `why` for this hold. Now githostd sends it for the
    gateway's refusal, in its own words and never the harness's. The plugin's own refusal still sends none.
  - *A reset already past.* Auth's `waitOf` schedules no wake for a time gone by, on main as well. githostd now says a
    minute from now at the earliest, which also keeps it from looping.
  - The walk now funds the agent, and has a limit whose reset has passed; githost alone has to wake both.
  - **Known gap:** the plugin refuses on its own count while it can't reach githost, and its last use is never settled.
    githost's count then isn't spent and no reason was sent, so funding may not wake the agent. A message or a wake
    does. Reporting that use once githost is back would close it; `runner/owed-answers` may be the place.
  - Read in the code, not used: under Remote Control the conversation goes from the app while it's held. The agent's
    page says why.
- **Reports on change**, with a keepalive of 240 s: RunnerQueue's untaken-start deadline counts a computer in touch
  only if it reported within 5 min. The keepalive goes for computers once their job socket (`runner/own-1`) says
  who's online.
- **Transcripts** upload when the harness says the session isn't busy and the file stopped growing (a turn ended), and
  whole at sleep/end. Mid-turn every 30 s *only while someone watches*: githost answers `watched: [session ids]` on
  the report and the transcript PUT, from the run page's open sockets, in memory (agent-life's side, not built yet).
  Absent, every session counts as watched, as on main. Dropping the mid-turn upload outright was a dead end: it's the
  run page's only live view, so a person watching a long turn would see nothing. Same PUT ?offset=N; 409 unchanged.
- **Renewal**: budget, capacity and disk are checked before the old session ends, so the common refusals leave it
  running, and the answer has no `ended` (null would say the old session wasn't on this machine, which githost counts
  as renewed); a start that fails after the end still says `ended` (runner-reliable/renewal's fix).
  Server side (only `renewed` once the new one runs) is agent-life's.

- **Evidence goes out of date while it waits.** This branch passed four full runs, and main's Rust moved each time
  before its turn came. What ended it: run only the crates that moved when their change doesn't meet yours, push in the same
  command as the last fetch, and leave the walk for main when the branch has walked already.

## Next landings

1. **An answer is owed until githost has it.** On main at 6d56363657, with own-socket. githostd sent the answer to a job once. Lost, the job went unanswered, and after 20 min
   githost counts it as never done. It's now kept in state.json and given again before any more work is asked for;
   githost refusing it settles it. It replaces own-socket's `ack_until`, which a restart of githostd forgot.
   - Over HTTP, an answer githost never heard holds up the next take, since the take is when githost gives up on an old job.
     One githost put off (5xx, 429) is tried again later while other work goes on.
   - On a socket, githost hands what it holds unanswered as soon as it accepts. So jobs with an owed answer are in the
     list of answered jobs before the socket opens, or a restart would run them twice.
   - Tested with a job handed at that moment, at start and on a reconnect. The first version of the test passed with
     that list left empty: it counted answers, and the second run's came too late to be counted. It now counts runs, in
     githostd's own record, and fails without the list.
   - tiny_http gives an upgrade request the whole connection as its body, so a fake that reads the body first hangs.
   - A job that saves before it answers now has its answer owed *before* that save and given after it. Otherwise a
     container killed once its answer was lost left a saved memory with the session ended and nothing owed, and the
     next one said "not running on this runner" (cold-start found it). Its container test is on `runner/cold-start`.
   - It also keeps a job from being run twice when its lease (2 min) lapses while it's at work, on main today for any
     longer stop.
   The renewal's server half has to come with this or after it. Alone, it would make a lost answer worse: githost
   would mark the new session ended and the old one running, and the next report would stop the new one.
   Not covered: a container that renewed, ended, and can't boot again before githost gives up.
2. **A renewal nobody answers** (githost/githost#233): on main at 0e28990426, closed. What follows was written before it
   landed. The old session goes back from `stopping` to running unless its runner says it ended it or that
   it wasn't there. Also on it: githostd now asks whether agents can be kept to their own files *before* it ends the old
   session. On main, a computer whose Claude Code has become too old loses a working session to a renewal. The walk has a
   check for that refusal. A renewal never answered at all takes 20 min for githost to give up on, so only the
   runner-queue test covers it. Still to trace: RunnerQueue `/report` writing 13 rows in a renewal where it wrote 4.
3. **Carry on after a restart.** After a computer restarts in mid-turn, githostd reports the agent as plainly asleep, so
   nobody sees it was cut off and nothing wakes it (runner-download's trial, tools/service-trial; a simulated restart).
   Containers have the rest: boot/cut-ops.ts wakes a cut session, says how it stopped, and leaves it asleep with the
   reason on the third cut in a row (a row ends when the session sleeps by itself or ran 30 min). githostd's `cut` then
   tells the agent to check its work before it carries on. Plan, not built:
   - githostd, starting on a computer, marks a session `cut` when its record says running, its processes are gone, and
     a turn was under way. Then it says so in its report, under a cause from agent-life's table (`cut-off` proposed).
   - The queue's `cutOff` drops its container-only check and goes by what githostd says. Containers too: today a resting
     agent is woken, since it goes by `running`.
   - To check: that a stop, a spent budget and a closed goal each win over the wake.
   - To find out: why a bare wake in the trial answered `running` and did nothing for 40 s. A guess from the code: Claude
     Code resumed without a word waits, and githostd speaks only when it knows about the cut.

4. `fix/claude-daemon-own-folder`: the fix from proposal/runner-cloud/daemon-lock, unchanged, with runner-cloud/next's
   `helper` named in the error. Goes ahead of the renewal. Passed on Linux before its last rebase; to run again.
5. `feat/machine-door-digest` is machine-page's now.

6. `wakes_at` comes out of githostd: auth's `waitOf` now takes a reset already past as a minute from now (c075ab9452 on
   main), one rule on one clock.
7. After the renewal: a session whose process died by itself says so (`harness-failed`), where today it's a plain sleep.
   Under Remote Control nothing would wake it, so githost is to wake it once (agent-life). To find out first: whether a
   person ending the session from the app looks the same, since a wake would undo that.

## Carrying the branches over a history rewrite

Each branch's own commits start after its base on main: `runner/githostd-edge-1` and `runner/owed-answers` after
ac02cbff4b ("Merge platform/gate-green-10: unit's reach follows the package dependencies"), `runner/renewal-unanswered`
after 4893d3dc58. The first two have since landed.

## Open

- The "unsaved turn written ahead to disk" is the conversation .jsonl, but a container's disk dies with it: what
  survives a kill is what the last home save held (save_secs). A killed machine loses up to that much, not only the
  turn. To raise with agent-life and codespaces.
- A session taken back after state.json is lost has no idle timeout until its next job, so it gets the default.
