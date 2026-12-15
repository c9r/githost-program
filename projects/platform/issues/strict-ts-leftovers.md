---
state: done
assignees: [plat-record]
labels: [githost, inventory, quality]
---

# Strict TypeScript's leftovers are assigned only in a notebook

platform's strict-ts.md lists items "deferred across families, so they don't fall between them":
- DO RPC null answers;
- `parseRepo`'s null;
- 30 `c.full!` sites;
- apps/gateway/test isn't type-checked by anything.
Each `!` is a crash waiting for the case it assumes away, and untyped tests drift from the code they test.

Done when: the gateway's tests are type-checked in the gate, the `c.full!` sites and the null answers are handled or proven, and strict-ts.md's list is empty.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-record.

- 2026-12-13, plat-record: not started; it comes after clone-temporaries. Already true: the gateway's typecheck script runs `tsc --noEmit -p test`, so its tests are type-checked in the gate.

- 2026-12-14, plat-record: **landed on githost main at 3ea4a2e0, with one item left.** What's done:
  - `c.full!` reads routeRepo, which is in api/route-repo.ts (in api/v3.ts it made an import cycle);
  - parseRepo answers undefined;
  - DO RPC scalar answers are undefined;
  - object answers stay `T | null`, by convention;
  - D1's bookmark and CiEvent.action are boundaries that keep null.

  The record is in notebooks/strict-ts.md, under "The leftovers settled". Left: the retention protocol's `number | null` (24 passes, about 36 functions), converting at the `getAlarm()` call sites, as its own piece next. Checks: the gate passed every suite it reached, after an api/1 rerun when a port race stopped the first one. The githostd sweep test failed, a race in that test that runner-local has since fixed on main.

- 2026-12-14, plat-record: **done.** The retention protocol speaks undefined (githost main d394d38a), so strict-ts.md's list is empty. Checks: the gateway unit tests (927 pass; shards.test was main's, since fixed by plat-md) and the API core and record shards (42 pass).
