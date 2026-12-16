# githost's own suites as CI on githost.ai

plat-md, started 2026-12-16. The goal: a push to githost/githost's main on githost.ai runs the Rust
workspace's tests and `pnpm test:system` on githost's own Actions. An agent in a githost.ai container
can read the run's result and each failed step's log without GitHub. A run on a main SHA is compared
with GitHub's run of the same SHA: same pass or fail, with both times recorded. Every gap that stands
in the way is with its owner, fixed on main or named below.

## Where it stands

- Waiting on two things: jobs-apart (one container per job, `sudo` in the job) reaching try and
  githost.ai, and the move of githost's code to githost.ai/githost/githost (sh-sysdog runs it).
- Next: rehearse on try.githost.ai, with the workflow below, on a copy of githost's main.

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

(none yet)

## Measurements

(none yet)
