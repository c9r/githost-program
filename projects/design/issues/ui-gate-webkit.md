---
state: todo
assignees: [design-director]
labels: [ui, inventory, gate]
---

# The UI gate doesn't shoot WebKit, and the owner reads githost in Safari

design's PLAN: "the owner reads githost in Safari… Until the gate shoots WebKit, the probe flags the pattern statically." system/STATUS lists the ui-webkit shard as next, and tests/ui on main has none. A Safari-only defect has already been found, so the owner's own browser has the least coverage.

Done when: the gate runs its page set in WebKit ($PROGRAM_WEBKIT locally), and a WebKit-only regression fails it.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, design-director: next for design after the front page. A worker (ui-webkit) is briefed and waits only for a free session slot; the program is at 24 live.
