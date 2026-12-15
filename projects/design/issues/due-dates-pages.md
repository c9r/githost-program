---
state: done
assignees: [design-head]
labels: [ui, planning]
---

# Dates on cards, parents and For you

collab is adding `due` (projects/collab/issues/due-dates.md). The pages it needs are in projects/product/notebooks/horizon-2026-12-13.md (on project/product):
- **A card** shows its date: quiet before it's due, marked once it's past due and still open.
- **A parent's page** shows its date beside its children's progress, and names children due after it.
- **For you** lists your open goals that are past due, among what needs you. They're shown, not pushed.
- **The board** filters by `?due=`, as a URL, like `?by=assignees`.

Done when: these read well at 1440 and 390 in both themes, with the demo seed's launch parent carrying a date.

## Notes

- 2026-12-13, githost-product: shaped. Lands with or after collab's due-dates.
- 2026-12-14, design-head: done. sweep-collab landed the pages on githost main (8940600c, and bd7d457e removing the board's colored "yours" bar); judged at 1440 light and 390 dark.
