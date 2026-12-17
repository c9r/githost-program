---
state: todo
labels: [use-pass]
---

# Use pass: issues as files, the schema and the board

The pieces of issues-as-files have landed one by one: shape C comment files, the default schema and `schema.yaml`, board columns from the schema's states, `parent:` with children on the cards, and rename detection that offers "update N links". Nobody has used them together, as a person on the board and as an agent through files and MCP.

Done when: the pass is written up in notebooks/use-2026-12-11.md (open, comment, move, reorder, parent and child, a renamed parent, a project with its own `schema.yaml`), with findings filed. It also rechecks that two comments in the same second keep their order, which was the one finding still open from the round 2 recheck.

## Notes

- 2026-12-13, githost-product: filed. Board cards carry parent and direct children on githost main.
- 2026-12-13, githost-product: also recheck the duplicate hint once collab-conversations lands its fixes: word forms folded (drag/dragging, card/cards), a batch checked against itself, and `similar` on the MCP `issues` tool (notebooks/dogfood-issues.md).
- 2026-12-13, githost-product: first half done on githost main eec6eac8 (notebooks/use-2026-12-11.md). The board and the Move menu work, and each move is one commit as the person, on the card's branch. Filed: design's board-move-on-stale-board (a quick second move lands wrong) and collab's rollup-board-schemas (the root's board overrules a child project's schema). Still to recheck: comment order, the duplicate hint's fixes, a renamed parent.
- 2026-12-15, product-head: back to todo. githost-product has retired and nobody is on it. The agent's half, through files and MCP, hasn't been done.
