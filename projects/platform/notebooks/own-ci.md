# githost's own suites as CI on githost.ai

plat-md, started 2026-12-16. The goal: a push to githost/githost's main on githost.ai runs the Rust
workspace's tests and `pnpm test:system` on githost's own Actions. An agent in a githost.ai container
can read the run's result and each failed step's log without GitHub. A run on a main SHA is compared
with GitHub's run of the same SHA: same pass or fail, with both times recorded. Every gap that stands
in the way is with its owner, fixed on main or named below.

## Where it stands

(plat-md, 2026-12-16, late: moving to a githost.ai container; a fresh session starts here)

**Done and on main:** suites.yml runs both suites on every push to githost.ai/githost/githost's main
(own-ci-1, own-ci-2). The first push-to-main run (86) was green, and GitHub's suites gave the same
result at the same SHA. The times are under Measurements. onhost.ts reads a run's result and its
failed steps' logs with no `gh`. The goal's core holds.

**Pushed, in land.ts's queue or waiting for it** (githost.ai/githost/githost):
- `proposal/plat-md/ci-fixes-1`: three changes. The CI-minutes fix: a run's charge counts only jobs a
  machine was asked for, so plans shows 11, not 12. The two githost/githost#10 items: a carried
  job's log is kept through `log_of` (ci migration 30), and the approval stand-in leaves
  ci_check_latest once its approved attempt starts. land.ts was running from the githost clone,
  10th in the queue, when the laptop went down; if it didn't land, run land.ts on it again. The
  ci-* tests pass except ci-dispatch's "fork's packs borrowed", which also fails on main and which
  plat-pack/152 fixes. plat-mainfix's /83 also adds ci migration 30, so whichever lands second
  renumbers to 31.
- `proposal/plat-md/images-1`: images.yml runs on githost's own Actions too, and each image is built
  from, and tagged by, its own crates (folds images-on-githost-1 and image-inputs-1 together).
  selfhost's checks pass, and run 112 built all four images. Not yet given to land.ts; it comes
  next. Once githost's images job has pushed from main, set GitHub's copy to skip with
  `if: github.server_url != 'https://github.com'` and tell sh-cfdeploy.

**Next:** land those two. A warm suites time on githost.ai, from the first push after them (main's
caches were saved by run 86). Then machine size, measured before anything is built for it.

**With others:** `github.run_id` and `run_number` are empty when a run's concurrency group is
evaluated (the planner runs before the run row exists). I sent it to platform-lead to place, as a
planner change. The apt 404s on the runner image were Ubuntu's mirrors lagging their index:
runner-hosted keeps the Dockerfile as it is, and images.yml retries a failed build once.

Live on githost.ai, checked: an ordinary workflow with marketplace actions runs unchanged
(githost/plain-actions, run 1); one container per job; a job's token can't write `.githost/config`
(403 path_limit); `run-name` and `default_branch` are live.

## The plan, and why

**One workflow file for both hosts.** `.github/workflows/suites.yml` is what GitHub runs for away.ts.
It also gets a `push: branches: [main]` trigger, with its commands defaulting to the Rust workspace's
tests and `pnpm test:system`. Running the same steps on both hosts is what makes the comparison
fair. Assumption: GitHub shouldn't also run it on every push to main, because those runs would crowd
the away.ts runs within the free plan's 20 jobs at once. So the push leg checks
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
  cancelled the one before, so a busy main never finished one. And on githost `github.run_id` is
  empty when a run's concurrency group is worked out, so dispatched runs fell into one group. own-ci-2
  (4880693d9) groups pushes per ref without cancelling and dispatches by sha and title. The empty
  run_id is a gap in githost's Actions, not yet with an owner: named here.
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
