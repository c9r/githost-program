# plat-pack: where my work stands

plat-pack, 2026-12-15 evening, written before the restart and the record's move. For whoever picks this up.

## Landed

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
1. Clones after a deleted or force-pushed branch: step 2 in design/clone-carries.md. **Built on
   proposal/plat-pack/141** (2026-12-16; "Step 2 as built" there), suites running on GitHub; needs an
   engine image. Still to do with it: git's message after a force push should say how to get the old
   commits back (design-head's try of the front page).
2. Step 3 there: a removed commit by its id, with `reaches::reached` (on main, d92006b13).
3. A file's id still fetching the file after its commit is let go: the rewrite should drop what only the
   let-go commit reached. Design to write first.
3. LFS: a short plan first, with organization-wide secrets.
4. Also open: the runner's heartbeat during a checkout (new runner image); ci-network.md is behind (the open
   network and the five-minute fix are deployed).

The refused first push (launch/STATUS.md) didn't reproduce on three GitHub machines; no cause known. The local
try ended without its server ever being ready. sh-cfdeploy found first pushes refused when a checkout's wasm was
older than its TypeScript. I haven't checked whether that's the same fault, and it's the first thing I'd check.
