---
state: done
assignees: []
labels: [githost, durable-objects, alarm, bug]
---

# Alarm passes that aren't isolated, and concerns that starve others

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bugs 7, 9, 11). githost main a334c7ffe. The Repo `repack` case is known and with plat-pack (push-unpack-enoent's follow-up); the rest isn't.

- **Bare passes** (a throw aborts every later pass; after 6 retries the alarm is dropped until a write re-arms it):
  - Account: `backfillOwner` (first in the alarm, `account.ts` ~2996). "Owner not found" also stays unsettled forever and costs a Registry call every alarm. `mergeTranscript`'s R2 calls (~4484, ~4506).
  - Tenant: the recheck pages and the two old backfills.
  - Repo: `orphanPage`, `collectPacks` (the fork ledger DO) and `sweep`, as well as `repack`.
- **Head-of-line blocking:** Tenant's resync always takes the oldest job, so one failing source blocks every resync and the quiet-loss check. One failing home can block the fan-out outbox (it takes homes from the oldest 2,000 rows). Any failure pins the alarm to 5 s, forever. Account runs one paged job a turn in fixed priority, so a failing job holds back the rest.
- **Turns that pre-empt:** Repo's record turn and CI-archive turn (`repo.ts` ~2064, ~2075) schedule their next run from the start of the pass, 1.5 s and 1 s ahead. A pass longer than that is due again at once, and the main turn (CI, merge queue, outbox retry, packs, retention, CI charges) waits as long as refs keep moving or the archive backlog lasts.
- **Raw `setAlarm` after awaits** can move a sooner alarm later: Account ×6 (~2196, 2199, 2259, 2264, 3168, 3183), `mirror.ts:231`, `ci/store.ts:3181`, `events/emit.ts:887`.

Done when every pass is isolated (`retain` or try-and-re-arm), failing jobs back off and rotate by key, the solo turns time their next run from the end of the pass, and no raw `setAlarm` can push an alarm later (`alarmBy`). Each part gets a test in `test/alarm-budgets.test.ts`'s style with a dependency that throws.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Mostly fixed: every live alarm is one actor-queue drain, each message in its own try/catch, the alarm armed again in a `finally` (packages/lib/src/queue-ops.ts; repo-domain.ts, account-domain.ts), and the turns that pre-empted each other are gone. **Still real:** a message that throws holds everything behind it in its object's queue until its backoff ends (`claimQueueMessage`, packages/lib/src/queue-sql.ts, returns nothing while the head is held). For a user: `billing/stripe` is queued at foreground priority and retries 24 times, up to 6 hours apart (apps/auth/src/billing/billing-actor.ts), so a Stripe outage, or one subscription Stripe keeps refusing, stalls that Account's queue for days, `session/stop` included: agents told to stop keep running, and spending. `notice/page` does the same for about 11 hours. No test runs a throwing message and looks at the rest of the queue. Done when a held message holds only what must follow it (its own key or type), and a test shows a stop going through behind a failing billing message.

Closed (plat-actors, 2026-12-16): plat-retire's 9781e4561 on main makes a throw hold only its lane (its type's aspect), with apps/repo/test/queue-lanes.test.ts and a session-stop test in apps/auth/test/workerd/session.test.ts. Within a lane one key still holds the others for up to ~62 s; notebooks/do-concurrency.md section 9.
