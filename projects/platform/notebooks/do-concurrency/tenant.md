<!-- plat-actors, 2026-12-14: one of five per-class audits by subagents I briefed; the notebook (../do-concurrency.md) says which findings I checked and which stay suspects. Line refs at githost a334c7ffe. -->

# Tenant DO concurrency audit (apps/gateway/src/tenant.ts @ a334c7ffe)

Scope: `tenant.ts` (3,397 lines; one class, `events/tenant-reads.ts` 288 lines of helpers). The only instance field is `sql` (l.420): no caches, flags or memoized promises, so no torn in-memory state. Non-storage awaits happen only in `alarm()` (resync l.901/919/934, quietCheck l.3092, fillFacts l.649, forgetPrivate l.618, deliver l.1386, sendReach l.560). Every RPC (`ingest`, `receive`, `hide`, `noteLost`, `readersOf`, `searchRepos`) is one `transactionSync` plus storage-only awaits (alarmBy/retainBy), so they never interleave with each other mid-write. They can run *inside* the alarm's awaits.

## Bugs

### B1. Resync cursor write is blind: a restart queued during the page fetch is lost (lost update; confidence medium, likelihood low)
`resync()` reads the job `j` (kind, arg, after) at l.876 and awaits the source at l.901/919/934. During that await, `ingest` → `applyEvent` → `applied()` → `advance()` can find an aged gap for the same source and call `job("sync", rid)` (l.985). For the org, `orgApplied` does the same with `INSERT ... 'members' ... DO UPDATE SET after = ''` (l.3006). That resets the cursor to `''`, which is a restart. After the await, `applyRepoPage` writes `UPDATE jobs SET after = ? WHERE kind='sync' AND arg=?` (l.1098), or on the last page `DELETE FROM jobs WHERE kind='sync' AND arg=?` (l.1091). `applyMemberPage` does the same at l.997 and l.992. Neither write checks `after = j.after`, so the restart is overwritten or deleted. `drop()` (l.882) is also blind.

Trace: the sync of repo R (more than 500 collaborators) applies page 1 at seq S0, then the Repo DO fails for more than a minute (the alarm retries every 5 s, l.499). During that time event L (removing bob, who sorts before page 1's last key) is emitted and lost, and L+1 arrives. Later, when the source recovers, the alarm fetches page 2. While it waits, an ingest of R finds L's gap GAP_MS old and resets the job. Page 2 then overwrites the cursor (or deletes the job). bob's row is never revisited: page 1 at S0 < L said bob is a collaborator. `applied_seq` has already moved past L (l.2984), so neither the quiet-loss check (it compares seqs only) nor anything else ever finds it. **Result: a revoked collaborator or org member keeps access (and the `view` rows in their home) until some later loss resyncs that source.**

Why the likelihood is low: the reset has to land inside one RPC round trip, and it only matters if an earlier page's seq is older than the new loss, which needs a resync stalled for more than GAP_MS. `ageGaps` at alarm start (l.487) catches the same reset synchronously in the common case.

Fix (XS): compare-and-set on the snapshot. Add `AND after = ?` with `j.after` to l.997, 1091, 1098, 884 (and l.1154 for consistency). When the CAS misses, the page's rows are still correct, because they are seq-guarded.

Test: in `test/tenant-team-resync.test.ts`, next to "a repository whose event was lost for good is resynced…" (l.179). Use `runInDurableObject(t, async (inst) => …)` and patch `inst.env.REPO` so that `get().accessPage` first `await`s `inst.ingest(...)` with an event whose seq jumps an aged `seq_early` row, then returns a non-final page with cursor `c`. Call `inst.alarm()`. Expect `jobs.after = ''`. Today it is `{"k":"c","a":...}`.

### B2. quietCheck marks against a stale `applied_seq` (wasted work; confidence high, likelihood moderate for active repos)
l.3085 reads `applied_seq` for up to 3 repos, awaits `accessPage` (l.3092), then marks any repo where `got > r.applied` (l.3132) using the value read *before* the await. If ingest applies that repo's events up to `got` during the await, the mark lands at seq ≤ `applied_seq`. If no later event clears it (l.2966 deletes ≤ p only when the prefix moves), `ageGaps` → `advance(p, null)` sees an old `early[0]` and returns `lost = true` (l.2955-2959). **The result is a spurious full `sync` resync plus a `repo` recheck.** No data is wrong. The org branch re-reads `org_applied` after the await (l.3114) and is correct.

Fix (XS): re-read `applied_seq` per repo after the await, or mark with `INSERT ... SELECT ... WHERE applied_seq < ?`.

Test: same file, next to "a quiet repository whose last event was lost… periodic check" (l.483). Patch `accessPage` to `ingest` seq N before returning seq N. Run the alarm, advance past GAP_MS, run it again. Expect no `sync` job.

### B3. A resync page resurrects access rows on a repo deleted during the fetch (cosmetic/garbage; confidence high, likelihood very low)
`applyDeleted` *deletes* `access` and `team_grants` rows (l.2915-2916), which removes their seq guard. If `repository deleted` is ingested during `accessPage`'s await, and the page was computed before the deletion, `applyRepoPage` re-inserts every collaborator and grant at seq S (l.1048, 1073). It also flips `visibility` on the deleted row (vis_seq isn't bumped by l.2919). `deleted = 1` filters ranks and reach (l.813, 315), but those logins appear in `principals` (l.2039 `FROM access WHERE role IS NOT NULL`) and stay forever. Fix: `applyRepoPage` returns early when `repos.deleted = 1` (re-check inside the transaction).

### B4. A resync writes no tombstones; an older delayed event can re-grant (lost update; confidence medium, likelihood very low; this is cross-delivery, not an interleaving)
The range null-out only touches rows with `role IS NOT NULL` (l.1043, 1068, 974), and absent keys get no row. Example: bob is added at seq 5 and removed at seq 7, 7 is dead-lettered, and the resync at S ≥ 7 leaves bob's row absent (or null at an older seq). Then 5 arrives late from a retry. `setAccess` (l.2752, `excluded.seq > access.seq`) inserts it, and `applyEvent` applies events below `applied_seq` anyway (the `applied()` result is ignored, l.3216). bob is re-granted. Fix: null-out with `seq < S` and without the role filter, and either ignore access/membership events with `seq ≤` the source's last resync seq (a per-source floor) or insert tombstones.

**The claim "rows a newer event wrote stay" holds.** Pages write with `seq <= S` / `excluded.seq >= row.seq` (l.960, 980, 1040, 1050, 1060, 1075, 1110, 1134), events write with `>`, and `page.seq` is read in the same synchronous call as the rows (`account.ts` l.2880, 2918; `repo.ts` l.1158). The exceptions are B3 (a delete removes the guard) and B4 (older events after the page).

## Alarm (l.484-515), in order
| # | step | isolation | non-storage I/O |
|---|---|---|---|
| 1 | `step()` ×4 rechecks (l.486) | **bare** (`copy` throws on bad arg, l.1275) | none |
| 2 | `ageGaps` (l.487, LIMIT 20) | bare | none |
| 3 | `resync()` one page (l.490) | try/catch → `false` | 1 |
| 4 | `quietCheck` only if no resync job (l.491) | allSettled | ≤3 |
| 5 | `fillFacts` (l.492) | **bare** D1 | 1 |
| 6 | `forgetPrivate` (l.493) | **bare** Registry | 1 |
| 7 | `deliver` (l.494) | allSettled | ≤8 |
| 8 | `sendReach` (l.495) | try/catch | 1 |
| 9 | hides prune; raw `setAlarm(now + (failed ? 5000 : 0))` if busy (l.499) | — | — |
| 10 | gapAlarm, checkAlarm, `retain` feed/reviews, warnIfLarge | retain catches | — |

Starvation:
- **Resync is head-of-line and unbounded.** It always takes the oldest job (`ORDER BY id LIMIT 1`, l.878), the cursor stays put on failure, and there is no per-job backoff or rotation. A source that keeps throwing (a Repo or Account DO failing its constructor, or overloaded) blocks every other repo's and the org's resync. Because `resyncing` stays true, it also skips the quiet-loss sweep (l.491) for as long as it fails. Severity: losses aren't repaired tenant-wide. Fix (S): on failure, bump the job's id (re-queue it to the back) or keep a per-job `next_at` with backoff.
- **Outbox: one failing home costs a slot. A failing home at the front of the queue starves everyone.** Homes are picked as `DISTINCT home FROM (oldest 2000 rows)` (l.1353). A home holding the oldest ≥ 2000 items (a `copy` job of a busy repo easily queues thousands) that keeps failing is the only home selected, and every other home gets nothing for as long as it fails. The same happens with ≥ 8 failing homes. Fix (S): pick homes round-robin from `outbox_home` (`SELECT DISTINCT home FROM outbox ORDER BY home` with a rotating cursor), or skip homes that failed recently.
- **Any failure (resync, one home, Registry) moves all of steps 1, 3, 7 and 8 from immediate to a 5 s cadence, with no backoff and no end** (l.496-499). A permanently broken home keeps the object hot, waking every 5 s indefinitely.
- Bare steps 1, 5 and 6: a throw aborts deliver, reach and retention for that run. After the runtime's 6 retries (~2 min) the alarm is dropped, and only the next write RPC re-arms it (`busy()` → alarmBy). The constructor re-arms only after migrations (l.427). Steps 5 and 6 are legacy backfills, so the practical risk is a D1/Registry outage on an old tenant. Wrap them like `sendReach`.
- The raw `setAlarm` at l.499 can push a sooner alarm set by a concurrent `ingest`/`noteLost` (alarmBy now) up to 5 s later. That is a bounded, cosmetic delay; l.500-502 then only lower it. No `deleteAlarm`.

## Safe, by pattern
- **Seq/version-guarded upserts** make ingest order-free and idempotent: `setAccess`/`setMember`/`setTeam*`/`setTeamGrant` (l.2605-2760), visibility/name (l.3219-3259), `state_v` (l.3341), review `v` (l.2776), feed `UNIQUE(rid, repo_seq)`.
- **The outbox drains safely.** `deliver` is called only from `alarm()` (one at a time). `outbox.n` is AUTOINCREMENT (`0002-views.sql` l.17), so items appended during the await have `n > last`, and `DELETE … n <= p.last` (l.1397) removes only what was taken (a strict prefix per home). A double send after a lost ack is idempotent at the home: `view`/`unview` are compared on `at` (l.1429, 1441), feed uses `INSERT OR IGNORE`, reviews compare `v`. Per home, items go in `n` order, one call per alarm. No double drain or mark-after-append is possible.
- **The recheck cursor has one runner.** `step()` is synchronous inside `transactionSync` (l.1171). A concurrent `job()` reset can only land between steps and is honored.
- **No other read-await-write.** `fillFacts` applies `description IS NULL`-guarded writes (l.661), and its cursor is touched only by the alarm. `forgetPrivate`/`sendReach` cursors are alarm-only. `reach_due` is deleted by `(login, n)`, so a login marked during `setReach` stays (l.572). The resync `name` lookup is re-validated by `page.id !== rid` (l.910).

## Structure
One 3,400-line class holds seven concerns: ingest and gap tracking (`advance`/`applied`/`orgApplied`/`ageGaps`/`noteLost`/`quietCheck`/`readersOf` marks, spread across l.2931-3207 and l.2258), rechecks (l.756-1342), resync (l.866-1160), the outbox (l.1349-1525), reach, legacy backfills, and about 1,000 lines of reads. Concrete costs:
- The resync cursor has three encodings (`{k,a}` JSON, a bare login, `[tid,login]` JSON) and is written in three `apply*Page` helpers far from the snapshot they depend on (l.876). That separation is what hides B1.
- The safety of `deliver`/`resync` rests on the unstated fact that only `alarm()` calls them. Nothing names or enforces it.
- One `failed` boolean (l.496) couples the cadence of unrelated concerns.
- The gap machinery has four writers to `seq_early`: ingest, readersOf, quietCheck and noteLost, each with different mark semantics. B2 lives in that interaction.

Suggested changes (owner: platform/gateway; each XS-S): CAS the job cursors (B1); re-read `applied_seq` in quietCheck (B2); a deleted-repo check in `applyRepoPage` (B3); per-job resync backoff or rotation; round-robin homes in `deliver`; wrap steps 1, 5 and 6. Longer term (M), split resync, outbox and gap tracking into `tenant-resync.ts`, `tenant-outbox.ts` and `tenant-gaps.ts`, with the "alarm-only" callers stated. Don't change: the seq-guarded write discipline and the transactionSync-per-RPC shape, which are what keep every RPC safe.
