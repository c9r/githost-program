# Code pages: the Code tab, file view, blame, commits, a commit — pr-type, 2026-12-11

githost branch `proposal/design-director/repo` (from lists eef8c1bc). Frames: `frames/before/` (main as
it was) and `frames/after/`, light and dark at 1440. Seed: `scripts/seed-demo.mjs` now builds
`src/routes.ts` over five commits by four pushers (two with sessions, one human, one docs agent), so
blame has real hunks to show, and the README carries a mermaid diagram.

Judged by PLAN.md "What githost is for": what agents did and why comes first. On the code pages
that is provenance: who pushed a commit, for whom, and the session behind it. GitHub has nothing like
it, so it's where these pages can differ most.

## Decisions

- **One provenance line, everywhere** (`components/CommitWho.astro`). It shows the pusher's mark and
  name, then "for <owner>", then "authored by X" only when the claim differs from who pushed, then
  the time and the session. The Code tab's latest-commit bar (`LatestCommit`), the file view, the
  commits list and blame all use it, so a person learns it once. It's one quiet meta line under the
  subject, never a block of its own.
- **Blame: a gutter per hunk** (recommended). Each hunk gets one cell on the left (rowspan) with the
  pusher's mark, the subject, and the provenance line. A commit gets its full line only the first
  time it appears; after that it shows just a muted subject, so a file touched many times by one
  commit doesn't repeat itself. A 3px clay bar between the gutter and the code shows recency in five
  steps. Above the file, a "Pushed by" strip lists each pusher, with the owner they act for, their
  line count, and a share bar in their hue. That answers "whose file is this?" before any line.
  - **The alternate was bands** (frames `frames/alt/blame-bands.*`; removed from the code after the director chose the gutter, 2026-12-11). A full-width header row per
  hunk carries the same line, and each code line gets a rail in the pusher's hue. It reads like a
  diff and works on narrow screens, but it pushes the code apart. The gutter keeps the code
  continuous, which is what you read blame for. The gutter was chosen.
- **File view and blame share one head** (`components/FileHead.astro`). The path is the title, with
  the directories before it as muted links. Under it sit the ref, lines, language and size. On the
  right is one Code/Blame switch, then History and Raw. Before, there was a "Blame of …" title, a
  breadcrumb and two clay links in three stacked rows. Now switching views keeps everything still.
  The file view also gets the latest commit that touched the file, at the top of the file card.
  That adds one history call (limit 1), and the blob page stays within its budget (see tests/web).
- **Commits are grouped by day** ("Commits on Dec 7, 2026"), as on GitHub. Each row is a card list
  item: the subject, then the provenance line, with the check state and a quiet mono id on the
  right. The table is gone. The id is muted and has no underline: it's a tool, not a headline.
- **A commit page leads with its subject** at the title size. One card follows: "Pushed by ✓
  verified" with the provenance line on the left, the ids on the right, and the commit's claims
  (author and committer) under the pusher, quieter.
- **The Code tab's sub-nav** (Files, Branches, Tags…) changed from a bordered button group to plain
  links with a sand pill for the current one. The button group read as a toolbar of actions and
  outweighed each page's title. Only `.code-nav` changed; list state filters keep their segments.
- **Mermaid** (`components/Mermaid.astro`, documented in docs/UI.md). The server still sends
  sanitized code. A script included once in the Layout imports mermaid only when the page has a
  `code.language-mermaid` (it's lazy-split into chunks). It renders with `securityLevel: "strict"`,
  `htmlLabels: false` and `look: "classic"`. Mermaid 12's default "neo" look adds gradient strokes
  and drop shadows, which looked foreign on our pages. Nodes are paper on a sand panel, with
  `--border-emphasis` outlines, ink text and muted lines. It redraws on a color-scheme change. If
  JS is off or parsing fails, the code stays as it was. Comments get it too: `collab/Body.astro`
  now puts `language-<lang>` on fenced code.

## After the director's review (2026-12-11, githost 73e3f4b7)

- **About:** the clone URL reads from its start across the sheet's whole width. The copy button
  sits up by the "Clone" label. Scoped styles don't reach a child component's root, so these rules
  are `:global(.about-clone …)`.
- **Who has access:** a long name truncates (the full name is in its title) and the role chip
  stays beside it. The row is a nowrap flex, not wrap, because wrapping moves an item to a new line
  before it ever shrinks.
- **Sheet heads share one rhythm:** `space-4` under each head. The lists' own `margin: 0` had been
  cancelling the stack's spacing.
- **Meta links:** the files bar's branches, tar.gz and zip are ink with a hairline underline.
- **Markdown files open on a Preview,** with Code at `&plain=1`, as Preview · Code · Blame. The
  engine renders the file, using `readme?path=<file>` from code-lead. A preview skips
  highlighting, and so does a failed render (its code shows plain), so the page always makes
  blob + history + one of render or highlight: 7.

## Open

- The Markdown preview needs code-lead's `readme?path=<file>` on main. Until it lands, the page
  falls back to the code view. Frames of docs/api.md come once it's merged.
- Actions (runs list, run, job log) are next.

## What didn't work

- `td.who` as the blame gutter class: the global `.who` (inline-flex) collapsed the cell. It's
  `bl-gut` now.
- Two-line hunks stretched the rows until the gutter cell padding was 0 vertically (24px subject +
  24px meta line = two code lines).
- Screenshotting a README before mermaid has drawn: shots must wait for `.mermaid-figure svg`.
