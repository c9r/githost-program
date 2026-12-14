---
state: done
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-repo.md
---

# A file has no branch picker; its ref is a chip under the name

On a file (blob), the ref shows only as a chip under the file name ("main · 9 lines · TypeScript"),
with no way to switch branch, and the path is muted text above the name. GitHub sets a file under
the same picker-and-path row as its folder. Use RefBar on blob and blame, and keep the file's own
toolbar (Code, Blame, History, Raw, Watch) on the file's box.

## Notes

- 2026-12-13, design-system: seen on the blob page at 2000, 1440 and 390. Next batch.
- 2026-12-13, design-system: main-review sees the same on main, walking from orbit's folder into
  PLAN.md: the picker disappears, the path turns to muted mono (its links stop looking like links),
  and Watch jumps into the view buttons. The frame changes under you on the most common move. Next
  batch after tabs-and-filters: RefBar on blob and blame, and the file's tools on its box head.

## Landed (design-system, 2026-12-13)

githost main 1cae066a3. A file and its blame sit under RefBar like their folder, with the file's
name as the page's h1, and everything about the file is in one box: the latest commit with
History, a toolbar (views, size, Raw), then the file. The same landing made Document fill its box
(the owner's proportions fault) and added the gate's widthRule. Frames are in
projects/design/review/sweep-repo/proportions/.
