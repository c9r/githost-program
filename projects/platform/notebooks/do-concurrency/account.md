<!-- plat-actors, 2026-12-14: one of five per-class audits by subagents I briefed; the notebook (../do-concurrency.md) says which findings I checked and which stay suspects. Line refs at githost a334c7ffe. -->

# Account DO concurrency audit

Scope: `apps/gateway/src/accounts/account.ts` (4,719 lines) plus `accounts/*`, `accounts/queue/*`, `billing/*`, `plans/*`, and `events/emit.ts` Outbox. All paths are under `apps/gateway/src/`.

## Bugs (ranked)

### B1. The revoke cascade's cursor write uses state read before the await, so a child moved in mid-page is skipped. Security, medium confidence.
`cascadePage` reads `s` at account.ts:1842 and the page rows at :1843. It then awaits the children's `revokeTree` (:1855). At :1884 it writes `{...s, after}`, where `after` is the last id on the page.

While that await is open, `addChild` (:1755) can run on the same revoked DO. It inserts the child and "rewinds" the cursor to `min(s.after, id-1)` (:1765). Two things go wrong:
- The page's write at :1884 overwrites that rewind.
- If `s.after` was already ≤ id-1, the rewind changes nothing, and the new row's id is below the page's last id.

The `more` check at :1880 is fresh, but it only looks at `id > after`.

New agents (`agentMade`, :2694) are safe: their ids are higher than any existing child. That is the case the existing test covers (cascade.test.ts:216, which only adds the child *after* the cascade has cleared). Children moved up by retirement are not safe, because they keep older, lower ids. The path is `retireWork` → `moveChildren` → `reparent` → `to.addChild` (retire.ts:209, account.ts:2143).

Trace:
1. P is revoked. Its cascade page reads children [R=10, …, Y=50]. There are 8 rows, so each child's share is 0 (:1854).
2. R is in the middle of a retirement page, moving its child C=30 to P.
3. P's await calls R.revokeTree(by, 0). R sets its cascade but reaches nobody in the call. R's in-flight `retireWork` then deletes C from R's list (:2231).
4. Meanwhile C's `reparent` calls P.addChild(30). This sets after=min(0,29)=0, so nothing changes.
5. P resumes and writes after=50. `more` is false, so it writes cascade=NULL.

Result: C is under a revoked tree with live tokens, and no cascade will ever reach it. A retirement runs a page per second over many seconds, so the window covers every page await of P's cascade while it runs. It does need a revoke and a retirement in the same subtree at the same time. Likelihood: low, impact: high.

Fix (small, in the cascade aspect): add a `gen` counter (or a `rewind` field) to `CascadeState`. `addChild` bumps it. After the await, `cascadePage` re-reads the state, and if `gen` changed it writes `min(after, fresh.after)`. Re-revoking is harmless.

Test, modelled on cascade.test.ts:
- `runInDurableObject` on P, with P revoked and children {10, 50}.
- Replace `instance.env.ACCOUNT.get` with a stub whose `revokeTree` waits on a deferred promise.
- Start `cascadePage(8)`. While it is pending, call `instance.addChild(30, "c")`, then resolve.
- Assert that `cascade` is NULL and child 30 was never sent `revokeTree`.

### B2. `rechainWork` overwrites a chain change that arrived during its await. Lost update, medium confidence.
`rechainWork` reads `after` and `a` (the chain) at :2188–2190. It awaits `rechainPage`, which calls `restoreChain` on each child, then writes `rechain_after = next` at :2195.

A `restoreChain` or `reparent` on this agent during that await sets a new chain and `rechain_after=''` (:2132, :2161). The alarm's write then overwrites the restart:
- If `next` is null, the walk ends. Children already sent keep `[this, …old chain]`, and the rest never get the new chain.

Trigger: two retirements in one chain within about a page RTT. Effect: descendants keep a stale chain. Chains only shrink, so a stale chain contains extra (retired) ancestors. That narrows reach too much (`chainCap`, auth/can.ts:571) and misroutes mentions; it does not escalate privileges. Likelihood: low.

Fix: a compare-and-swap, `UPDATE account SET rechain_after=? WHERE rechain_after=?`, plus sending a page's chain only if it is still current.

Test: modelled on retire.test.ts. Hold a child's `restoreChain` stub, call `restoreChain(newChain)` on the parent while it is held, then release. Assert `rechain_after` is `''` (not null) afterwards.

### B3. Orphan jobs: a re-add or re-remove during the job's last page deletes the opposite job. Lost update, high confidence on the mechanism, low likelihood.
`orphanWork` reads job `j` (:3398) and awaits `children`/`creatorLeft` (:3434–3437). It then runs `DELETE FROM orphan_jobs WHERE member_lc=?` (:3455), with no check on `kind`.

`orphan_jobs` is keyed by `member_lc` (migrations/account/0008:17). A `setMember` → `memberBack` during the await replaces the 'left' job with a 'back' job (:3385). The last page then deletes the 'back' job and still sends the "M left" notice (:3459). If it was the only page, `memberBack` found no `orphaned` rows and queued no 'back' job at all; the page then inserts those rows.

Result: M is a member again, but M's org agents keep `stopped`, and `startSession` refuses them as "revoked" (:3995) until an owner adopts them. The opposite case is that 'back' deletes a fresh 'left' job (:3430). That is mostly cosmetic: `chainCap` still caps the agent, but the agent is never marked and no notice is sent.

Fix: make the final delete `WHERE member_lc=? AND kind=?`, and have the 'left' page re-check that the job is still 'left' before inserting `orphaned` rows.

Test: modelled on cascade.test.ts:347. Hold `creatorLeft`, call `setMember` while it is held, release, then assert that a 'back' job exists or the agent is not stopped.

### B4. `startSession` checks revoked/retired/stopped before an await and does not re-check after. Wasted work, high confidence.
The check is at :3995, before `await pickRunner()` (:4014). After the await, only `live` is re-read (:4021). A `revokeTree` or `retire` during the await still lets a "starting" session be inserted (:4037), and the caller queues a runner job for a revoked agent.

Its credentials fail `verify` (:1233), so this is not a security leak. The runner slot is held until the session ends.

Fix: re-read `info()` after the await. Test: modelled on sessions.test.ts, holding `pickRunner` and running `revokeAll` during it.

### B5. The bare `backfillOwner` at the top of the alarm can stall every concern. Availability, medium confidence.
`await this.backfillOwner()` (:2996) calls the Registry (`lookupAccounts`, :3221) without a try/catch.

If the Registry fails for a legacy Bot, `alarm()` throws before the cascade, the outbox retry, retention and the billing queue drain. After 6 retries (about 2 minutes) the alarm is dropped. Nothing re-arms it until a request calls `alarmBy`, or the object is evicted and the constructor runs again (:723).

A separate liveness problem: if the owner is not found, only `owner_type=''` is written (:3232) and `owner_id` stays null. `needsOwner()` therefore stays truthy forever, so `settled` (:3000) is false forever. Retirement and rechain of that agent then never run, and it costs one Registry lookup on every alarm.

Fix: wrap `backfillOwner` in try/catch, and treat "looked, not found" as settled.

### B6. `mergeTranscript` runs bare in the alarm. Availability, medium confidence.
R2 `get`/`put` (:4484, :4506) are not caught. A persistent R2 error makes the alarm throw, and the outbox, retention and queue drain behind it are skipped until the retries are exhausted. Fix: run it through try/catch or `retain()`.

## SUSPECT, low impact
- **Out-of-order owner-list writes.** `listCompact` (:3927) and `sessionUsage` (:4595) send state computed before the await through fresh stubs, and `setListed` is last-writer-wins (runners/sessions-sql.ts:482, usage-sql.ts:238). Concurrent `sessionMoved`/`startSession` calls can regress the owner's `session_state` and `session_runner`, which `pickRunner` counts. A failed call is never retried. Fix: guard the write with `since`.
- **`noticeWork` deletes a resend's pages.** It runs `DELETE … WHERE event=?` (:2443) after its await, which can remove pages that an `accountNotice` with the same event id re-inserted meanwhile. Cosmetic.
- **`startCheckout` can create two Checkout sessions.** The `selectEntitled` check (billing-ops.ts:49) comes before two Stripe awaits, so concurrent checkouts can each get a session (the comment acknowledges this). A user who completes both pays twice. `entitledPlan` picks the newest.
- **`cancelForDeletion` vs `applyEvent`.** A queued `applyEvent` whose GET came before a cancel could upsert "active" over "canceled". It is unreachable today because nothing calls account deletion.
- **Cascade double work.** A `revokeTree` RPC and the alarm's `cascadeWork` can page the same cascade at once. Re-revoking an already-revoked child restarts its whole subtree cascade from 0 (:1813). Flapping children multiply this; it is wasted work only.
- **Token issue across `crypto.subtle` awaits** (`createToken` :1564, `sessionToken` :1352, `connectorCode` :1371, `connectorToken` :1388). These are safe only because workerd's SubtleCrypto resolves synchronously. If it ever yielded, `createToken` could insert a live token on an account revoked meanwhile, and `restore()` would revive it. `connectorCode` and `sessionToken` re-check at verify time.

## SAFE, grouped
- **Re-validated after the await.** `TranscriptsSql.merged` re-counts parts and drops the merged object if they changed (transcripts-sql.ts:269). `applyEvent` re-derives the plan inside a `transactionSync` from the re-read Stripe state, and `customerId` is write-once (billing-ops.ts:233). `revokeTree` re-reads `info`/`cascadeState` after `revokeAll` (:1812–1813).
- **Keyed and idempotent.** `chargeCompute` deduplicates per key with `ON CONFLICT DO NOTHING` (plans-sql.ts:139), keeps keys 45 days (plans-ops.ts:40) against the Repo's 60-second retry (repo.ts:2046), and has no non-storage await before it writes. `setRepoStorage` is guarded by `seq` (plans-ops.ts:438). `acceptEvent` deduplicates by event id inside a transaction.
- **Single writer.** The `retire` JSON column is written only by `retire()` once (guarded by `retiredAt`) and then only by the alarm, so the stale `s` write at :2262 is safe. `narrow_after` is written only by the alarm.
- **Sync only, or a transaction.** `revokeAll`, `revokeToken`, `verify`/rate charge, org `change()` (the transaction comes before the outbox await), `retire()`, `connectorRevoke`, `setGrant`.

## Alarm (account.ts:2995)
Order:
1. `backfillOwner` (bare, B5).
2. One paged work, the first that is pending: cascade → tree walk → orphan → retire (needs `settled`) → rechain (needs `settled`) → org notice page → transcript merge. Each catches its own errors except `mergeTranscript` (B6). The "no chain" throw in `backfillTree` at :3201 fires at most once.
3. `outbox.flush` (sendBatch is caught).
4. `outbox.prune` (`retain`).
5. Retention passes `tokens`, `transcripts-age` and `transcripts` (all `retain`).
6. `warnIfLarge`.
7. The actor-queue drain, only when Stripe is on: at most 5 messages, receivers caught.

Starvation:
- Only one work runs per alarm, in fixed priority order. A work that keeps failing (cascade at 1 s, :1986; tree, retire or rechain at 60 s, :3168/:2199/:2259) holds back every work after it, with no attempt cap and no way to skip past it. That is unbounded in principle and bounded by the outage in practice.
- A cascade stuck on one child keeps the object hot at 1 s and starves retire, notices and merges.
- The retention passes and the queue drain still run on every alarm, so they are delayed but not starved.

Raw `setAlarm` calls that can push a sooner alarm later:
- In the alarm, after an await: `backfillTree` :3168 (+60 s) and :3183, `rechainWork` :2196 and :2199 (+60 s), `retireWork` :2259 (+60 s) and :2264. An RPC's `alarmBy(now+50)` made during that await is overwritten; for example, `revokeTree` on a retiring agent has its cascade's next page delayed by up to 60 s.
- In RPCs: `retire` :2089, `reparent` :2150, `restoreChain` :2164 (+100 ms, minor).
- In the Outbox: sendBatch failure, emit.ts:886 (+2 s).

The queue's header claims "never moves the alarm later" (queue-ops.ts:3); these other concerns do not follow that. No `deleteAlarm` calls exist. Fix: replace these with `alarmBy`.

## `account-actor.ts` and the actor queue
`account-actor.ts` (34 lines) is only a prefix dispatcher, and it has one consumer: `billing/apply-event`.

The queue (`account_queue`, queue-sql.ts) works like this:
- It is drained only by `alarm()`, one message at a time, at most `DRAIN_BATCH=5` per alarm, so billing events never interleave with each other.
- It does not serialize anything else. Cascade, retire, rechain, orphan, notices and merges are separate state machines, each a JSON column or table with its own pending predicate. They interleave freely with RPCs; B1–B3 live there.
- The table has no size cap. In practice it is bounded by Stripe event deduplication.
- It also serves as a retry timer, through `scheduled`/`retryAt` with backoff up to 6 h for 24 attempts (billing-actor.ts:15).
- Non-Stripe errors are retried every 60 s forever with no attempt cap (queue-ops.ts:47), which keeps the alarm armed.
- It is drained only while Stripe is configured (:3069).

## Structure
- **One class owns about 15 concerns.** `account.ts` holds identity, orgs/teams/invitations, tokens/sessions/connector, rate limits, plans proxying, the owner's agent list, runners, sessions, transcripts, usage, billing, and six paged alarm state machines (cascade, retire, rechain, tree walk, orphan, notice).
- **The `accounts/*` modules are mostly stateless helpers.** cascade.ts is 64 lines and retire.ts holds only the page logic. The state transitions and alarm wiring for each machine sit in `account.ts`, so a column's writers are scattered. For example, `cascade` is written at :1767, :1814, :1851 and :1884 across three methods; B1 sits in the gap between them.
- **Re-arming is inconsistent.** It uses `alarmBy` in some places and raw `setAlarm` in others, and the shared actor queue exists but is not used for this paged work.

## What should change
- **B1 (cascade `gen` and min-merge, plus a test).** Owner: whoever owns cascade.ts. Cost: about 20 lines.
- **B2 and B3 (CAS and `kind`-guarded deletes).** Cost: about 10 lines each.
- **B5 and B6 (try/catch, and treat not-found as settled).** Cost: about 10 lines.
- **Replace raw `setAlarm` with `alarmBy`.** Cost: trivial.
- **B4 (re-read `info()`).** Cost: 2 lines.

What should not change: the keyed charge deduplication, the queue-then-apply Stripe design, and the transactional org `change()`.
