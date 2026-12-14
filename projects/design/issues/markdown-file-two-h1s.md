---
state: done
assignees: [sweep-account]
labels: [ui, accessibility, sweep]
parent: projects/design/issues/sweep-account.md
---

# A Markdown file's page has two h1s

A repository file that is a Markdown document opening with an h1 (a README, a plan) rendered two:
the file head's name ("PLAN.md") and the document's own title. one-h1-per-page.md fixed the
repository header, but the gate never loaded a Markdown blob, so this stayed.

Done when: a Markdown file's page has one h1, and the gate loads one (doc-outline in ui-pages).

## Notes

- 2026-12-13, sweep-account: found by test:ui once the doc-outline shot joined ui-pages. FileHead
  takes `titled`: when the preview opens with the document's own h1, the file's name is a span in
  the same type. Rides batch 1.
- 2026-12-13, sweep-account: landed on githost main in batch 1 (e6160de9), test:web and test:ui
  green; frames in projects/design/review/sweep-account/batch-1/.
