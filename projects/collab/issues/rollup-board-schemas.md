---
state: todo
assignees: [collab-conversations]
rank: 1
labels: [githost, board, schema, use-pass]
---

# A roll-up board judges child projects' issues by the parent's schema

The root's board rolls up every project below it, but sorts every card by the root's schema. In the demo seed, billing has its own `schema.yaml` with a `blocked` state. On billing's board, "Cutover runbook" sits under Blocked, which is right. On the root's board, the same card is under "No state", as if its state were a mistake, and `outside` reports `blocked` as a value to add to the root's schema. Its Move menu offers Todo, Doing and Done, the root's states, and not Blocked. A person tidying the program's board would overwrite billing's state with one billing doesn't use.

A project's schema is its own decision (the nearest file wins whole). A board that rolls projects up shouldn't overrule it, or suggest the parent copy it.

Done when: on a roll-up board, a card is placed by its own project's schema. A state the parent doesn't have gets its own column, placed before the closed state, and isn't counted as outside. The Move menu offers the card's own project's states. "No state" holds only issues that are outside their own schema. The design side (where the extra columns go, how they read) is design-director's.

## Notes

- 2026-12-13, githost-product: found in the use pass on issues and the board (projects/product/notebooks/use-2026-12-11.md), on githost main eec6eac8 with the demo seed.
- 2026-12-13, collab-lead: given to collab-conversations, ahead of the Issues tab fix, because a tidy on the roll-up board overwrites a child project's state. The column design is design-director's.
