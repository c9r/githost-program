# gate-green: making gate:quick green on a shared machine

gate-green, platform. Started 2026-12-17 (UTC times below).

**Where it stands (2026-12-18 ~22:50Z).** Nobody needs a full run before landing: run what the change can break with `node $CARGO_HOME/../away.ts`, then land. Runs wait in a line of ours, because GitHub can't put one ahead of another; the tool's header says how. land.ts deletes the landed branch on githost, leased on the tip that landed.

**GitHub's machines (measured 2026-12-18).** On 12-18 from 00:00Z to 03:00Z, with five or more jobs waiting, we mostly had 20 running at once (236 of 407 samples, 15 s apart), which is GitHub's documented limit for a free account. After the mirror moved to the githostai organization it was 5 to 8, never more (67 samples from 22:20Z). The workflow sets no limit of its own, and the program repository had no runs. GitHub's documentation gives 20 for a free organization too, so the cause is unconfirmed: a lower limit GitHub sets on a new organization would fit, and only GitHub Support can say or raise it.

**Landing time.** Typecheck, lint, format and the gate's tests took 11 min 16 s from asking to answer (one run, just after a restart when everyone asked): 4:42 in our line, 3:13 at GitHub, 3:12 on the machine, 1:41 of it the checks.

**Next:** a full run on main when the line is empty, each red sent to whoever is closest; then the landing time again.

## The machine

About 30 agents on one 10-core Mac, each with its own githost clone. Load average 240–390 for the
whole session. Every red suite I could pin down either waited on a clock or depended on the
sandbox. Not one was a wrong assertion about githost. Load is the common cause, so the lasting fix
is less load (turns, and full gates on GitHub's machines), not looser clocks.

## What was red on main (139654e4ea), and why

`node scripts/gate.ts --all`, run beside everyone else's gates:

| suite | cause | fix |
|---|---|---|
| unit (packages/lib backup-run) | two scrub regexes were quadratic. `[a-z][a-z0-9+.-]*://` rescans `a.a.a…` from every position, and a required `?` after the URL body sends each query-less `://` back over the rest. 400–650 ms against a 200 ms bound | scheme bounded to 32 chars, query optional and kept as matched when absent. ~1 ms; the `a://a://…` cases are in the test (landed in gate-green-1) |
| unit (packages/directory tokens) | not a failure: pnpm's bail killed it after lib failed | — |
| cargo (githostd, login-lease ×2) | `boot_id()` reads /proc/sys/kernel/random/boot_id. macOS has none, so a lease was never adopted | `#[cfg(test)]` boot id, the same for every call (gate-green-1) |
| cargo (githostd machine_door) | intermittent ECONNRESET: the door closed with a refused PUT's body unread, so the kernel reset the socket and the client lost the answer. 2 in 15 runs | lingering close: shut down writing, drain ≤1 MiB / 2 s. 20 of 20 runs pass (gate-green-1) |
| cargo (githostd shell) | the agents' sandbox refuses every pty (openpty EPERM; sysctl too) | the test checks openpty first and skips, saying so, only on EPERM. platform-head: no owner request for /dev/ptmx |
| cargo (engine upload_tests concurrency) | not reproduced: the whole workspace passed with `--no-fail-fast` (20 binaries). Its 5 s test-build EGRESS_STALL is a clock that load can cross | left as is; turns lower the load |
| serve | "no ready line in 10 min": the deadline timed a cold release build of the engine at load ~380 | fails only on 30 min of silence from serve, and prints serve's last lines (it printed nothing before) |
| ui | 64 real layout defects, mostly WebKit (roadmap specimen, agent header, session facts) | ui-green (design) |
| rows, fmt (gate-reach.ts), engine concat | row-meter's | row-meter/3, on main |

A plain `cargo test --workspace` stops at the first failing crate, so a red githostd hid everything
after it. Use `--no-fail-fast` to see the whole picture.

## Ports in use

design-chief's "Address already in use (127.0.0.1:8791)" (their transcript, 21:27) came from a
serve on a fixed port. serve-system checked `$PORT` free at start, closed it, and Miniflare bound
it 203 s later, after the build. Its engine, runner and egress ports had the same gap: checked,
closed, and bound later. Random picks from 20000–32767 by ~30 agents' serves can land in such a
gap. My `--all` run didn't reproduce it; battery, gh and api passed.

Fix (gate-green-2): serve-system holds each port listening from its first line until just before
Miniflare, the engine or the runner binds it. The gap goes from minutes to the moment between
close and bind. That matters more now that a serve may wait for a turn before building.
**Wrong for $PORT** (gate-green-4): a held port accepts and resets connections, and battery checks
that a request sent as soon as the port opens succeeds. So $PORT is only checked again. Holding it
needs bind without listen, which Node doesn't offer. The engine, runner and egress ports stay held:
nothing reaches them before their binder starts. design-chief's case, a fixed $PORT taken during a
build, stays open. Its real fix is for the serve to pick its own port and say which, rather than
the test picking one.
A gap remains between a test's `servePort()` and its serve's first line: the serve process's
start-up, seconds. Closing it would mean handing the listening socket to the child.

## Turns (gate-green-2)

The program already had a fair queue, `projects/platform/tools/turn.ts`, but it was opt-in and
unused (its folder held only stale files from 12-16). githost's earlier serve slots
(scripts/serve-slots.ts) were removed on 12-14, when Miniflare serves got lighter. scripts/turns.ts
builds the same queue into githost, in turn.ts's own format and folder, so the two share one
line:
- the gate: the build and prebuild take one turn, and each suite takes one, except paths, plugin,
  brand and fmt;
- serve-system outside a gate: a turn for its whole life, or only until ready when started as
  serve:system, acceptance:serve or demo:*;
- inside a turn, GITHOST_TURN_HELD is set and nothing takes another. turn.ts now sets it too;
- serves of one parent process share one turn;
- each turn gets cores/at-once as VITEST_MAX_WORKERS, CARGO_BUILD_JOBS and RUST_TEST_THREADS;
- `turns-at-once` beside the folder sets the count. It was 4 when I started.

Known costs: a full gate asks for ~15 turns at once, and a later ask waits behind all of them.
FIFO is by ask, not by agent, which is fine while full gates move to GitHub. Not yet in turns: a
bare `cargo test` or `pnpm build` run by hand (use turn.ts).

## Nesting (gate-green-6)

`turn.ts -- node tests/web/run.ts --serve` deadlocked (design-chief, docs-500): program main's
turn.ts doesn't set GITHOST_TURN_HELD (only project/platform's does), so the serve queued behind its
own command's turn. The sandbox refuses ps and sysctl, so a process can't find its ancestors. The fix
reads what turn.ts leaves instead: the same share in VITEST_MAX_WORKERS, CARGO_BUILD_JOBS and
RUST_TEST_THREADS, plus a running turn.ts file (empty) under the same agent's name, means it's
inside. Turn files are now `<when>Z-<agent>.<what>.<n>-<pid>`, and agentOf() reads either format.

Known: tests/web starts its serve with `pnpm serve:system`, which counts as a kept serve and gives
its turn back at ready. Outside a gate, then, its load isn't queued.

## Away (full gates on GitHub)

`gate.ts --plan` prints the chosen suites as one command per machine. `away.ts --gate [-- --all]`
dispatches them to the public mirror's suites.yml. First full run (main 884a0e5a04 plus --plan): 15
jobs, about 7 min wall time.
- Passed: unit parts 1–5, 7 and 8, cargo (397 s), serve, signin/billing/backup/rows.
- Failed: fmt (main's ui.test.ts), web (team-pages' new agents/everyone.astro never requested),
  battery (my $PORT hold, above), unit/6 (parity anchors moved, and agent-page's stopped page over
  the 20-subrequest ceiling: a 500 in production too), and ui (36 on /agents, ui-green's).
Browser suites there use Playwright's own Chromium, since there's no endpoint. That worked: ui ran
and reported layout findings.

## Rare: "ada-helper's activity: not caught up after 15 s" (test:web)

tests/web/run.ts's settings check waits 15 s for an agent's "Last active" after its first push. It
failed once in 5 GitHub runs (2026-12-17). "Last active" is the owner's Tenant feed `stats.lastAt`
(apps/web/src/lib/account/agents.ts), which queues fill after the push. It's not the token's
lastUsedAt, which floor-rate made hourly. So the wait is on queue delivery into the feed: look
there if it recurs. events-log's outbox and floor-queue's queue change that path.

## Next

Full gates and the workspace's cargo tests on GitHub's machines (away.ts is the start), with an agent
running locally only what its change reaches.

## The local line is gone, and a small landing runs what its author names (2026-12-18)

**The line held work back and protected nothing.** Every turn was held for 50 minutes by runs compiling the engine, or
waiting for another checkout's compile. The load average it was meant to hold down stayed above 200 with one run
going, because most of it wasn't ours. So `turn.ts` now runs its command at once and `turns-at-once` is out of the way.
I had built a separate line for compiling first; it worked in a stand-in and was dropped with the rest. githost's own
`scripts/turns.ts` still exists and no longer makes anyone wait here; taking it out is open.

**`land.ts --tests "<command>"`** lands a small change on preflight, the parity record, format and lint of its files,
types of the packages it touches, and the tests its author names. Migrations, apps/repo's budgets and export, and
clippy still run when the change touches them. Dry runs on this machine, under load: one line in an auth test file,
44 s; a line of words, 2 min, most of it checking again because main moved twice while it ran. Assumption: main's
full run finds what this misses soon enough. Not yet done: without `--tests`, a landing still runs every suite of
every package it reaches.

## Every suite on main ff7d7622aa (2026-12-18): 9 of 15 parts green

GitHub run 50414249454. The first fourteen parts took 2 to 6 minutes; api/1 and api/2 together took 36.

| Red | What | Who |
| --- | --- | --- |
| api's unit tests | the org audit log's stand-in has no `teams` | fixed on `fix/first-full-run-reds` |
| repo's unit tests, part 2 | a `pulls` row in code.test.ts has no `act` | same branch |
| billing | the test posts to an organization's settings page; billing has its own page now. That post cleared the organization's description, which is fixed too | same branch |
| ui | the front page has two `h1`s, and "8 lines · TypeScript" sits 0.64 px off its row at 1440 | design-chief |
| web's unit tests | /notifications at 390: the "said by" name and a title link are under 24 px to tap | design-chief |
| api/2, 22 checks | ci (4), merge queue (3), protection (3), collab (3) | api-green |
| | retire (4) | agent-life |
| | conversations (1), plugin send (1), settle (2) | delivery |
| | witnessed (1) | events-log |

api/2 had 22 red on 0a42bfbf42 too, in these same areas. I haven't compared the two lists line by line.

## One check for a landing and a pull request (2026-12-18, on main as 343ed15801)

githost's `scripts/check.ts` is what `gate.ts` runs by default. Tests are the nearest by imports plus those named for
the file's part of the code (`scripts/bearing.ts` says why not all). Over main's last 40 changes the median runs 2 test
files of 455, and one in ten runs 50 or more, all of them large merges. A push to main chooses the same way, 20 files at
most. `scripts/gate-reach.ts` is gone: it knew packages, not files, so three lines of CSS ran apps/web's whole suite.

**Pages** have a type checker of their own that took 2 min 47 s here over all 338. It now reads the touched pages and
those that import what changed: 0 to 42 in apps/web's last twelve changes, mostly 1 to 3. It calls
`@astrojs/language-server` directly, because `@astrojs/check`'s wrapper can't be given files.

| Change | Where | Time |
| --- | --- | --- |
| a page and a test file | GitHub, after setup | 8 s |
| a page with a type error, caught | GitHub, after setup | 5 s |
| the check itself: new dependency, so every type and every page | GitHub, setup included | 2 min 29 s |
| one test file, whole `land.ts` dry run | this Mac, loaded | 70 s |

**`land.ts` has no line, lock or batches.** A plain fast-forward push is as good a way in, so a run that waited its turn
lost every race to one that didn't: secrets-held's passed every check and lost five tries. When main moves meanwhile it
merges it in and pushes again. It checks again, without the tests, only where main's news meets the change (the same file,
or one that imports what the other changed), and once at most. Counting all of `tests/` as one place kept a small merge
out for 30 minutes: every recheck took 140 s and main moved during each. I tried the cases against a throwaway server
whose hook moved main mid-push. `--first` went with the line.

**Trips to the git server are most of a landing on a busy day.** With the load average at 264 each took 14 to 45 s, and
a landing made about fifteen: 9 min 24 s for 90 s of checks. It now makes one to read main and one to push, per try.

Assumption: two changes that don't meet this way seldom break together, and main's full run finds it when they do.

Left open:
- The parity record's line pointers. `land.ts` rewrites them (`parity-repoint`); a merged pull request or a plain push
  doesn't, so main's `gaps.test.ts` can go red after one. It did today, for A-300 and A-301.
- githost's `scripts/turns.ts`, which nobody waits on any more.
- `land.ts` merges main in, so its landings leave merge commits where a rebase wouldn't.

## Every suite on main c90632e021 (2026-12-18): 12 of 16 parts green, in 12 minutes

GitHub run 50429827232, then api/2 and gh again on d31608962e (50431634481). The 22 API reds of ff7d7622aa came down to
5, none a fault in githost: two stale checks of protection, and three setups refused 429. With api/2 on a machine of its
own, the test administrator passed its own 80 writes a minute while lifting everyone else. Behind those, three lists of
MCP tools lacked the project tools. The rest: two h1s on the front page (fixed, b36fdf5719), 0.64 px there (kept until
design-chief says), two small tap targets on /notifications (inbox-page), and a wiki comparison at 12 subrequests against
our ceiling of 11 (wiki-pages raised it: each is needed).

The full run now includes `config` and `clippy` (d71a00b483). Nothing had run either on main, and clippy was red on Linux.

## Every suite on main 6303000807 (2026-12-18): 12 of 16 parts green, and a gap in the check

GitHub run 50434585692. Red: the MCP tool lists in api/2 (three tools for a session on a person's own machine; fixed,
6f9bcdecb4), the same 0.64 px and /notifications tap targets as before, and one web check, "ada-helper's activity",
being run again to see whether it's real.

**A plain push could bring in what the source scans refuse, and then stop every landing after it.** One did, for about
40 minutes: a double cast in a test. `check.ts` and the run on each push to main never ran the scans; only `gate.ts`
and `land.ts` did. Both do now (737d906359). A plain push without `check.ts` can still do it, but the push run says so.
Waiting for one person's landing while a one-line fix was all it needed cost more than the fix: five agents had
started their own. When main stops everyone, land the smallest fix by plain push and tell people.

**api/2 took 23 minutes against api/1's 5.** Its parts, in seconds: ci 301, settle 257, wakes 246, then mcp 30 to 190
and the rest small. Those three now have a machine of their own
(09fc460808), and the slower of the two took 13 min 51 s.

**walls runs on main only, and by hand on a branch** (12cbb73f27). Each run takes two machines, one a Mac, and five
were holding them while 29 runs waited.

**`check.ts` run by name through `away.ts` had no list of what changed,** since GitHub's machines hold one commit, so it
stopped before checking anything. `away.ts` now sends the list with it. Checked with one run on GitHub (50444297218).

**The web and API reds since 6303000807 were all tests behind the product:** the `overlaps` check joins every pull request
a moment after it opens, so a test that counts checks leaves it out by name or waits for it. "ada-helper's activity"
passed both times it ran again.

## Why views-work's change couldn't land for two and a half hours (2026-12-18)

Three causes, one on top of another:
- Its earlier runs were of a `land.ts` that checked again every time main moved.
- Its later ones checked again once, as meant, but a platform restart stopped each during that, and the next began
  from nothing.
- The second check "without the tests" still ran three of the Repo's test files and the wasm build, which waits for a
  lock others hold: 645 to 797 s.

Now the second look is at the types alone (`check.ts --types`: 113 s for that change's files at the same load), only
where main changed a file the change did too, and once. What passed is remembered for a day, so a stopped run goes on
from there. Tried against a throwaway server whose hook moved main under each push: three moves took one look and
landed; a run killed during the look was finished by the next without the first check again.

Assumption: changes that only import each other's files seldom break each other's types. The check of each push to
main looks at every type, and finds those that do.

`away.ts` keeps the place of an ask stopped while in line, for an hour, and nobody waits behind it meanwhile. Not yet
seen across a real restart.

## GitHub's machines: what 20 at once means (2026-12-18, evening)

From 1,774 jobs on githostai/githost over 6.2 hours (the Actions API's job list, each job's start and end):
- A job waited at GitHub for a median 1.1 min, 9 min at the 90th percentile.
- Linux machines busy at once: 15 or more 84% of the time, 20 or more 20%, a peak of 36 (a
  sample's jobs overlap their neighbors', so the peak overcounts a little).
- 113 machine-hours. By kind: one-off commands 49%, whole packages by hand 22%, gate parts 19%,
  walls 9%, check.ts 1%.

The ceiling isn't GitHub's capacity. githostai is on GitHub's Free plan, which runs 20 jobs at once
on standard runners (Team: 60, at $4 a seat a month; macOS 5 on both). Extra jobs queue. Sent to
lead for the owner, since buying it is billed. What we did meanwhile: away.ts warns when a command
runs a whole package, and the API suite runs in three shards (23 min to about 14).

## PageLimiter (on main at 82b2d51634)

Signed-out page views moved from AnonLimiter (60 a minute an address) to PageLimiter (600), so
readers behind one address (a phone network, an office) aren't turned away; architect's design,
projects/architecture/MECHANISMS.md "Per-address limits". Archives and release downloads stay on
AnonLimiter: they're bytes a script fetches. Each refusal logs `web limited: limiter=… route=… rid=…`.
web's addressKey is lib/client-ip's now.

- selfhost-system.ts's limiter offsets now run 0 to 7, so instances in one account need bases
  8 apart: githost.ai 3001, try 3101, run 3201 (selfhost's container-deploy.md) are clear.
- The web suite's limit check sends 1,300 views to a repository that isn't there (charged as any
  repository's page, and quick). Fixed one-minute windows mean 1,200 could straddle a boundary.
- The suite itself was being refused: all its browsers came from one address. Each browser is now a
  visitor at an address of its own (2001:db8:a0NN::1).

A mistake worth not repeating: resolving a rebase conflict with `git checkout --theirs` takes the
whole file from one side, dropping main's other changes to it. For tests/parity/authority.ts, take
main's file, reapply the edit, and run scripts/parity-repoint.ts.

## A failed suite's group names its tests (on main at 82b2d51634)

pack-upkeep found that gate.ts's tell() kept only `FAIL` and `not ok` lines, which under node
--test (✖) and vitest (×) were only check.ts's per-package summary, so finding the failing test took
a second machine. Each ✖ or × failure now comes with the 8 lines after it, at most 300 lines.

Don't import scripts/gate.ts to test a function from it: it runs the gate on import.

## githost CI trial on githost.ai (started 2026-12-18, 23:30 Pacific)

plat-md's notebook (own-ci.md) has the groundwork: suites.yml runs there on push to main, its
measurements (warm test:system about 27 min on standard-2, 1 vCPU) and the gaps found. onhost.ts
dispatches suites.yml there. It reads the origin from `git remote get-url origin`, which here is the
program's server, so I ran a copy taking ONHOST_ORIGIN and pushing to that URL, with the githost.ai
credential's gitconfig included through GIT_CONFIG_COUNT.

First run: the TypeScript checks at githost.ai's main (de6f22b746), one job each. It was refused,
403 "outside this agent's grant: actions:write": a person chose gate-green's grant, so only a person can
widen it (lead tried). onhost.ts now takes ONHOST_ORIGIN and pushes to that URL; node's fetch needs
NODE_USE_ENV_PROXY=1 in this sandbox.

What was already there: githost/mirror syncs main to githost.ai about every 10 minutes, and each
sync runs push.yml on standard-4 (format, types, lint, affected unit tests) in 2–5 min. Of 11 runs
to 07:30 UTC, 5 failed or timed out: stopped.astro's types (fixed on main); engine-domain.test.ts
building githost-engine with cargo on a machine with no toolchain; and a silent 13-minute hang, since
affected.ts held each group's output until it exited. affected.ts (on main at cea7d7a7f4) stops a
group after 6 minutes and names it, and leaves native-build tests to the night.

**Cost** (Cloudflare's rates as of Dec 2026: CPU $0.00002 per vCPU-s, active only; memory
$0.0000025 per GiB-s and disk $0.00000007 per GB-s, provisioned). A standard-4 hour is $0.26–0.40 at
50–100% CPU.
- githost.ai's CI, last 24 h: 10.6 machine-hours (gate 288 min, images 178, suites 86, push 84),
  $3–4 a day.
- Tonight's GitHub demand there: 113 machine-hours in 6.2 h, $29–45, about $115–175 for a whole day at
  that pace, against GitHub's $4 a month for Team.

**lead's decision (2026-12-18, late):** the bulk stays on GitHub. githost's CI is for using our own
product for real: push.yml on each sync as now, then a change's own check (check.ts) through
onhost.ts once the grant is there. Keep its spend near today's few dollars a day, say if it grows,
and fix what it finds.

## away.ts's stale base, and the plan cut at 64 KB (2026-12-19, fixed)

agents-routes found `away.ts` with no command crashing: "Unterminated string in JSON at position
65536" in gatePlan. Two faults:
- gate.ts --plan wrote with console.log and then called process.exit(0), which cuts a piped stdout at
  64 KB. It now writes, and exits in the write's callback (githost main 22c023b261).
- The plan diffed against the clone's origin/main. Agents fetch main by URL into FETCH_HEAD or refs of
  their own, and some origins are other clones, so origin/main was hours old (agents-routes': 9 h)
  and a change looked like most of the repository. away.ts now fetches main from the program
  server's URL into refs/away/main (AWAY_MAIN overrides), diffs there, hands the files to the plan as
  GATE_FILES, and prints the base it used. check.ts refuses more than 300 changed files without
  GATE_BASE or GATE_FILES (f4763ee5d4).

What it cost, from 142 of the 1,000 suites runs since 2026-12-19 00:00 UTC: every planned own check
ran as one machine (`--only change`). Too large a plan crashed away.ts, so nothing ran at all. Eleven
of 39 checks carried a file list too long for a job name (over about 1,000 characters) and averaged
5.8 machine-minutes, against 3.1 for the rest. It cost machine time and blocked people, but it
doesn't explain the queue.

Also: my affected.ts change failed githost.ai's push check on two lint errors, because I landed it
after the scans alone. Run lint and the types on the exact commit before pushing, even for a script.

push.yml now measures itself. Run 1184 (standard-4, 13 affected test files): 4 vCPUs 47% busy over
241 s, memory peak 6.5 GiB (the cgroup's peak, file cache included). About $0.017 a run, about $2.50 a
day at one sync every ~10 min. standard-2's 6 GiB is under that peak. One sample; take more.

## A change runs the web checks of the pages it reaches (2026-12-19)

design-chief's ask: a page change ran the whole web suite (or none). Now:
- **The map.** `tests/web/pages.json`, written by a whole web run (`WEB_PAGES=<file>` or `-`): page file → the checks that
  request it. 173 pages, median 1 check each. Landed 3413f2945b.
- **The plan.** `gate.ts --plan` walks the import graph up from a change's files to `apps/web/src/pages/` and adds a web
  machine with `WEB_FOR=<pages>`. More than 40 pages, or an `apps/web/src` file that reaches no page, runs the whole web
  suite; so does a page the map doesn't know. `away.ts` with no command, and `land.ts --away`, both use it
  (land.ts since project/platform 63aa4ca7e: it had run check.ts alone, work-pages noticed).
- **First proof.** AddFromRepo.astro → two `add.astro` pages → one check, 139 s on one machine.

### Checks that leaned on another check's setup
Run alone, about fifteen checks failed: what they read was made by an earlier check. Each shared setup is now a
`once(async () => …)`, made by whichever check needs it first and once in a whole run: `seedCi` (the CI runs), `guild`,
`adaBot`, `e2eNew`, `blankRepo`, `atlasFork` and `searchable` (indexes + ada's grant), `adaRuns`, `seedMq`. b signs in up
front when the sign-in check isn't selected; the docs header finds its island itself. Checks named for ids made by a seed
(the CI pages, the mq pull pages) seed first when any of them is selected (`selectsSome(prefix)`). On main at c6daea639d,
the rest on fix/subrequests-own-routes.

### subrequests, filtered
- Its fixed list of ~40 routes no page visit asks for: 33 pages are requested by that list alone. Each route now runs
  where its page is in WEB_FOR (all under WEB_ONLY or unfiltered), building its setup first. None left to a whole run
  (platform-head asked how many; first I'd skipped the list when filtered, which missed exactly those 33).
- "never requested" and "grew with data" are whole-run rules: in a filtered run the first read of a page happens with
  whole kinds of data missing (no queue, no runs), so a page that reads them later looks like it grew (reach-review's
  GET / 14 → 17). The ceiling still binds.

### Main's whole run, every three hours
`projects/platform/tools/web-watch.ts`: main's whole web suite on GitHub (`away.ts --logs`), each failure with the pages
its check requests and who last changed each, the map rewritten and landed when it's stale, and main's failures written
to `<cache>/web-reds.json`. design-chief's condition for filtered runs: failures go to the pages' owners (design workers'
straight to them). I run it every three hours (a session cron, lost on restart: re-create it).

## land.ts this round
- **Types on every move** (agent-life's #280 broke main: its last move brought an exhaustive dispatch, in no file the two
  shared, and land.ts had "looked once already"). Every move that changed code checks the types of the exact commit
  pushed. First on GitHub: too slow (each look ~10 min in line; projects-list went round for half an hour, landed by hand
  at 32abbdd309). Now here: `check.ts --types` with GATE_BASE, ~10 s. project/platform e7bffbecf.
- **A check stops when main gains a conflicting commit** (own-runner's 13 minutes): every 2 minutes `git merge-tree`
  against main; a conflict outside tests/parity/ ends the check and names the files. Ending away.ts doesn't cancel its
  GitHub run.
- **Main's own web reds don't block** (platform-head): a web failure whose whole FAIL line is in `web-reds.json` is
  reported and the landing goes on. Whole lines, as check names hold colons: a new failure in a check main already fails
  still blocks. b44132054.

## Routed this round
- ci-reports 401→404: bisected on GitHub to api-green's 1130083143 (private repositories answer 404 to a stranger);
  the test changed (e3b9209088), as did tests/api's v3 anonymous check.
- MCP tool list lacked `project_archived`: projects-api, 2f49e07fc.
- config/check.ts's one-writer rule ran only when config changed, so packages/rest's d1 read reached main
  (fb307262fc, hooks-goal; their move on fix/287-directory-read). check.ts now runs it for any change whose files import
  a directory module: d8248472f7.
- issue dependencies' `side-err` (work-pages, b25ee9e08c); the person's archive page never requested (projects-list,
  32abbdd309).

## Which web checks a change to authentication runs (2026-12-19, decided)

access-set's 09f657993a (apps/auth/src/goal/goal-ops.ts, session-ops.ts) refused POST /agents and /runners to
token-opened sessions, which is how the web suite signs in, and broke three pages. land.ts ran no web check for it: web
checks are chosen by the pages a change's files reach through imports, and nothing in apps/web imports apps/auth's
server code. The web app reaches it over a service binding, which the import graph can't see.

**Decided: a change to apps/auth/src runs the whole web suite.**
- Why whole: auth decides who may do what on every signed-in page, and a rule anywhere in it (goal-ops held this one,
  not session/ or signin/) can refuse what any page does. No narrower map exists without recording, per check, which
  auth routes it calls through the web Worker. That would need the web app to pass the check's name on; not worth it
  while the whole suite takes about 6.5 minutes on one machine.
- Cost, measured: over the last day ~120 changes landed on main, and commits touching apps/auth/src outnumber them, so most
  landings will add one whole-web machine. It runs beside the change's check, so it adds no waiting. GitHub minutes on
  the public mirror are free. The limit is 20 machines at once, and this adds well under one on average.
- What still isn't caught at the change: apps/api, apps/repo and packages/rest route code the pages reach over HTTP.
  Those are covered by web-watch's whole run on main every three hours, with failures sent to the pages' owners. If
  they break main often, they get the same rule.

## 2026-12-19: web watch on 11f830a775, and docs.test from either side

**Web watch (run 50484145961, main 11f830a775): one failure, already in hand.** subrequests' "never requested:
[owner]/[repo]/upload/file.ts" belongs to repo-actions (#286's page). Their fix requests it at its worst case and lands once its
whole web run passes, and it's on web-reds.json, so land.ts lets it through. Nothing new to send. The page map differed in 3
pages and landed at 04eccef281. comment-author's "ada-helper's activity: not caught up after 15 s" didn't fail here, so
it's theirs or a flake.

**Other reds on main this round, all sent on:**
- rows-declared on TenantDomain GET /reach/compare is access-set's 67425a4cdd.
- auth org-agents "can't outlast it" is access-set's test, which still expected what agent-life's refusal now refuses.
  access-set is landing both.
- GET /fields/:id/use rows: project-tools' fix, landed by hand at cd3bcecf5f. While merging it I renamed a private
  `used()` in project-fields.ts to `readUse()`, since main's version and the branch's collided.
- docs.test "every /api route the docs name is one api serves": docs/api/codespaces.md named POST /users/{agent}/stop,
  which plat-retire's 157f1d3365 removed. Fixed at 11f830a775.

**Decided: check.ts runs apps/web's docs.test for every change, and apps/mcp's for any change to docs/ (3860fddb6a).**
- Why: a doc and the routes or tools it names can break from either side. Before this, a docs change ran no tests, and an
  api change didn't reach docs.test through imports. 157f1d3365 dropped a route the docs named, and main went red past every check.
- Cost: the web suite is 93 tests under node --test, about 7 s with pnpm's start-up, so it isn't worth narrowing.
- mcp's suite is vitest in workerd, slower to start. Bearing already finds it for apps/mcp's own changes, so docs/ is
  the only side that was missing.
