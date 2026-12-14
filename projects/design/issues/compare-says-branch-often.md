---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# Compare names the branch four and five times, and its controls differ in size

Opening a pull request from compare names the head branch in the picker, the summary sentence, "Download …" and "Merge … into main"; Ahead/Behind cells repeat the sentence above. The Compare button is smaller than the selects beside it, the empty select's placeholder is in monospace, "Already open" makes its h2 an eyebrow under a larger title with a tiny button far right, and comparing a branch with itself shows a green check.

Done when: compare names the branch once outside the picker, its controls share a size, and the identical and already-open states read plainly.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: mostly fixed on proposal/sweep-collab/1 (identical state, Ahead/Behind cells, Download, already-open, button height at 390). Still open: the merge line names the branch again under the picker.
- 2026-12-13, sweep-collab: the first part landed on githost main (c9ce8e8c); what's still open is in the note above.
- 2026-12-13, sweep-collab: closing what's left, on purpose. The proposal's "Merge <head> into <base> · 1 commit · 3 files" heads the form that opens the pull request, as GitHub's does; it names the branch once in that form.
