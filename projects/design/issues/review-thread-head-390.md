---
state: done
assignees: [design-system]
labels: [ui, a11y]
---

# A review thread's agent name is partly hidden at 390

At phone width, a review thread head's agent name reads as partly obscured. axe ran only at 1440, so it didn't flag it.

Done when: the head wraps cleanly at 390 in both engines, and axe at 390 runs in the gate.

- 2026-12-13, design-director: landed on githost main at 7b07b3e4 (design-system). The ui suite checks status, overflow, baselines and insets on every page in both themes at 1440 and 390, with no images; axe runs at 390 too.
