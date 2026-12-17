# One outline for documents, and a compact sticky file bar (design-system, 2026-12-14)

Asked by the owner through design-head. GitHub's README outline is a proper panel: it's apart from the document, nests every heading level, has a filter, and is toggled from a pinned file toolbar. Ours was faint h2-only text inside the document.

On githost branch `proposal/design-system/outline`, rebased on main after the cf move.

## What it is

- **Outline.astro** is one piece for files and docs. It shows a document's h2, h3 and h4 headings as nested lists, with a "Filter headings" field when there are six or more. The section being read is marked as you scroll, and the filter's count is announced politely.
- **Where it stands:**
  - In a `.with-outline` box at least 58rem wide, it's a panel beside the document, with its own border and background. It's sticky, and it scrolls on its own when longer than the screen.
  - In a narrower box, it's a popover anchored to its OutlineButton.
  - It's one element in both cases; a container query decides which.
- **OutlineButton** shows and hides the side panel, or opens the popover. Without JavaScript, the panel stands beside the document, and the button works as a plain popover.
- **FileHead** is now the file's compact sticky bar:
  - **Its contents:** the views, Raw, and the Outline button.
  - **When it sticks:** it also shows whose file it is (the repository / the file's name) in place of the lines and size.
  - **Its height:** one line, the same stuck or not.
  - **Anchors:** headings and `#L` lines stop just below it (`--file-bar`, scroll-margin).
- **Docs:** pages use the same Outline. A phone gets an "On this page" button beside the title, where before it had no outline at all.
- **Plans** are files (PLAN.md), so they get it too. pr-type's plan outline on the Overview is a different piece, a summary of the plan rather than navigation, and isn't touched.

## Measured (both engines; light 1440, dark 390; a 46-heading runbook)

- The document's top didn't move when the bar stuck (0px).
- A followed h4 and a `#L60` line both landed at 58px, 11px below the bar's bottom at 47px.
- The current section was marked: "Rolling out", and after a jump, "Reverting the tag".
- Filtering "roll" showed 3 headings and said "3 headings match". Filtering "zzz" said "No headings match."
- At 1440 the panel hid and came back from the bar.
- At 390 the popover opened from the bar, and a tap outside closed it.
- apps/web unit: 185 pass.

## Frames

Each frame is in Chromium (`.chromium`) and WebKit (`.webkit`), as WebP. Some Chromium frames at 1440 didn't come (no new frame was painted); their WebKit twins are here.
- `file-top-*`: the page as it opens.
- `file-scrolled-*`: the stuck bar and the panel, with the current section marked.
- `file-filter-*`: the filter in use.
- `file-anchor-*`: after following an h4.
- `file-hidden-light-1440`: the panel hidden.
- `file-popover-dark-390`: the popover on a phone.
- `docs-*`: /docs/api/code.
- `plan-*`: orbit's PLAN.md.
