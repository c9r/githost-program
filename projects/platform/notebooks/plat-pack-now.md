# plat-pack: where my work stands

plat-pack, 2026-12-16. For whoever picks this up.

## Now: the record's full clone (r24), 2026-12-16

- **What happened:** githost/program reached 61 packs, with one 87.6 MB pack holding 7,224 duplicates. So no full
  clone could stream, and each one was the engine's live build: about 14 min to the first byte, 17–18.5 min in all.
  githostd's starts gave up long before that.
- **The cause:** a pending rewrite (reclaim's collect, of the 1.29 GB pack) held every repack until its swap.
  The rewrite kept missing its deadline on a saturated engine, so pushes piled up unrepacked.
- **How it cleared:** on its own, about 08:00 UTC. The rewrite swapped, repacks ran, and r24 is now 3 packs.
  A timed full clone streams from the first seconds: 455 s for 1.25 GiB (sh-cfdeploy), 453 s for mine. That
  time is bandwidth.
- **The fix, so it can't recur: 145, on githost main at 9713a304f** (2026-12-16). A repack runs beside a rewrite under way.
  Only the rewrite's pick and the packs older than it count as frozen, which is exactly what its stored output
  depends on (ReclaimOps staleOf). Parity row E-69 now reads "different", with why.
- **The real fix (rev-engine's design, notebooks/design/clone-cover.md, which I reviewed):** a "cover" pack is
  built once as an engine job into R2. A clone the stored packs don't cover streams cover + since, with
  progress while it waits.
  - rev-engine: the engine job and the Repo side (proposal/rev-engine/cover-1).
  - plat-d1: RepoService's relay, plus `bytes` and band 3.
  - Me: §6's system test (a rewritten large history cloned whole, three at once).
  - My review's changes, all taken: drop the cover on ref events only, one cover job per `through`.
- **§6 (proposal/plat-pack/146, tests/system/clone-cover.test.ts)**, first run against cover-2 + relay-1:
  - passes: three clones at once, one cover, progress lines, no engine build, and a force-push drops the cover;
  - fails: a fast-forward builds a second cover, because a repack merged the cover's own packs.
  - Fix, agreed with rev-engine and mine to write after cover-2 lands: a repack freezes the exact packs of a
    ready or building cover (`pack_covers.packs`), as 145 freezes a pending rewrite's.
- **Withdrawn:** the `--filter=blob:none` "dropped commit". It was git's own `maintenance --auto` racing the
  client's lazy fetches (runner-reliable).
- **Open, mine:**
  - sd-budget's "corrupt deflate stream" restore, which passed on retry.
  - Whether repack should wait on read-only walks at all (scan, check, terms).
  - The backup round trip calls as root, who can't read the acceptance org. Fix the suite, not the product:
    call as an acceptance owner, with the restore unchanged (rev-wire, platform-lead agreed).

## Landed

- **141 at 130415fc60** (2026-12-16): step 2 of design/clone-carries.md, kept commits in a hidden pack. Needs an
  engine image. Also the engine's clippy fix at 34aa04f7f4.

- **137 (with 135) on githost main at 97b08feef9c3e2aacfb5799142b81d449f640832**, 2026-12-16: a fork pull's CI reads its own commit with
  the fork's packs borrowed; every engine read opens only the packs its request lists. All 9 suites green on GitHub
  (run 49704227999), the fork run end to end included. Needs a new engine image (sh-cfdeploy told).
- **136 at 22236fde2**: /adopt reads by range; a missing head keeps the fork's packs; a base gives back only what
  nothing needs (forks migration 0003).
- **138 at 9e38ce405**: a failed delete no longer leaves a pack behind for good.
- **139 at 706e46326**: a fork pull's run reads what the base holds itself (a merged pull's re-run; a branch that
  moved during a whole checkout).
- **140 at 1a3b3b41a**: a fork pull's commit links open the commit (`?pull=`); the read borrows only for that pull's
  own commits. A commit read under a loan stays in the read cache for the day (forks.md, F1's limits).

tests/api/ci.ts is no proof for any of this: it serves the old gateway.

## Next, in platform-lead's order

Security holes first (rev-authority's list, 2026-12-16; details stay out of commits and branch names until live):
1. Reads by id (items 28 and 16, steps 3 and 4): **proposal/plat-pack/144, passed by rev-auth**, with a
   release's target by id now going through reachOf. Merged with main (migration packs 0010); landing once
   every suite is green away
   ("Steps 3 and 4 as built" in design/clone-carries.md). Needs an engine image.
2. Still to do from step 2: git's message after a force push should say how to get the old
   commits back (design-head's try of the front page).
3. LFS: a short plan first, with organization-wide secrets.
4. Also open: the runner's heartbeat during a checkout (new runner image); ci-network.md is behind (the open
   network and the five-minute fix are deployed).

The refused first push (launch/STATUS.md) didn't reproduce on three GitHub machines; no cause known. The local
try ended without its server ever being ready. sh-cfdeploy found first pushes refused when a checkout's wasm was
older than its TypeScript. I haven't checked whether that's the same fault, and it's the first thing I'd check.
