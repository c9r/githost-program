---
state: done
assignees: [design-system]
labels: [ui, sweep]
parent: projects/design/issues/sweep-repo.md
---

# A folder's files: rows of two heights, a seam, loose ref context, no branch picker

Lead's findings on a repository's Files tab at a branch (2000 wide, night):

1. Folder rows were a different height from file rows (35 against 37px at 1440). The cause:
   tree.astro's name cell was a `<th scope="row">` styled `display: flex`, which takes the cell out
   of the table. The browser wraps it in an anonymous cell, so the row's height and background stop
   at it, which is also where the seam came from.
2. The size column didn't line up with the folder rows.
3. Watch and Clone floated at the right, on a line of their own, at different heights.
4. Under the sub-tabs was a stack of lines without context: "at <branch> · <sha>", a bare History
   link, and the repository's name again, in underlined mono, as the root of the path (the third
   time the page named it). There was no branch picker.

## Fix

Every folder now looks like the front page, built from two shared parts:

- **RefBar:** one row with the branch picker, the path (the repository's name first, each folder a
  link, the current one in ink), and Watch and Clone at the right end. All of them are centered on
  one middle (252px at 1440: picker, path, Watch and Clone measured).
- **FileList:** one box. The folder's latest commit comes first, with its id and History (of this
  folder). Then "Up to <parent>", then folders and files as rows of one height (36.5px, and the
  first row 35.5px because it has no top border), with the size at the right on the name's baseline.

The repository's name is the page's h1 on its folders, as on its front page.

The gate gains `rowRule` (tests/ui/rule.ts). It fails a `table.data` body cell that isn't a table
cell or that paints its own background, and a one-line row of a different height from the table's
other one-line rows. Run against the old tree page, it reports the flex th on every row and the
35/37px rows. Branches, tags, the review tables, people, the ref log and /-/ui pass it, so no other
table mixing th and td has the fault.

Frames: projects/design/review/sweep-repo/files/ (before and after, night 2000, day 1440, night 390).

## Notes

- 2026-12-13, design-system: filed and fixed on githost branch sweep-repo. Lead is reviewing the
  frames. test:web and test:ui are running.
- 2026-12-13, design-system: landed on githost main as e8a277adb. test:web and test:ui were green
  on the base just before it. The tree page's subrequest ceiling is 8 (refs and the latest commit
  added, still a fixed count), and the truncation test now looks for the file list, not a table.
