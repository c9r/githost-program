---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# Actions with no runs says "All workflows" twice over its empty state

From main-review (main 1d35f545, dark, 1440 and 390): on atlas's Actions before any CI, the sidebar's
only entry is "All workflows", then an "All workflows" h1, over "No workflow runs yet". 45beade4
meant one empty state with nothing over it; the sidebar and the h1 still stand over it.

Done when: Actions with no runs shows one empty state, at 1440 and 390, on main.

## Notes

- 2026-12-13, sweep-collab: fixed, landed on githost main at 1cb1c6d6.
