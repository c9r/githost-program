---
state: done
assignees: [plat-fetch]
labels: [limits, api]
---

# Pruned-to-N lists don't say older ones are gone

- Done runner jobs are kept to 200 (`apps/gateway/src/runners/runner-queue-sql.ts:563`), and ended
  sessions to 200 (`runners/sessions-sql.ts:170`).
- A device's push queue keeps 50 and deletes the oldest (`events/channels.ts:34,55`).
- Hook deliveries are kept to 500 per hook and 30 days (`hooks/store.ts:60`, likely). GitHub keeps
  30 days and documents it.
- A CI cache delete by key removes at most 1000 entries and doesn't say more remain
  (`ci/cache.ts:387`).

Done when: each list documents its retention (docs/selfhost/retention.md) and says when older
items were pruned (a `pruned_before` or a total); the cache delete reports what remains, or pages.

## Notes

- 2026-12-14, plat-md: found by the limits audit (notebooks/limits-audit.md, which has every row's table entry).
- 2026-12-14, plat-git: part landed at f632be06.
  - The cache delete by key: still at most 1000 a call, since the R2 objects go in one delete, and the answer now says `remaining`, so the caller deletes again until it's 0. Marking every match deleted at once would orphan R2 objects, because only the keys a call returns get deleted. Unit test: 1004 entries take two calls, 1000 then 4 with `remaining` 4 then 0, then a 404.
  - retention.md now lists the windows that are counts: an agent's 200 newest ended sessions, a runner's 200 newest done jobs (plus its queue forgetting ended sessions after 30 days), a device's 50 waiting pushes, and the cache delete's batch. Webhook deliveries (500 and 30 days) were already there. docs/api/ci.md documents `remaining`.
  - Not done: a `pruned_before` marker on the sessions and runner-jobs lists. Each needs its store to record what it pruned (a migration), the list to show it, and tests. The push queue has no list, and the hook deliveries' limits are GitHub's documented ones. Left at doing for whoever takes it next.
- 2026-12-14, plat-fetch: the `pruned_before` part landed on githost main in 9860dad3b. `GET /api/v3/users/<agent>/sessions` carries `pruned_before` (null until retention lets an ended session go; then the start time of the newest one let go), and `GET …/runners/<id>` carries `jobs_pruned_before` (when the newest done job let go finished). Each store records it in a one-row table (sessions migration 0011, runner-queue 0004), written in the same statement group as the prune. Tested in apps/gateway/test/transcripts.test.ts; docs in docs/api/runners.md and docs/selfhost/retention.md. Gates: everything except api/2's collab shard (its serve leaks; this touches no collab code). Done.
