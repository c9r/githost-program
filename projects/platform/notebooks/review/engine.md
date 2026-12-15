# Review: engine, pack storage and reclaim (rev-engine, 2026-12-15)

An adversarial review, before the switch, of githost `project/platform` at 5e343e3c0. It covers:
- `crates/engine` (receive, upload-pack, repack, scan, rewrite, cache, locks, markers, sweep);
- `apps/engine` (EngineDomain, egress, grants, EngineService);
- repo's pack storage, reclaim, collect and the fork ledger.

I judged the code, not the authors' notebooks. Findings are ranked by harm and go to their owner:
plat-pack for the system, plat-mainfix for the engine on main.

## Read

- apps/engine/src: egress-auth.ts, egress.ts, packstore.ts, grants.ts, service.ts, index.ts,
  engine-domain.ts (whole).
- crates/engine/src/main.rs: handle and routing, staging and its sweep, markers, Upload,
  InUse/retire/unmark/listed_index, ensure_packs, receive, import, repack, store_counts,
  drop_merged. reclaim.rs (whole).
- apps/repo/src/packs: reclaim-ops.ts, jobs-ops.ts, packs-sql.ts (jobs, garbage, live, collect,
  forget), plan.ts (reclaimPick).

## Findings

### E1: a rewrite and a repack can together drop a reachable object (severe; plat-pack)

The rewrite's output (reclaim.rs:387, `live()`) leaves out pack i's entries that an older listed
pack j holds. A repack that merges j while i is still listed builds its output R without the
objects the old i holds (main.rs:2540-2547). Neither swap checks the other:
- `swapRewrite` (reclaim-ops.ts:309) checks only that `pick` is still listed;
- the engine's `collect` (reclaim.rs:418) reuses the old output and walks only the moved roots.

So an object Y in both j and i ends up in neither R nor the new i.

Two ways in:
- **(a)** A rewrite is deferred to reclaim-collect: a root moved, or its start failed, or it
  missed its deadline. A repack that runs before the collect, after a push, merges j. Then the
  collect swaps.
- **(b)** `selectJobRunning` (packs-sql.ts:518) counts only `running`. Between a job's report and
  its swap (`reported`), another job starts against the pre-swap list.

Rule 2 of reclaimPick (a frozen pack with duplicates) picks exactly this shape.

Effect: an object some ref reaches is gone from storage. Clones and fetches that need it fail, and
scans fail with "missing object below root".

Sent to plat-pack, with platform-lead copied. Outcome: pending.

## Looked at and found sound

- **Egress tokens** (egress-auth.ts, egress.ts):
  - A token is fixed-size and HMAC-signed, and it expires.
  - Grants are bound to the call's id.
  - Writes go only under the token's own prefix, and lasting writes (packs/, search/) need `p`.
  - The start's props pin the repository, so a Container can't use another repository's token
    through its own egress.
- **Pack grants** (grants.ts, engine-domain.ts `verified`):
  - The scope's digest is bound to the seal, and a call grant expires within 10 minutes.
  - A grant serves only the Domain named after its repository.
  - A code call can't override `write`, `repo` or `packs`, because they're spread after the
    caller's params.
- **EngineService**: concat takes only granted keys under granted read prefixes; delete and list
  stay under the grant's own write prefix; put uses If-None-Match.
- **Receive's connectivity check**:
  - It checks the pushed pack's references against the pack and the listed indexes only, never
    every index on disk, and the tips the same way.
  - A pack whose objects are all duplicates is dropped from R2.
  - A failed index or check deletes the uploaded object.
- **Retire and unmark** under requests in flight: hidden index, deferred delete, `unmarked` kept
  for `listed_index`, and a retired index put back when a marker names the pack again.
