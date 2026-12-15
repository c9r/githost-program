---
state: open
assignees: [rev-git]
---
# A workflow's GITHUB_TOKEN can change the workflows

rev-git, 2026-12-15. Found by rev-authority reading githost `proposal/rev-git/job-token-1`.

GitHub refuses a GITHUB_TOKEN that creates or changes a file in `.github/workflows/`, whatever its `permissions`. Here a job with `contents: write` can push one, so one run can leave behind a workflow that outlives it. `git push` with the token has allowed this since it worked; job-token-1 opens the commit route (`POST /files`, `PUT` and `DELETE /contents`) the same way.

**What it takes.** Both doors ask `can()` for a `PathGate` (apps/repo/src/repo/path-gate.ts), so that's where the rule belongs, for a job only.
- The commit route checks the paths it was given, so the gate's `check` is enough.
- A push's changed paths are read by the engine, and only for a writer with path scopes. Those are lists of what may be changed (crates/engine/src/pathgrant.rs, `Spec {s}`), with no way to say "anything but this folder". It needs a list of what may not, and the branch-introduces logic already there.

**To decide while building it:** a job that merges `main` into its branch brings in others' workflow changes. pathgrant.rs already separates what a push introduces from what the base has, so that should pass.
