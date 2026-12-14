<!-- plat-actors, 2026-12-14: one of five per-class audits by subagents I briefed; the notebook (../do-concurrency.md) says which findings I checked and which stay suspects. Line refs at githost a334c7ffe. -->

# Repo DO: git core and storage, concurrency audit (apps/gateway/src/repo.ts @ HEAD a334c7ffe)

## Bugs (most important first)

**B1. `this.pushing` stays set across push()'s post-commit awaits, so other ref moves emit the wrong provenance.** Confidence: high. Severity: wrong data in emitted events and webhooks, which are immutable once sent. Likelihood: medium on busy agent repositories.
- `push()` sets `this.pushing = pushed` at repo.ts:4307 and clears it only in `finally` (4319). That `finally` runs after updateNow's awaits: `retainBy` (4509), `mirrorDue` (4510), `flush()` (4511, a Queue sendBatch that opens the input gate), and `scheduleRepack`/`scheduleReclaim`.
- Trace: push A, whose trailers name sessions S, commits its transaction and awaits sendBatch at 4511. Meanwhile `merge()` runs `this.tx` (5338) → `pulls.mergePull` → `db.apply` (778) → `emitRefUpdate`, which reads `this.pushing` at 4171. The merge's `push` event then says `provenance.sessions = S` (A's sessions). The same happens to a release tag via `saveRelease` → `apply` (6833), to `queueLand`, and to any other `db.apply` caller.
- The comment at 4323-4327 claims this is safe. It is safe only for the stretch between set and first use, not between first use and clear.
- Fix: clear `pushing` right after the `transactionSync` in updateNow (or set and clear it inside the transaction), or pass it into `apply()` as an argument. Owner: platform. Cost: about 5 lines.
- Test: in test/provenance.test.ts, use `runInDurableObject`. Start `push()` with `pushed={trailers:[...]}`, `vi.mock` the events queue so `sendBatch` blocks on a deferred, then call `merge()`. Assert the merge's `repo_events` row has `sessions: []`.

**B2. Outbox flush stops after 3 rounds without arming the alarm, so the tail of a burst stays unsent.** Confidence: high. Severity: delivery delay (webhooks, index, notifications), not loss. Likelihood: medium under concurrent writes.
- events/emit.ts:758-766: `do { again=false; more = await once(); if (more) {setAlarm(now); break} } while (again && ++rounds < 3)`.
- Trace: writers W1..W4 each `emit` and then `flush()` while one flush is running. W4 arrives during round 3, so `again` is true when the loop exits. Nothing arms the alarm (`more` was false), and W4's request answers.
- W4's events stay at `sent = 0` until the next write to the repository or its next alarm. On a quiet repository that can be days away (the next retention due time).
- Fix: after the loop, `if (this.again) await this.h.storage.setAlarm(Date.now())`. Owner: platform. Cost: 2 lines.
- Test: unit-test `Outbox` with a fake host whose `queue.sendBatch` awaits a gate. Fire 5 overlapping `flush()` calls, each preceded by an `emit`. Assert that either every row has `sent = 1` or `getAlarm() !== null`. Nearest file: test/events.test.ts.

**B3. Repack's output is inserted without `merged`, so a push that races a repack is marked as overlapping and forces another repack.** Confidence: high. Severity: wasted work (one extra engine merge, which can be up to rMax bytes, an extra R2 write, and streamed clones off in the meantime). Likelihood: medium to high: a push lands while the repack triggered by the push before it is in flight.
- repo.ts:2896 calls `insertPack(key, …, "githost", undefined, cut)` with no 8th argument, so `packs.merged` is NULL for M.
- insertPack (3801-3809) waives the overlap mark only for a pack whose `merged` keys are all in the push's `known`.
- Trace: push P is checked by the engine against known={A,B,C}. Meanwhile the alarm's repack swaps A,B for M (2882). P's `push()`/`addPack` then runs insertPack: M is not in `seen`, and `M.merged === null`, so P gets `duplicates = 1`.
- `repackPlan` (packstore.ts:172) then merges from P through M, the pack just written. fetch/plan.ts:36/75 also keep the streamed path off until that repack.
- Commit 9fccfa829's message says "A repack's output records the packs it merged, so a push racing it isn't marked as overlapping". The argument was never passed.
- Fix: pass `merge` as the 8th argument at 2896. Owner: platform. Cost: 1 line.
- Test: in test/repack.test.ts (or a runInDurableObject test), seed packs A,B,C. Swap via a stubbed engine `repack` returning objects>0. Then call `addPack(P, …, known=[A,B,C])` and assert P's `duplicates = 0`.

**B4. A server-side commit can write the old branch's tree rows into a mirror the alarm is rebuilding for a new default branch.** Confidence: medium (the trace is complete; it needs a three-way coincidence). Severity: data corruption. Later API commits on the new default branch can silently gain files. Likelihood: low.
- `commitNow` decides `onMirror` and reads the mirror at 4613-4629 for ref A (the default branch). It then awaits `PACKS.put` (4690) and, when hooks are registered, `judgeWrite` (a Loader call).
- Meanwhile `editRepo` switches the default branch to B (4948; editRepo does not call mirrorDue). The alarm's `retain("tree_mirror")` (2121; it runs with no row) → `mirrorPass` → `tm.due` (treemirror.ts:163-169) wipes the rows, sets ref=B and target=tipB, and awaits the engine.
- The commit resumes. The CAS on A succeeds, and the `within` callback (4751-4754) calls `tm.advance` with A's upserts and removes, plus `built_from=commitA`, without re-checking `tm.current`.
- `applyPage` then rewrites only the directories in B's delta and sets `built_from=tipB` (199). A's rows in directories B lacks (for example, a directory the commit created) survive, and so do rows in directories applied on earlier pages.
- The mirror now claims to be current at tipB. The next `commitFiles` on B that touches such a path reads A's rows (`tm.read`) and builds them into B's tree.
- If the rebuild had already finished before `advance` ran, the next delta from commitA heals the mirror. The corruption needs the rebuild to be in progress.
- Fix: inside `within`, run `advance` only if `this.headRef() === req.ref && tm.current(sql, req.ref, tip)`. Otherwise leave the mirror stale. Owner: platform. Cost: about 3 lines.
- Test: build on mirror-seed.test.ts. Enable the mirror on main and stub the engine so `tree-delta` blocks. Start `commitFiles` on main with a new directory, make `PACKS.put` block, run `editRepo({defaultBranch:"b"})`, run the alarm until it is parked in tree-delta, then release the put and then the engine. Assert `tree_rows` has no rows under the new directory.

**B5. A deleted repository's storage can be re-counted on its owner's plan for good.** Confidence: medium. Severity: billing over-count (lost update). Likelihood: low.
- `uncountStorage` bumps `plans_seq` to n+1 and awaits `setRepoStorage(0, n+1)` (1662-1670). It sets `plans_deleting="1"` only afterwards (1678).
- Trace: during that await, a push (or the alarm's repack, then `reportStorage` at 2130) runs `reportStorage`. It sees no `plans_deleting`, sees changed bytes, sends seq n+2 with bytes B, and the Account accepts the higher seq (plans-ops.ts:438). deleteRepo then wipes the DO, and the Account keeps B for the dead key indefinitely.
- Fix: set `plans_deleting="1"` before the await, and clear it on failure. Owner: platform/plans. Cost: about 3 lines.
- Test: in test/plans.test.ts, block the Account stub's `setRepoStorage` for seq n+1, call `addPack` concurrently, and assert the account's row for the key ends at 0.

## Already known: confirmed
`repack()` throws on an engine non-200 (2878-2879) and is called bare at 2126. Every later step of the turn is then skipped: reclaim and orphan sweep (short-circuit), `collectPacks`, `sweep`, `reportStorage`, `flushCiCharges`, export expiry, all of `retention()` and the record `alarmBy` (2136). The plan is deterministic, so this repeats on every turn while the engine refuses. See §3 for the other bare steps.

## Suspect, low likelihood (no issue filed)
- **`retention()` from `restoreCommit` (2755) can run alongside the alarm's `retention()`.** Two runs of a `retain` pass interleave. In `involveBackfill` (2636-2653), both read the same page and `sendBatch` it twice, which sends duplicate involvement messages. Wasted work only; restores are rare.
- **An outbox round in flight across `restoreCommit`.** `once()` marks `sent=1 WHERE sent=0 AND seq<=sentThrough` (emit.ts:892) against the restored `repo_events`. That can mark restored unsent rows as sent. It needs a restore during a sendBatch.
- **`deleteRepo` during an alarm await.** The resumed alarm steps write into the fresh schema: repack's `pack_garbage` (2908) and reclaim's `reclaim_forget`/`reclaim_retry` meta. Collection and the sweeps prefix tidy the packs. The meta is junk a recreated repository inherits; cosmetic.
- **Owner-facts cache (946-980).** By design, an org membership revocation is honoured after at most 60 s (`OWNER_FACTS_MS`, 670); there is no invalidation hook.
  - A `fresh` re-ask joins an in-flight call started before a grant (958), so one refusal can repeat.
  - `access()` combines `policy()` read before the await (919) with `teamGrants` read after it (938): a torn answer, but each half is valid at some instant.

## Safe, grouped by pattern
- **Re-validated in transactionSync after the await:**
  - repack swap: merge keys still live, cut re-read (2882-2906);
  - reclaim rewrite: pick still live and every root walked (3125-3128), with the push side's `reclaim_gone` check (4353-4364);
  - reclaim scan: `reclaim_due` cleared before the await and re-set by `apply()` (4061);
  - orphan page: `named()` re-read after the list (3246-3259);
  - mirrorPass: applyPage finishes at its own target (treemirror.ts:178-180);
  - export: copy-on-write triggers inside one transaction (export.ts:341-431).
- **CAS on refs:** `updateNow` (4365), `commitNow` retry loop (4581-4777), `merge`/`mergePull`, `update` with hooks (judgeWrite, then CAS in push). A hook registration lands only with its ref's CAS.
- **Keyed or idempotent:**
  - CI charges: `ON CONFLICT DO NOTHING`, Account dedups by key (plans-ci.ts:41-47);
  - `releasePacks`/`deletePacks` called twice (alarm `collectPacks` alongside `exportDrop`'s at 2698);
  - ledger `borrowPacks` `INSERT OR IGNORE`;
  - outbox `state_dirty` counter-CAS (emit.ts:903-906) and review `dirty = ?` CAS (1783).
- **Seq-ordered:** `reportStorage` (1722-1732; apart from B5).
- **Single-flight:** `Outbox.running` (emit.ts:750-771), `commits` chain (4541-4542). `runless` is set and cleared inside the transaction (4419-4424).
- **Forks:** snapshot keys are live packs. Collection only takes packs that have sat in `pack_garbage` for `PACK_GRACE_MS` (15 min), which is far longer than the snapshot→`borrowPacks` hop (forks/routes.ts:158-168), and a failed init releases.

## 3. Alarm composition (2060-2137)
- **Exclusive turns:**
  - (1) record (`retain`, then `setAlarm(now)` and return);
  - (2) ci_archive (same, at least 1 s between pages).
  - Both are bounded: the main turn runs whenever neither is due, so they alternate. During an issue-index rebuild (`ISSUES_PAGE_DELAY_MS`=50) the main turn reruns about every 50 ms and keeps the object hot, bounded by the rebuild.
- **Main turn, with isolation:**

| Step | Isolation |
|---|---|
| ciAlarm | caught |
| queueAlarm | caught |
| overlap/watches | `retain` |
| `flush()` | bare, mostly caught inside |
| record_feed | `retain` |
| tree_mirror | `retain` |
| **repack** | **bare** |
| reclaim | catches its engine calls; its SQL prelude is not caught |
| **orphanPage** | **bare** (R2 list) |
| **collectPacks** | **bare** (ledger RPC / R2 delete) |
| **sweep** | **bare** (ledger RPC / R2 list and delete) |
| reportStorage | caught |
| flushCiCharges | caught |
| expireExportState | local SQL |
| `retention()` | each pass in `retain`; `warnIfLarge` bare (storage) |
| alarmBy(record) | — |

- **Starvation:**
  - Any bare throw from repack, orphanPage, collectPacks or sweep starves everything after it. A failing network ledger DO starves `retention()` in *every* member repository, not only its own packs. After 6 retries the alarm drops, and only another `alarmBy` re-arms it. Unbounded while the dependency fails.
  - Fix: wrap each in `retain`, or try/catch plus a retry time (pack owner; cost S).
  - Separately, `reclaim` and `orphanPage` run only when repack has no plan (2126). A repository that is pushed to constantly defers them, bounded by push quiet time.
- **Raw `setAlarm` calls:**
  - Correctly guarded: 2069/2085/2842/763 set `now`; 2832, 2917, 3328, 2057 and 5827 are getAlarm-guarded.
  - emit.ts:887 `setAlarm(now+2000)` can postpone an alarm due sooner by at most 2 s; cosmetic.
  - deleteRepo 1506/1551 is correct (after wipe).

## 4. Structure
- repo.ts is one class of about 7,600 lines with about 150 methods. It also plays the network ledger role (`borrowPacks`/`releasePacks`/`packHolders`, 7160-7214), selected only by DO name.
- The pack lifecycle (repack, reclaim, orphans, collect, sweep, fork ledger) lives inline (2761-3330). Only the planners are factored out (packstore.ts).
- There are three copies of "arm by": `alarmBy` (2671), retention.ts:12, and hand-written getAlarm/setAlarm guards (2055, 2830, 2840, 2915, 3327, 5827).
- Concrete costs of this:
  - B1's safety comment was written against `updateNow`, but the field lives across `push()`'s awaits 200 lines later.
  - B4's `within` callback is defined in `commitNow` and runs inside `updateNow`'s transaction, away from treemirror.ts's invariant.
  - B3's `merged` parameter is the 8th positional argument of `insertPack`, and the repack call site silently omits it.
- Recommendations:
  - Move the pack lifecycle and ledger to `repo/packs.ts`, with one `PackStore` owning `insertPack` (named options object), the swap transactions, and the alarm steps, each returning a due time so that `retain` wraps it.
  - Make `pushing` a parameter.
  - Owner: platform. Cost: M (mechanical; tests exist in repack.test.ts and the api fetch suite).
- **Keep as is:** the transactionSync re-validation pattern in repack/reclaim/orphans, the export trigger snapshot, the Outbox single-flight, and seq-ordered storage reports.
