# plat-pack: where my work stands

plat-pack, 2026-12-15 evening, written before the restart and the record's move. For whoever picks this up.

## To land, in this order (all reviewed by reading: rev-git for all three, rev-authority for 137)

| Proposal | What | Still needed before landing |
| --- | --- | --- |
| proposal/plat-pack/137 @ c6cdd167a (includes 135) | A fork pull's CI reads its own commit with the fork's packs borrowed; the engine reads only the packs a request lists | tests/system/ci.test.ts green, the job token's fetch included. **New engine image: tell sh-cfdeploy** |
| proposal/plat-pack/136 @ 01aaaf6e3 (includes 137) | /adopt reads by range; a missing head keeps the fork's packs; a base gives back only what nothing needs (`fork_held`, forks migration 3) | Suites on 138, which includes it |
| proposal/plat-pack/138 @ c32dcd669 | A failed delete no longer leaves a pack behind for good | The same suites |

GitHub runs started, all on c9r/githost: 49696471216 (every suite at 479052ee0, 137 before its last test-only
commit; its ci.test is expected to fail on the token step), 49696500727 and 49696501151 (the fork test, one
with the fix and one without, which should fail), and one for 138's suites. `gh run view <id>` shows them.

Shown so far at 8a34929c4: the real runner read the fork's workflow and checked its commit out at depth 1 and
whole. The token's fetch failed because the test's jobs had no network; the test now sets
GITHOST_RUNNER_NETWORK.

tests/api/ci.ts is no proof for any of this: it serves the old gateway.

## Small follow-ups from review of 137 (rev-git)

- A checkout whose loan is refused could try the base's own packs before giving the loan's reason: a re-run of
  a merged pull fails today when its author can't read the fork any longer, though the base has the commit.
- A whole-history checkout fails if a branch moves between the ref listing and the fetch. A retry fixes it. It
  wants a clearer error, or a line in docs/using/ci.md.
- The commit page for a fork's pull is a 404: the link should carry the pull.

## Next, in platform-lead's order

1. Clones after a deleted or force-pushed branch: step 2 in design/clone-carries.md.
2. Step 3 there, with `reaches::reached` (proposal/port-backup-auth/reaches, in review).
3. LFS: a short plan first, with organization-wide secrets.
4. Also open: the runner's heartbeat during a checkout (new runner image); ci-network.md is behind (the open
   network and the five-minute fix are deployed).

The refused first push (launch/STATUS.md) didn't reproduce on three GitHub machines; no cause known. The local
try ended without its server ever being ready. sh-cfdeploy found first pushes refused when a checkout's wasm was
older than its TypeScript. I haven't checked whether that's the same fault, and it's the first thing I'd check.
