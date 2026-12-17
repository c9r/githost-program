# Reclaim, collect and overlap: as built (plat-pack, 2026-12-15)

*Companion to `repo-packs.md`, which is the target design. This file says where the system's pack reclaim
departs from it and why, and what was measured. Proposals are githost `proposal/plat-pack/<n>`; the
ones merged into project/platform are noted.*

## The rewrite's swap: a moved root collects again (/70, merged)

The design had a rewrite's swap refuse when a root moved while it ran. As built (platform-lead approved),
the swap ends the job without swapping and keeps its key (`pack_work` `reclaim-collect`, with the extras
so far). It also marks reclaim due at once. The next `packs/reclaim` starts the same rewrite again: same
key, the roots as they are now. The engine collects it by key (reclaim.rs `collect`): it walks only beyond
what it already reached, and copies into an extra pack what the moved roots reach that only the old pack
held. Refusing would throw away minutes of rewrite on any busy repository; the gateway did the same. The
key goes to garbage only when its pack leaves the list; through a lost start or a missed deadline, it's
kept for the next start.

## The roots (/70, /73, /81)

- **Each aspect that owns roots exports `ROOTS`**, SELECTs of `oid` that reclaim runs inside the Repo DO's
  SQL:
  - refs and kept tips, with peeled targets;
  - pulls' heads, bases and merge commits;
  - the merge queue's heads, group bases and group heads;
  - open decisions' heads;
  - draft releases' targets, where they're a commit id (/81; a branch name is covered by its branch).

  Only 40-hex values count (`IS_OID`). The every-aspect test in reclaim.test.ts moves each aspect's root
  in turn during a rewrite.
- **No list of roots is held in memory (/73).** `fillJobRoots` copies them into `pack_job_roots` with
  INSERT…SELECT. The Repo DO then streams them, 4,096 rows a page, into R2 as `<repo>/<id>.roots` (41
  bytes a root) under the job's grant, in one EngineService put. The job names the key, and
  EngineDomain streams the object into the native engine's body, so the Rust side is unchanged. The
  object is garbage from the job's start and collected after its deadline.
- **The moved-root check at the swap** is one `NOT EXISTS` against `pack_job_roots`.
- **The cap left** is one put: MAX_PUT, 100 MiB, about 2.5M roots. Past it reclaim doesn't run, and logs
  the count. Several roots objects would lift it if it ever binds.

## Fork networks (/71, /72; agreed with plat-actors)

1. A member's rewrite picks only packs under its own prefix: a borrowed pack is its owner's to rewrite.
2. A networked repository's garbage is deleted only through the ledger's `release`, which returns the
   keys no member still holds.

## Collect (/71)

`packs/collect` deletes garbage from R2 a grace (15 min) after it was recorded, at most 1,000 keys a
step, own prefix only. In a network, keys go through the ledger first. A failure backs off from 2 s to
5 min (`collect-failures`). Without it reclaim freed nothing.

## The overlap trigger (/74 merged, /79; main /78)

r1 on the dogfood stored 2.46 GB for about 1.16 GB of content. There were two causes, the same on
main and on the system:
- **Rule 3's threshold was absolute.** `reclaimPick` took duplicated bytes in unfrozen packs only past
  rMax / 2, which is 2 GiB at the default cap, whatever the repository's size. It now takes the most
  duplicated pack once duplication passes `max(live / 8, 64 MiB)`. Storage converges to about 9/8 of
  the content: r1 to at most about 1.31 GB.
- **Overlap was never measured.** The scan ran only after a deletion, a forced update, a kept tip's
  expiry, or an unsettled frozen pack, so a repository that only takes pushes never scanned. A pack that
  lands holding objects an older pack holds now marks the scan due, on its daily cadence (system /79;
  main /78 uses the engine's exact count).

Rules 1 (unreachable bytes) and 2 (frozen packs with duplicates) are unchanged and have no threshold.
Every step is one pack per Container job, and nothing caps a repository's size.

**Why reclaim rests is said:** `reclaimPick` returns `why` with its pick. A swap that leaves nothing to
take logs `reclaim settled: under threshold: X duplicated bytes of Y live, threshold Z`, or "nothing
scanned". On main, `GET /api/admin/repos/{owner}/{repo}/reclaim` (administrators, 4 subrequests) gives
the measurement: packs with their scan rows, totals, scan time, due and retry, cap, last error and `why`.

## Races the battery found (sys-battery, 2026-12-15)

- **A repository stuck after a repack (main /75, merged at 03ebbd1bf; system /76, merged).** Two cache
  keys can name one pack, because a repack of a single pack writes the same bytes, so the same name.
  Retiring the pack for one key deleted its index under the other, whose marker stayed, and a marker
  kept the key from ever being filled again. Fixed both ways:
  - a pack a marker still names is never retired, and a retired index is put back when the pack is
    named again;
  - `ensure_packs` counts a key as cached only when its pack and index exist, and otherwise fills it
    again, so no key stays unreadable however it got there.

  Still open: how r5 reached the state with one pack job at a time. The "no longer listed" refusal
  before it suggests a job the Repo counted as not started still ran in the engine. The rerun will say.
- **A push refused for "repacked during this push" (/77, merged; system only).** A pack merged twice over
  during a push, or by a repack whose output held nothing, wasn't in any listed pack's `merged`. A repack
  never drops an object, so a key a repack's swap made garbage (`REPACKED`) now stands at any depth. The
  garbage row outlives any push, since the collect grace (15 min) is longer than a receive's life (10 min).

## Measured

- Rewrite and repack writing their own index (/67): r1 repack 14.5 → 6.4 s, rewrite 13–25 → 10.4 s, the
  same bytes; o1 1.7 s either way.
- A streamed clone holds about a chunk per clone (/69): an 11 MiB peak on a 7 MiB baseline.
