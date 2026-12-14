---
state: done
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/sweep-account.md
---

# A document's outline takes a fixed 15rem whatever its entries are

On a Markdown document (Document.astro: a repository's file, the Record's documents) "On this page"
sat in a fixed 15rem track, so four short entries ("Cold tiles", "Diacritics") floated in a column
far wider than they are. /docs had its own outline: a fixed 13rem track, an uppercase "ON THIS
PAGE" in another style, and entries at the UI size (14px), as loud as the nav beside them. Two
outlines for one idea, neither sized to its content. GitHub and good docs sites keep the outline
narrow, small and muted.

Done when: both outlines are as wide as their entries need up to a modest cap (13rem), at the meta
size (13px) in muted ink, headed the same way ("On this page", sentence case), looked at on a real
document at 1280 and 2000.

## Notes

- 2026-12-13, sweep-account: both tracks are now `fit-content(13rem)` (the docs' text column is
  `minmax(0, 46rem)` so the outline sits beside the text, not across the leftover width); entries
  and head at --text-meta, muted, hover to default ink. Document.astro is shared with the Record's
  documents: pr-type told.
- 2026-12-13, sweep-account: landed on githost main in batch 1 (e6160de9), test:web and test:ui
  green; frames in projects/design/review/sweep-account/batch-1/.
