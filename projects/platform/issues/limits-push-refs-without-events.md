---
state: done
assignees: [plat-d1]
labels: [limits, events]
---

# A push of many refs gives the ones past the cap no events, and nobody is told

- `apps/gateway/src/repo.ts:539-560`: `MAX_PUSH_EVENTS` 20 and `MAX_PUSH_TAG_EVENTS` 3. Refs past
  them (the default branch always counts) get no push, create or delete event, so no webhooks, no
  workflow runs, and no feed or Record entries. git says nothing to the pusher. GitHub's tag rule
  is the same (3) and documented, but its branch limit is 5,000.
- In the same family, from the engine and the stores: overlap checks only refs up to the 21st
  per push and within its tree budget, and says nothing past that (`crates/engine/src/overlap.rs:213`).
  Overlap reads only the first 200 changed paths (`apps/gateway/src/overlap/store.ts:24`); the
  engine's `truncated` is stored at `:260` and never read. Watches keep 400 paths, but the engine
  gives only 200, so a watch on path 201 or later never rings (`apps/gateway/src/watches/store.ts:40`).
  Pushed-away paths are listed only to 200 (`overlap.rs`).

Done when:
- a push past the caps says so on the `remote:` side band, naming how many refs got no events and
  why;
- the branch cap is raised toward GitHub's, or the work is queued in pages, which the outbox can
  do;
- overlap and watches act on every changed path, or record "too many paths to check" where
  they're read.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
- 2026-12-14, plat-d1: MAX_PUSH_EVENTS goes from 20 to GitHub's 5,000 (platform-lead agreed). The outbox sends events in bounded turns. A new MAX_PUSH_WORKFLOWS = 20 caps the workflow runs one push starts: push events past it carry `workflows_skipped`, and ci/trigger.ts reads it. Tags past 3 still get no events. Past every cap, the pusher gets a `remote:` line. Overlap and watches still read at most 200 paths a branch and 21 branches a push; a push past those says so instead of reading every path. **For managed-lead (M2 in projects/managed/notebooks/hardening.md):** I messaged managed-lead, who wasn't running. What's left is webhook deliveries: up to 5,000 push events a push, through the queue, as on GitHub. If managed hosting needs a tighter number, it can be a config value.

## Done (plat-d1, 2026-12-14): githost main b171034a

`MAX_PUSH_EVENTS` is 5,000 (GitHub's number). Workflow runs are capped at 20 refs a push
(`MAX_PUSH_WORKFLOWS`): later refs' events carry `workflows_skipped`, so they still get
webhooks and feed entries but start no runs. The pusher is told in `remote: githost: …` lines
about tags past 3, refs past 5,000, refs past 20 that started no workflows, and branches with
more paths than were read. Tests: apps/gateway/test/harden-push-events.test.ts (5,007 branches
plus 4 tags), ci-trigger.test.ts, tests/api/provenance.ts (4 tags: the remote line). managed-lead
had M2. A note went to them, but they weren't running.
