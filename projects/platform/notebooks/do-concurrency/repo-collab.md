<!-- plat-actors, 2026-12-14: one of five per-class audits by subagents I briefed; the notebook (../do-concurrency.md) says which findings I checked and which stay suspects. Line refs at githost a334c7ffe. -->

# Repo DO, collaboration side: concurrency audit

Scope: issues/PRs/reviews, mergeability, merge queue, auto-merge, CI (ci/), plans CI charges, hooks, push hooks, record, overlap/watches, search manifest, decisions, releases. Refs at HEAD (a334c7ffe). Paths are relative to apps/gateway/src.

## Bugs and suspects (most important first)

**B1. Alarm starvation: the record and ci_archive turns time their next run from the start of the turn, not its end. Confidence: high. Impact: delay, possibly hours.**
`alarm()` (repo.ts:2064-2087) gives the record compute and each ci_archive page a turn of their own, then calls `setAlarm(Date.now())`. The "full" turn runs only when neither is due. That turn holds ciAlarm (dispatch retries, watchdog), queueAlarm, overlap/watches, record_feed, flushCiCharges and retention().
- The archive pass returns `Math.max(next, t + 1000)` (2083), where `t` is the turn's start. A page is up to 20 sequential R2 puts (ci/retention.ts:225), so it can take 1 s or more. When it does, the next alarm finds ci_archive already due and runs another archive turn. The comment says "so the other turn runs between pages", but that only holds for pages under 1 s.
- recordPass returns `now + RECORD_DELAY_MS` (repo.ts:2157; 1500 ms; `now` is the turn's start) whenever refs moved during the engine call. Every refs/heads update bumps the generation (repo.ts:4096), and that includes the merge queue's own `refs/heads/gh-readonly-queue/*` refs. So in a busy repo, if a compute takes more than 1.5 s, the alarm runs record turns back to back.
- Trace: a 90-day backlog of check runs exists (first archive after an upgrade, or a high-volume repo). Pages take about 2 s each. Every alarm becomes an archive turn until the backlog drains. Meanwhile pending dispatches get no retries, stalled runs are not failed, merge-queue timeouts and min-entries waits don't fire, CI charges are not flushed by the alarm, and the record feed waits. The record and archive turns can also alternate with each other and keep the full turn out entirely.
- Fix (small): base the next due time on the end of the pass (`Date.now() + 1000`, `Date.now() + RECORD_DELAY_MS`). Or record "last turn was solo" and force a full turn next. Owner: platform. Cost: about 10 lines.
- Test: extend test/alarm-budgets.test.ts (it already sets the `ci_archive` due time). Seed 41 archivable checks and slow the R2 `put` mock by 1.1 s. Run the alarm twice; today the second alarm is still an archive turn and `ci_dispatches.tries` never moves.

**B2. `retain()` loses a wake-up that a concurrent `retainBy` asks for while an async pass is running. The record issues-page branch hits this. Confidence: high. Impact: stale record until the next write or read.**
retain (retention.ts:32-58) reads the pass's due time, awaits `pass()`, then writes the returned next time, or deletes the row (49) if it gets `undefined`. While the pass runs, its own row is still due (≤ now), so a concurrent `retainBy(name, at)` returns early (retention.ts:70) and does nothing. So any async pass must work out from SQL, after its await, whether more work arrived.
- Trace: recordPass (repo.ts:2147) has `stale = false` and `issuesBuilding = true`, so it calls `issuesPage`, which awaits the engine (repo/record.ts:2105). Meanwhile a push bumps the record generation, and `flush()` calls `retainBy("record", now + 1500)` (repo.ts:1644), which does nothing. The page finishes the rebuild, `issuesPage` returns false, and recordPass returns `undefined`, so the `record` row is deleted. The alarm's tail (2135) finds no record due. `recordStale` is true but nothing is scheduled until the next `flush()` (any write) or a record GET (2541/2560). In a quiet repo the record and its feed (decision notifications) stay stale until then.
- The stale branch is safe: computeRecord returns `moved` (record.ts:874). ci_logs (ci/retention.ts:107) and ci_archive (241) re-read SQL after their awaits and are safe.
- Cross-scope, same class: `mirrorPass` (repo.ts:4833) calls `tm.stale(this.sql, head, tip)` with the head and tip read before the engine await. After `applyPage`, `built_from` equals the old tip, so it reports "not stale" when the tip has in fact moved. Its comment ("or the tip moved again while this rebuild ran: due now") is not what the code does. Result: wasted work, because commits fall back to an engine `dirs` call. This belongs to the git-core auditor.
- Fix: in recordPass, return `record.recordStale(this.sql) ? now + RECORD_DELAY_MS : …` after `issuesPage`. Generally, retain() could re-read a per-pass "requested" generation that retainBy bumps unconditionally. Owner: platform. Cost: 1 line, or about 15 for the general fix.
- Test: test/record.test.ts. Stub the engine so the issues page is held on a deferred promise. While it is pending, call `update()` on refs/heads/main, then resolve it. Assert that `SELECT due FROM _retention WHERE pass='record'` still has a row (today it has none).

**B3. `syncForkPull` doesn't check that the PR head it read is still current, so a fork PR's head can move backwards. Confidence: medium. Impact: lost update; likelihood low. (Fork pulls straddle the git-core scope.)**
syncForkPulls (pulls/forks.ts:131-188) checks the fork tip once, then awaits forkPullInfo, the tenant, readersOf and the engine `adopt` before `base.syncForkPull(head)`. `syncFork` (pulls/store.ts:993) and `newRevision` (849) apply any head that differs from the current one, with no expected-head check. githost-collab has `max_batch_size: 1` and no `max_concurrency`, so two pushes become two concurrent invocations.
- Trace: the fork branch moves H0→H1→H2 within seconds. Invocation 1 (H1) passes the tip check, then its `adopt` (a bigger pack) is slow. Invocation 2 (H2) finishes first: the PR is at H2, revision 2. Invocation 1 then applies H1: revision 3, head H1. The PR now shows and would merge H1 while the fork is at H2, and stays that way until the next fork push. Retries are safe, because a retry re-checks the fork tip (forks.ts:132).
- Fix: pass `info.head` as the expected head and refuse the sync in the tx when `r.head !== expected`. Owner: platform (collab). Cost: about 5 lines.
- Test: tests/api/collab.ts has the fork-PR flows. A DO-level version could call `syncForkPull(H2)` then `syncForkPull(H1)` and assert the head stays H2 (with the fix, H1 carries `expected = H0`).

**B4. `decisionAsk` can create an open decision on an issue or PR that was just closed or merged. Confidence: medium. Impact: cosmetic or stuck item; likelihood low.**
It reads the issue/pull and checks "open" (repo.ts:6352-6366), awaits `principal()`, which can make an Account DO `profile()` call (6279), then inserts in `tx` via `askDecision` (decisions.ts:755). `askDecision` never re-checks the subject's state. If a close or merge runs during that await, `withdrawReview(..., null)` (issues/store.ts:1140) withdraws the open decisions, and then this one is inserted open and its "asked" notification goes out. Approving a merge decision later fails in `enableAutoMerge` ("already merged"), so the decision stays open in the decider's list.
- Fix: re-check the subject's state (and title/ref) inside the tx. Cost: about 6 lines.
- Test: test/decisions.test.ts. Mock `accountStub(...).profile` to close the issue via `collab()` before it resolves, then assert the decision count with `state='open'` is 0.

**B5. `reserveAsset` doesn't re-check that the release exists after awaiting the plans check, so it can create an orphan asset. Confidence: medium. Impact: storage leak and invisible billed bytes; plans only, likelihood low.**
It reads the release (repo.ts:6941), awaits `storageRoom` (6950), then `rel.reserveAsset` inserts with no release check and no foreign key (releases/store.ts:276; the table at 23-38 has none). If `deleteRelease` runs in between, its returned asset ids don't include the new row. The upload finishes as `uploaded` and `storedBytes()` (repo.ts:1698) counts it against the owner forever. The response also carries a stale `tag`/`draft`.
- Fix: re-read the release in a `transactionSync` with the insert. Test: tests/api/releases.ts, or a DO test with `storageRoom` mocked to delete the release mid-call.

**S1 (low). The search manifest compare-and-swap keys on the indexed oid, so ABA is possible.** `swapManifest` (search/repo.ts:637) compares `indexed`. Scenario: runs A and B both start from X; A swaps X→Y; the branch is force-pushed back to X and run C swaps Y→X′. B's swap from X then succeeds. B's segments came from the original X, some of which A already queued as garbage, and C's fresh segments are leaked. Search self-heals because `m.indexed !== tip` triggers a re-ask, but any segment deleted after its grace period breaks the next incremental build. Fix: compare-and-swap on a monotonic swap counter.

**S2 (low). Possible double dispatch.** A new dispatch is the API's to send first; the alarm retries it after `FIRST_TRY_MS` = 60 s (ci/store.ts:111). If the API's `trySend` takes longer than 60 s, `retryDispatches` (2188) sends it again. The state compare-and-swap (`AND state='pending'`, 731) keeps the DO consistent, but the runner may see the dispatch twice. Runner-side dedupe was not checked.

**S3 (low). Two raw `setAlarm` calls in the CI watchdog.** ci/store.ts:3181 (`now+60_000`) and 3183 (`now+1000`) can push back a sooner alarm that a request armed during `expireArtifacts`' R2 await. Later passes in the same turn re-arm their own due times (armQueueAlarm, retain, the record alarmBy), so in practice this is repaired. Should use `alarmBy`.

## Safe, by pattern
- **Job/apply split; the apply half re-validates.** The engine call happens in a queue consumer, and the DO side is synchronous with a check.
  - `noteCheck` re-checks head and target tip before writing `checked` (repo.ts:1908), so a stale mergeability result is dropped.
  - Queue `queueBuilt`/`queueLand` check `gen` and `state='locked'` and compare-and-swap the base (`db.cur(e.base) !== e.group_base` → rebuilt; pulls/queue.ts:1097, 1136).
  - `queueStepEnqueue` re-reads head and auto-merge state in the tx.
  - `merge` uses the compare-and-swap in `mergePull`; `autoMergeMissed` compare-and-swaps on the token.
  - `pushedDone` takes each hook once with `takePushed` inside one `transactionSync` (repo.ts:3896), so a repeat applies nothing.
  - `addCommitPage` uses compare-and-swap.
- **Generation-checked.** computeRecord stores `gen` and returns `moved` (record.ts:809, 874). Notes made during the await are merged via `notedSince`. `ciAlarm`'s ETag restore uses `total_changes()` and a burned counter (ci/store.ts:3873-3897).
- **Keyed or idempotent.**
  - `flushCiCharges`/`PlansCi.flush` (plans-ci.ts:56-90): it deletes only the keys of the page it sent. A charge inserted during the RPC survives, and concurrent flushes double-send but Account applies each key once (plans-ops.ts:386).
  - `recordRun` is `ON CONFLICT DO NOTHING`.
  - `feedSent` deletes by `v`; `reportStorage` compare-and-swaps on `plans_seq`.
  - Dispatch transitions are guarded by `state='pending'` (ci/store.ts:731, 1614, 2181).
- **Pure SQL, no I/O await:** issues and PR collab ops (`tx`), hooks (`prepareDelivery`/`recordDelivery`), overlap/watches steps (transactionSync in the alarm), `autoMergeRefused`, `mergeablePage`/`mergeableContinue`, `decisionAct`'s write (`actOn` re-reads, decisions.ts:888).
- **Re-reads after the await:** `expireCiLogs`, `archiveChecks` (only R2-then-mark; an update of a 90-day-old check during the puts would lose its new text: cosmetic), `artifactCreate` (only the quota admission can overshoot).
- **Benign stale writes:** `prepareMerge` (5276) and `merge` (5369) clear `auto_merge_due` after an await. Worst case, the auto-merge job is queued again, and the merge compare-and-swap protects the merge. `setPlanWarnings` from concurrent flushes can be last-writer-wins (cosmetic).
- **Instance fields in scope:** `rateChanges` is synchronous. `facts`, `pushing`, `committer` and `commits` belong to the other scope.

## Alarm (repo.ts:2060)
1. **Record turn** (retain; exclusive, then `setAlarm(now)`).
2. **ci_archive turn** (retain; exclusive).
3. **Full turn:**
   - `ciAlarm`: `.catch` logs it; it also re-arms itself after 60 s on error (ci/store.ts:3886).
   - `queueAlarm`: `.catch`. If `tick` throws, `armQueueAlarm` is skipped and queue deadlines wait for any other alarm.
   - overlap+watches (retain); `flush` (bare); record_feed and tree_mirror (retain).
   - repack/reclaim/orphans, collectPacks, sweep, reportStorage: bare, git core.
   - `flushCiCharges`: bare, but the RPC error is caught; it re-arms every 60 s while the Account call fails.
   - `expireExportState`; `retention()`: `warnIfLarge` and `outbox.prune` are bare, the rest use retain.
   - Finally, `alarmBy` for record.

A throw from a bare git-core step skips flushCiCharges and retention(). Six consecutive failures drop the alarm, and only the passes that already called `alarmBy` in that turn stay armed.

Starvation: see B1. Raw `setAlarm(Date.now())` at 2069 and 2085 can only move the alarm sooner. `flushCiCharges` (2055) uses min logic. Raw setAlarm calls that can push the alarm later: S3.

## Structure
- repo.ts (7,588 lines, about 200 methods) mostly delegates: pulls/*, ci/store.ts (3,910), repo/record.ts (4,038), decisions, releases, hooks, pushhooks, search. The good pattern, a two-RPC job/apply split with the engine await in a consumer, keeps most handlers synchronous. But each apply's check is hand-written in a different module (`gen`, head+tip, `expected`, token, `takePushed`). Nothing marks an apply that forgot its check; B3 is that case.
- Alarm arming is reimplemented at least 7 times: repo.ts `alarmBy` (2671), retention.ts `alarmBy`, `armQueueAlarm` (5822), `armWatchdog`, ciAlarm's catch, `flushCiCharges`, plus raw calls. The "turn of its own" design is spread across `alarm()`, `retain()` and each pass's return value, which is how B1 and B2 slipped through. Each pass's return value silently decides both its own schedule and whether other concerns run.
- `tx()` (783) awaits `retainBy`+`flush` after the transaction. Callers then write again outside it (merge 5369, noteCheck 1989), which reads as if it were in the transaction.

## Recommendations
- **Change:**
  - B1: end-relative delays (platform, small).
  - B2: recordPass re-check plus the mirrorPass tip, then a "requested" generation in retain (platform, small/medium).
  - B3: syncForkPull takes an expected head (collab, small).
  - B4 and B5: re-validate in the tx (small).
  - S3: use `alarmBy`.
  - Write the job/apply rule down: every apply takes its expected precondition.
- **Don't change:** the job/apply split, the PlansCi keyed flush, the queue's `gen`+compare-and-swap, `pushedDone`'s take-once, computeRecord's `gen`.
