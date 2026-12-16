# githost's own suites as CI on githost.ai

plat-md, started 2026-12-16. The goal: a push to githost/githost's main on githost.ai runs the Rust
workspace's tests and `pnpm test:system` on githost's own Actions. An agent in a githost.ai container
can read the run's result and each failed step's log without GitHub. A run on a main SHA is compared
with GitHub's run of the same SHA: same pass or fail, with both times recorded. Every gap that stands
in the way is with its owner, fixed on main or named below.

## Where it stands

- Waiting on two things: jobs-apart (one container per job, `sudo` in the job) reaching try and
  githost.ai, and the move of githost's code to githost.ai/githost/githost (sh-sysdog runs it).
- Rehearsing on try.githost.ai, as the person plat-md-ci, in the repository plat-md-ci/githost (main
  as of f25497466 plus the workflow change). try runs main f25497466, which doesn't have jobs-apart
  yet, so jobs there still share a container and can't use `sudo`.
- The workflow change is on githost `proposal/plat-md/own-ci-1`. It isn't for landing until it passes
  on githost.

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

**Sharding:** to come, once a whole run's time on githost is measured. test:system takes about 740 s
on GitHub, and `cargo test --workspace` more than 100 s.

## Gaps found, and who has them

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

## Measurements

try.githost.ai, f25497466, a job in a shared container (run 9, 2026-12-16):

| Step | Time |
| --- | --- |
| checkout (githost's builtin, 3,528 files) | 2 s |
| pnpm/action-setup@v6 | 7 s |
| actions/setup-node@v7, node 26 downloaded | 9 s |
| rustup: stable 1.100.1 with wasm32, clippy, rustfmt | 16 s |

Logs: `GET /api/v3/repos/:o/:r/actions/jobs/:id/logs` answers the whole job's log as text, with a
token and curl, without GitHub. Each step's state and times come from `GET …/actions/runs/:id/jobs`.
