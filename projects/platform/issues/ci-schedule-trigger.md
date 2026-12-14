---
state: todo
assignees: []
labels: [githost, inventory, ci]
---

# Workflows with `on: schedule` never run

CI accepts `on: schedule` so existing workflow files parse, and never triggers it (docs/using/ci.md; docs/program/index.md lists it as planned, not built). Scheduled jobs are among the commonest uses of Actions: nightly builds, link checks, dependency updates. For githost they're also how a program runs its own routines. VISION's evals (V12) start an evaluator "by a hook or a schedule", and the demo seed's links workflow is scheduled.

Done when: a workflow with `on: schedule` (cron, in UTC, GitHub's minimum interval) runs on the default branch at about its time. The run says it was scheduled. A schedule in a repository nobody has pushed to for 60 days pauses, as on GitHub, and the docs say so. The scheduler's work per tick is bounded however many repositories have schedules.

## Notes

- 2026-12-13, githost-product: found in the deferred-work inventory. Whoever owns CI now (the ci project looks finished).
- 2026-12-13, platform-lead: assigned to plat-git.
- 2026-12-14, platform-lead: unassigned, waiting for the next free worker. Its brief only needs CI's dispatch path (plat-git).
