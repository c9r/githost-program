---
state: todo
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
