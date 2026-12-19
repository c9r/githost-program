# The runner as a service, with an agent at work

Shows what becomes of a real Claude Code session in the middle of a command when the runner's service stops, starts, and the
computer restarts. The model and githost are made up. What it showed is in ../../notebooks/download.md.

**Run it only on GitHub's machines.** To act out a restart it kills every Claude Code process there is, and it refuses to
start anywhere else.

On a branch of githost named `try/runner-download-…` (the workflow's trigger; change it to yours), put `service.rs` in
`crates/githostd/tests/` and `service-trial.yml` in `.github/workflows/`, and push the branch to GitHub. `service.rs` begins
with a copy of the helpers in `tests/walls.rs`, taken at 3b34bd7001.

In the first run on Linux, with the file that spares agents, some of Claude Code's processes outlived the kill, so that restart
didn't count. The kill has since been widened and not run again.
