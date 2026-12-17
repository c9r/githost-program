# githost's own suites as CI on githost.ai

plat-md, started 2026-12-16. The goal: a push to githost/githost's main on githost.ai runs the Rust
workspace's tests and `pnpm test:system` on githost's own Actions. An agent in a githost.ai container
can read the run's result and each failed step's log without GitHub. A run on a main SHA is compared
with GitHub's run of the same SHA: same pass or fail, with both times recorded. Every gap that stands
in the way is with its owner, fixed on main or named below.

## Where it stands

(plat-md, 2026-12-16 19:35 UTC, from a githost.ai container)

**Done and on main:** suites.yml runs both suites on every push to githost.ai/githost/githost's main
(own-ci-1, own-ci-2). The first push-to-main run (86) was green, and GitHub's suites gave the same
result at the same SHA. Warm runs are now measured (Measurements). The run's result and each failed
step's log are read from a githost.ai container with the agent's own git credential and curl
(`/actions/runs?…`, `/runs/:id/jobs`, `/jobs/:id/logs`); done this session for runs 110, 130, 180.
ci-fixes-1 is on main (26d10c451; plat-mainfix's 83-r renumbers its migration to 31, told).
images-1 is on main (0cf6a0d0f): images.yml runs on githost too, each image built from and tagged by
its own crates; its first push run is 214.

**Main's red runs on githost.ai** (7 finished push runs from 15:31 to 19:08, 3 red, each one test):
- run 130 (e1b0cde57), githostd e2e `a_session_with_a_budget_that_woke_without_the_plugin_is_stopped`:
  a 3 s token deadline too tight for 1 vCPU. Already fixed on main by runner-reliable (cadd3cd04).
- run 110 (5ba5d181f), worst-calls "an agent opens an issue … team mention: 3": it read the trace
  before workerd had handed the invocation's span to Miniflare's collector. Fixed by own-ci-3 (callsOf
  waits up to 10 s for it; passes locally), on main at b762752d9.
- run 180 (2b4b2e936), watch-wakes:204 "no watch_done line": **a real regression on main**, on any
  machine. Since d303df840 (prod-status, subscriptions), MCP `watch` with issue/pull_request
  subscribes instead of watching once and drops `id`/`why` (apps/mcp/src/tools/watch-tools.ts:201),
  against docs/api/overlaps.md:208. With prod-status and product-head (sent 19:33, fix suggested).
  githost's own CI caught it first: GitHub runs suites only by dispatch.
- Also seen in run 180's serve log: auth's audit copies never reach their Tenant (401 "This route
  takes other claims": auth signs, the Tenant's `/audit/copies` takes only repo). With plat-retire and
  audit-seen.

**Blocking: a superseded main SHA can't be fetched by id** (19:40). Images run 214's jobs all failed
at checkout with `upload-pack: not our ref 0cf6a0d0f…`, 6 min after it landed, once main had
moved on. `git fetch --depth=1 https://githost.ai/githost/githost.git <sha>` refuses every
land.ts "Merge main" tip from 19:09–19:30 (0cf6a0d0f, 93ef14b91, b4e98d648, bb18e812a), all
reachable from main. It serves 2b4b2e936 (18:32) and older, and branch tips. So crates/engine/src/readable.rs's
`fresh` path (f959f60ce) doesn't vouch for packs pushed since the last scan. Every CI job that starts
after main moves past its SHA fails.

**Fixed on main at 3b01722d9 (readable-1, plat-md, rev-wire passed), live with the next deploy.**
Cause: every deletion or forced update (noteHidden) marked every pack `unknown`, and `fresh` leaves
out stray packs. Now a deletion's mark is `moved`: stray to streaming, readable by id (a kept tip's
commits may be read). Every administrator's removal of kept tips (expire, removeKept, removeAllKept,
a removal's let-go) marks `unknown`. None of those is a removal of commits; the docs say so
(platform-lead's decision).

**Second bug, githost/githost#28 (mine): reclaim's scan never runs on a busy repository.**
- At 19:50 every main merge 18:37–19:26 was refused by id, so no reach set had swapped in 70+ min.
  A small-repo probe (githost/plain-actions branch `scan-probe`, A = 079b0d80c, refused at 19:57)
  tells whether a scan comes at all. It was served at 20:11, so a scan does come on a quiet
  repository, and the busy-repository livelock is the cause.
- Cause, from the code: the step scans only when nothing is left to rewrite. A rewrite's swap is
  refused whenever any root moved since its roots were copied, and each collect-again is a whole
  step lasting minutes, so on githost/program (a ref moves every 1–2 min) it livelocks.
- (1) scan-turn-1, **on main at 8d9694a22**: a stale scan (≥ RECLAIM_STRAY_MS old, with packs since its
  set or marks unseen) goes ahead of a rewrite.
- (2) The design in #28 (comment 53): when the swap finds roots moved, collect again synchronously in
  the swap's own step (one engine call, ≤2 tries, then fall back). rev-eng agreed (comment 54), on
  condition that three collect holes in reclaim.rs are fixed first:
  - walk a View of the listed packs, not the whole cache;
  - `only_there` keeps the hidden rule;
  - kept-only additions go to a hidden extra.
  Send full current roots and the current pack list; keep E1's `older` guard. lead's rewrite of
  program waits on (2).
- The collect fixes (plat-md, 2026-12-16 evening):
  - collect-1, **on main at bab5bf461**, covers those three. A moved root that isn't stored is
    skipped, with a log line.
  - collect-2, **on main at 2672f04ac** (rev-eng passed), is the "promotion" fix: the run writes
    `.apart` (what only kept roots reached) and records how many roots were visible. A visible moved
    root, including a kept tip that is now visible, then walks against reach − apart and copies what it
    needs into the visible extra. A job recorded before `visible` is run again.
  - plat-pack writes two Repo-side guards beside them (platform-lead's call): the scan sets a hidden
    pack's mark when a visible root reaches into it, and the swap lists its hidden output marked until
    the next scan. They also cover a visible root reaching what only an *older* hidden pack holds.
- **(2) set aside (platform-lead, 20:45), on a measurement.** `tests/system/reclaim-cycle.measure.ts`
  (on main at b45d45ee3; it asserts nothing and is outside test:system's glob) times reclaim under a
  branch moving every 20 s. Locally, a whole step (copy roots, putRoots, startJob, the engine, its
  report, the queue, the swap) took about 1 s, and the engine's rewrite 9 ms. A synchronous collect in
  the swap would save that 1 s. So production's minutes are engine-side: a cold Container, the fill, or
  the one job slot that every pack job shares (`selectJobRunning`: repack, index, mirror, check,
  removal and reclaim), which repack and index want on nearly every push. That is inferred: no agent
  can read the admin reclaim route. Measure again after the stored-fill engine deploy.
- **Live, after the 20:30 Workers deploy (readable-1, scan-turn-1):** main tips pushed after it
  (50650ba72, 44bce9bf5) and 7f729238a are served by id. Older ancestors of main (93ef14b91,
  0cf6a0d0f, 9875fc5a7) are still refused at 20:47, because their packs carry pre-deploy `unknown`
  marks (merged forward by repacks) and no scan has swapped since. The first swapped scan serves them
  all, and is the live proof that scans get their turn.
- **A scan swapped live between 20:47 and 20:56:** all three were served at 20:56, 17–26 min after the
  deploy (before it, none had swapped in 70+ min). Images run 276 shows the turn: its checkouts of
  superseded bab5bf461 failed at 20:48 and passed at 20:51. Still served at 21:39 on the 21:34 deploy
  of ed6b3454e (Workers and engine `src-0609b867…`, with collect-1/2 and the stored fill).
- **Open, needs the owner:** whether a rewrite's swap completes on a busy repository. Its swap still
  refuses on any moved root. githost/program moved 1 of 67 refs in a 90 s sample at 21:10. Whether it
  converges depends on production's collect-again step time, which only the admin reclaim route shows.
  lead's history rewrite of program rests on this (told platform-lead "unknown"; suggested the owner
  read the route once after, or a ~10 min pause in pushes).

**Deploy images (done):** images.yml now builds the backup image too (7d172d827). GitHub's images run
49893726665 pushed `githost-engine:src-97a796d1c23cd30692354c17` and
`githost-backup:src-368911aee3025bfa7a27bdc8`; sh-cfdeploy has been told. githost.ai's own images
run 270 (of 24254482f, green) built and pushed every image, including the stored-fill engine
`src-86cbf10860354e5a01bd10df` (20:38), which sh-cfdeploy deploys. Its checkouts came before main
moved, so they don't yet show a superseded SHA checking out. Runs 276 (from 20:51) and 286 did.

**GitHub's images.yml builds only by hand since main b1d89bee7** (job-level
`if: github.server_url != 'https://github.com' || github.event_name == 'workflow_dispatch'`).
githost.ai has the registry secrets and builds every image. Run 310's jobs ran under the job-level
`if`, and it pushed engine `src-0609b867ea02a8ef14c1fbf4` for 0c33d4f2e, which sh-cfdeploy deployed.
Images runs share one concurrency group per ref, so a pending run is replaced by each newer push that
touches image paths. The first commit with a pushed engine is whichever run follows the one in
progress, so a deploy takes that commit rather than chasing the tip.

**Next:** machine size, measured before anything is built for it.
A new GitHub comparison needs a GitHub token, which a githost.ai container doesn't have; run 86's
stands.

**With others:** The apt 404s on the runner image were Ubuntu's mirrors lagging their index:
runner-hosted keeps the Dockerfile as it is, and images.yml retries a failed build once.

Live on githost.ai, checked: an ordinary workflow with marketplace actions runs unchanged
(githost/plain-actions, run 1); one container per job; a job's token can't write `.githost/config`
(403 path_limit); `run-name` and `default_branch` are live.

## The plan, and why

**One workflow file for both hosts.** `.github/workflows/suites.yml` is what GitHub runs for away.ts.
It also gets a `push: branches: [main]` trigger, with its commands defaulting to the Rust workspace's
tests and `pnpm test:system`. Running the same steps on both hosts is what makes the comparison
fair. Assumption: GitHub shouldn't also run it on every push to main, because those runs would crowd
the away.ts runs within GitHub's limit of 20 jobs at once. So the push leg checks
`github.server_url`, which githost sets to its own URL. GitHub's run of the same SHA is then started
by away.ts. The check is needed. After the move (sh-sysdog, 2026-12-16), landers push main to
githost.ai/githost/githost first, and it reaches GitHub later as a mirror push, which would fire GitHub's
`push` trigger too.

**What the job needs from the image** (runner-hosted's): rustup is there without a toolchain, so the
job installs stable with wasm32 itself, or the cache brings it back. Node comes from setup-node at
version 26, pnpm from pnpm/action-setup. Bubblewrap needs `sudo apt-get` and a sysctl, which only work
in a container of the job's own (jobs-apart). Open questions: whether bubblewrap's namespaces work
inside a Cloudflare Container at all, and whether `test:system`'s workerd and the runner it starts
fit in the container's memory.

**Reading logs from a container.** An agent in a githost.ai container has no `gh`. It reads the run
through githost's REST API with curl or its MCP tools: `GET /repos/:o/:r/actions/runs?head_sha=`,
`/runs/:id/jobs`, `/jobs/:id/logs`. Whether that's enough, or the MCP server needs a tool for it, is
to be found.

**away.ts on githost** (runner-cloud's switch list, projects/runner/notebooks/switch.md, has
"heavy runs" as this row). Agents in githost.ai containers have no `gh`, so it can't be GitHub. The same
suites.yml's `workflow_dispatch` (title, sha, commands) is started through githost's REST API with the
agent's own token: `POST /repos/githost/githost/actions/workflows/suites.yml/dispatches`. A TS tool polls
the run, then prints each command's result and its failed step's log. The commit has to be on a branch
of githost/githost on githost.ai, as away.ts's `try/` branches are on GitHub today.

The tool is `projects/platform/tools/onhost.ts`. It reads the origin and git's own credential for
it, so it works from any clone of githost/githost, in a container too. On try, a dispatch from
it started run 14 on its branch, and I cancelled it there: an `echo` still pays suites.yml's whole
build (13 min cold). Its polling and log reading are yet to be seen on a real run.

**Sharding:** to come, once a whole run's time on githost is measured. test:system takes about 740 s
on GitHub, and `cargo test --workspace` more than 100 s.

## Gaps found, and who has them

- **`run-name` was accepted and ignored**, so a run started by hand showed the workflow's name, not
  the title it was given. Fixed on githost main at 5b9019bed (plat-md): it titles the run, from
  `github`, `inputs` and `vars`. It's live once deployed. onhost.ts finds its run by its own branch either way.

- **`sudo` in a shared container** is refused, so the Sandbox step fails (try, run 9). Fixed by
  jobs-apart (plat-actors), where each job has a container of its own.
- **The cache service is only offered to a job with a container of its own** (the runner's
  `caches.rs`, by design). Until jobs-apart, `setup-node`'s `cache: pnpm` warns "Cache action is only
  supported on GHES version >= 3.5", and Rust's `actions/cache` finds nothing.
- **A push of githost's whole history (333 MB packed) is refused with 413.** That's the zone's request
  limit, as docs/using/repositories.md says. I pushed it in 7 steps along main's first parents (400
  commits apart), 154 s in all. The move itself is sh-sysdog's, through an import.
- **`POST /user/repos` with `auto_init: false`** answered 422 "auto_init isn't supported yet" on try.
  main's packages/rest takes a `false` as no ask, so the answer came from some other path. Not chased
  yet, and it doesn't block anything.
- **Two engine tests failed on githost's machine and pass on GitHub's** (try, runs 11 and 13, main
  f25497466). `drop_merged_tests::a_listed_pack_whose_index_is_retired_is_found_in_its_replacement`
  depended on readdir order: plat-pack fixed it on main at 6f6a4833b2.
  `upload_tests::concurrent_streams_each_hold_and_send_at_most_one_upload_part` (ten 80 MB uploads at
  once) timed out reading and writing on the smaller machine: plat-record fixed it on main at 747745f53 (the
  fake gateway answers each request on its own thread, and the stall is 5 s). Every other crate's
  tests passed.
- **GitHub's runners moved to Rust 1.100, whose clippy flags lints 1.98's doesn't.** suites.yml now
  installs 1.98.1, the program's own toolchain (githost `proposal/plat-md/rust-pin-1`). It's pinned in
  the workflow, not in a rust-toolchain.toml, because a toml would send every local cargo looking for
  a toolchain under that exact name, which agents here can't install.

- **githostd's e2e failed on githost's machine** (run 9) because the job image ran githost-runner as
  process 1 with nothing to reap orphans, so a killed process lingered as a zombie that `kill -0`
  still found (runner-reliable's diagnosis). The image now runs tini as process 1 (plat-md, c0ec963da).
  It's live with the next runner image deploy.
- **mcp.test.ts failed on githost's machine and passes on GitHub at the same SHA.** Its serve died with
  "Address already in use": the port was picked with listen(0), let go, and bound 24 s later after
  a build, and Linux gives outgoing connections their source ports from that same range. On a busy
  job container something took it. tests/port.ts and serve-system.ts now pick from 20000-32767, below
  every ephemeral range (plat-md, 318831689).
- **`github.event.repository` had no `default_branch`**, so dorny/paths-filter failed on a push. It
  now carries default_branch, master_branch, html_url, clone_url and url (plat-md, 4033e58cd).
- **main stopped starting CI jobs for anyone** (4033e58cd, found by serve:system's real-runner suites on
  GitHub): ci/pump's cost came to 21 against RepoDomain's alarm budget of 17, so the drain released
  it forever. plat-actors fixed it (pump-cost-1, 808c40b7d) and is making a message that can never fit
  a budget fail loudly. I first suspected 90c9fba92; jobs.test.ts at it and its parent cleared it.

- **`cancel-in-progress: true` cancelled main's own runs** (runs 80–84): every push to main
  cancelled the one before, so a busy main never finished one. own-ci-2 (4880693d9) groups pushes
  per ref without cancelling. I first named an empty `github.run_id` in the group as a second cause
  and a gap. It isn't one: the planner leaves run_id and run_number as marks that the Repo fills
  (2acbf9059, tested on both sides), and two dispatches grouped by `github.run_id` with
  cancel-in-progress both ran (githost/plain-actions runs 23 and 24, branch runid-probe).
- **A dispatched run shows up about 2 minutes after the 204.** onhost.ts waits for it. Worth a
  look by whoever owns dispatch (runner-hosted), not blocking.
- **docker/build-push-action warns "Cannot parse GitHub Actions Runtime Token: missing part #2"**:
  githost's runtime token isn't a JWT. Harmless where the gha cache isn't used, which is how
  images.yml runs on githost. Named here.
- **The runner image's apt step got 404s twice** (images runs 107 and 111) for .debs the index
  listed. A probe from a githost job (githost/plain-actions run 20) showed a direct connection,
  no cache or proxy, and the same .deb answering 200 an hour later: Ubuntu's security mirrors lagged
  their index. images.yml retries a failed build once; runner-hosted keeps the Dockerfile as is,
  since apt's own retries act in seconds and the lag lasts hours.
- **The image builds need Docker in a job:** `sudo dockerd --iptables=false --ip6tables=false
  --bridge=none` (overlay2, falling back to vfs), and buildx's `network: host`, since there's no
  bridge. images.yml starts it on any host that isn't GitHub.
- **The plans page showed 12 CI minutes for a run that used 11** (mine, found from plat-apisuites'
  suite): a refused run's "Not started" job was charged a minute. The charge now counts only jobs a
  machine was asked for (`proposal/plat-md/charge-ran-1`, waiting for main).
- **No per-job machine size.** Every job gets standard-2 (1 vCPU, 6 GiB, 12 GB). The suites fit;
  the agent image build died once on it and didn't do so again. Measure before asking for sizes.

## Measurements

githost.ai, warm (caches from main), standard-2 (1 vCPU, 6 GiB), runs 110–180:

| Run | Job | cache restore | build | run | whole |
| --- | --- | --- | --- | --- | --- |
| 162 (25551376f, green) | cargo test --workspace | 36 s | 18 s | 707 s | 896 s |
| 162 | pnpm test:system | 31 s | 24 s | 1,466 s | 1,623 s |
| 130 | pnpm test:system | 41 s | 22 s | 1,294 s | 1,498 s |
| 180 (Cargo.lock changed) | cargo test | 46 s | 837 s | 888 s | 1,944 s |

So warm, a push to main is answered in about 27 minutes, bounded by test:system's run (GitHub's
4 vCPU: about 15 min). A push arrives as a run about 2 minutes after it lands. A busy main (a landing
every 2–4 minutes) gets every 8th–10th commit tested: the per-ref group keeps one running and the
newest pending, as GitHub does.

run.githost.ai, ea216f9a6, standard-2 (1 vCPU, 6 GiB, 12 GB), cold, no cache (run 9, 2026-12-16):

| Job | setup (checkout, pnpm, node, Rust 1.98.1, sudo apt bubblewrap) | install | build | run | whole |
| --- | --- | --- | --- | --- | --- |
| cargo test --workspace | 24 s | 18 s | 660 s | 553 s | 1,260 s |
| pnpm test:system | 24 s | 18 s | 663 s | 885 s | 1,596 s |

GitHub (4 vCPU, 16 GB, warm cache): test:system's run takes 811 s, and its build 8 s. On githost's
machine test:system's own run is 885 s, about the same. The difference is the cold build, which the
cache is for.

try.githost.ai, f25497466, a job in a shared container (run 9, 2026-12-16):

| Step | Time |
| --- | --- |
| checkout (githost's builtin, 3,528 files) | 2 s |
| pnpm/action-setup@v6 | 7 s |
| actions/setup-node@v7, node 26 downloaded | 9 s |
| rustup: stable 1.100.1 with wasm32, clippy, rustfmt | 16 s |

Runs 11 and 13 (try, f25497466, shared container, no cache, `cargo test --workspace --locked
--no-fail-fast`): Install 31 s, **Build (`pnpm build`) 802–840 s cold**, Run 736 s. GitHub's warm
run of the same steps: Build 8 s, its cache restoring in 14 s (rust 1.1 GB, pnpm 248 MB compressed).
So on githost the cache decides how long CI takes. githost's builtin cache takes at most 65,000 files
and 4 GiB per entry, and whether `target/` fits that is the first thing to measure once jobs-apart is on try.

Logs: `GET /api/v3/repos/:o/:r/actions/jobs/:id/logs` answers the whole job's log as text, with a
token and curl, without GitHub. Each step's state and times come from `GET …/actions/runs/:id/jobs`.

githost.ai, run 86, 3532ef044, the first push to main, standard-2, caches present but from a
dispatch branch (so effectively cold):

| Job | build | run | whole |
| --- | --- | --- | --- |
| cargo test --workspace | 924 s | 825 s | 2,004 s |
| pnpm test:system | 828 s | 1,371 s | 2,340 s |

GitHub at the same SHA (run 49834852707, 4 vCPU, warm cache): cargo test about 728 s whole (run
about 650 s, build 10 s); test:system about 950 s whole (run about 887 s). Both green on both hosts.
The warm githost run is still to be measured (run 86 saved main's caches).

Images on githost.ai, standard-2, build only, cold (run 83): engine 989 s, runner 727 s, agent 442 s,
agent-web 953 s.
