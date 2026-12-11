# Files changed (pr-type, 2026-12-11)

githost branch `proposal/design-director/lists` at 983dce94 (d1a30175 and one wording fix). Frames: `frames/`
(after) and `frames/before/`, pull 11 (one file, two threads, an annotation) and pull 5 (three new files),
1440, light and dark, viewer rhea. The after-frames were shot just before the wording fix ("2 threads · 1
annotation" now reads "… 1 check annotation").

## What the tab is for

Reading the change and weighing in on it. You need to know where you are in it and what's left, see each
file's name at a glance, and have the review form where the reading ends.

## Decisions

- **A sticky file tree beside the diffs, as GitHub sets it today.** At 64rem and up it's a 17rem card on
  the left, in view while the diffs scroll. Its head carries the summary that used to be a loose muted line
  ("3 files changed", +/−, threads, check annotations). Each file row has:
  - a status letter in a tinted square (A green, M amber, D red, R clay);
  - the file name in ink, with its directory muted under it;
  - its thread count and +/−.

  This replaces the two-column list of underlined mono paths. It shows for a single file too: the layout
  stays the same from pull to pull, and the head still carries the summary. Below 64rem it stacks above the
  diffs, not sticky.
- **File headers.** The directory is muted, the file's own name is in ink and semibold, then the status
  label and GitHub's five-block diffstat at the right. Each header sticks while its diff scrolls past.
  `.file` now uses `overflow: clip` (content.css): `hidden` makes it a scroll container, which stops its
  header from sticking.
- **24px code rows.** Every diff row is one 24px line, so a line number (a 24px comment link) sits on its
  code's baseline. Before, rows with links were taller and their numbers sat low.
- **The review form is in the diff column,** where the reading ends, aligned with the files. It now has id
  `review` (it was `review-files`), so the Next band's "Weigh in" lands on it. The band also gets
  `canWeighIn` here, as on the Conversation tab.
- Unchanged: threads and annotations inline under their lines, the line-comment flow, highlighting, and
  pagination.

## Also in this round (issue page)

- "New issue" is secondary, so Comment is the page's one primary act (director).

## Checks

- tsc and tests/web pass in full (budget unchanged: 7).
- axe is clean on pull 11 and pull 5 files and on issue 6, in light and dark at 1440 and 390.
