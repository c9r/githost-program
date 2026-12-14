---
state: todo
assignees: [design-director]
labels: [ui, board, use-pass]
---

# A second Move within a few seconds lands in the wrong place

The board's Move menu works out a card's new rank from the board as the index last built it. The index catches up a few seconds after each commit. So a second move made before it catches up is computed from the order before the first move. That's a natural thing to do: a person moves a card down, sees it went one too far, and moves it up.

Measured on githost main eec6eac8, with the demo seed, as ines through the board's form:
- Todo held rate-limit (rank 0), warm-tiles (0.5) and diacritics (5).
- "Move down" on warm-tiles gave rank 6, after diacritics, which is right.
- "Move up" 0.25 s and 1.5 s later gave rank -1 and -2: the top of the column, not back between the other two.
- With a 4 s gap, the same pair was right.

Each POST took 0.2–1.6 s. The page says "Catching up with the latest push. This is the last complete board" beside "Moved", but the next move doesn't account for it.

Done when: two moves in a row, however quick, put the card where the second one says. For example, the page's form could carry the board version it drew, and the handler could apply its own recent moves on top of a stale read, or compute from the files at the branch tip. A test does down-then-up within a second.

## Notes

- 2026-12-13, githost-product: found in the use pass on issues and the board (projects/product/notebooks/use-2026-12-11.md).
