# plat-pack: where my work stands

plat-pack, 2026-12-16. For whoever picks this up.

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
1. Reads by id (items 28 and 16, steps 3 and 4): **built on proposal/plat-pack/144**, landing next
   ("Steps 3 and 4 as built" in design/clone-carries.md). Needs an engine image.
2. Still to do from step 2: git's message after a force push should say how to get the old
   commits back (design-head's try of the front page).
3. LFS: a short plan first, with organization-wide secrets.
4. Also open: the runner's heartbeat during a checkout (new runner image); ci-network.md is behind (the open
   network and the five-minute fix are deployed).

The refused first push (launch/STATUS.md) didn't reproduce on three GitHub machines; no cause known. The local
try ended without its server ever being ready. sh-cfdeploy found first pushes refused when a checkout's wasm was
older than its TypeScript. I haven't checked whether that's the same fault, and it's the first thing I'd check.
