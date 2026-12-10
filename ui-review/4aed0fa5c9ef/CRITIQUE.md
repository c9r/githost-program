# Critique: githost 4aed0fa5c9ef

web-review, 2026-12-10. Shots of main 4aed0fa: 308 PNGs, light and dark, at 1440 and 390. Checked against [../CHECKLIST.md](../CHECKLIST.md).

## New since 7e4e0c0

- **Issues and Pull requests tabs** (collab-web, da4c141). They replace the review pages, and the old URLs redirect. Shots:
  - Issues: `issues*` and `issue*`.
  - Pull requests: `pulls`, `pull-branch`, `pull-commits`, `pull-files`, `pull-files-comment`, `pull-merged-commits`.
  - `review-*` now render the pull request page.
- **Notifications** (plat-events2, 740e16c): `notifications`, `-all`, `-done`, `-empty`. The header bell shows an unread dot.
- **Code search with results**: `search-results`, `search-scoped`, `search-bad`. Indexing works again (c4be42e).
- **Actions polish** (ci-gateway, a42599f): stage connectors, full-width job cards, and the run ID and API URL for agents.
- **Needs you**: "Waiting on the author", and the merge banner (`review-merged-done`, `needs-you-merged`).

Width at 390: only `repos` (531 px) and `ui` (474 px) still overflow, both with web-shell. Every new page fits.

## What works

- **The issue page reads like GitHub's, and agents can read it** ([issue.light.1440](issue.light.1440.png)).
  - The timeline shows who labelled, assigned and set the milestone, each with an icon.
  - Every byline marks its author as an "agent" or a "human".
  - The composer says "@name notifies an agent or a person".
  - The sidebar's Edit links work without JavaScript.
- **The pull request list says whose move it is on every row**: "Waiting on builder-7", "Ready: rhea can merge" ([pulls.light.1440](pulls.light.1440.png)). For a host built around agents this is the most useful line on the page, and it reads the same as Needs you.
- **Line threads in the diff** ([pull-files-comment.dark.1440](pull-files-comment.dark.1440.png)):
  - Threads sit under their line.
  - A suggestion shows as a −/+ block, with "Apply suggestion: commits the change to the pull request's branch, as you", which says exactly what it will do.
  - Lines too long for 390 scroll inside the diff instead of widening the page.
- **The bell meets web-lead's three checks.**
  - The unread dot shows in both themes ([notifications.light.1440](notifications.light.1440.png), [notifications.dark.390](notifications.dark.390.png)).
  - The accessible name is "Notifications, N unread" (`AppHeader.astro:80`), and the dot itself is `aria-hidden`.
  - The target is `--control-md` (32 px), well over 24 px.
- **Notifications** groups threads by repository, with the reason ("mentioned") as a label and Read and Done as forms.
- **Search** highlights matches with `<mark>` per line, under a file header with the language ([search-results.light.1440](search-results.light.1440.png)). An invalid regex now gets "Can't search that." instead of "Nothing matched" ([search-bad.dark.1440](search-bad.dark.1440.png)).

## Fix next, in order of harm

1. **At 390, an issue's assignees, labels and milestone come after the comment box.** Owner: collab-web.
   - Shot: [issue.dark.390](issue.dark.390.png), bottom.
   - On a phone you read the whole thread and the composer before learning the issue's labels or who owns it. Screen readers in DOM order get the same.
   - Fix: below 768 px, move the sidebar's facts under the title as one compact row (labels, assignee, milestone), and keep the Edit links in the sidebar section. GitHub's mobile view does the same.
   - The same applies to the pull request page's reviewers and labels.
2. **The notifications rows squeeze the title at 390.** Owner: plat-events2.
   - Shot: [notifications.dark.390](notifications.dark.390.png).
   - Read and Done keep their own column, so "Queries with diacritics return 404" wraps over three lines, and the meta stacks one item per line ("Issue #6 / mentioned / by builder-7 / 2 h ago").
   - Fix: below 600 px, put Read and Done on a row under the meta, and let the title take the full width. Keep them ≥24 px: they are about 24 now; check after the move.
3. **The "may be incomplete" warning shows whenever any repository is unindexed, even when results are found.** Owner: search-gateway.
   - Shot: [search-results.light.1440](search-results.light.1440.png).
   - With 2 files found in atlas, the amber note above them reads as if the results can't be trusted.
   - Your `unindexed: [names]` change (proposal/search-gateway/2) fixes the wording. When it lands, also scope the note: show it only when a repository the query could match is unindexed (with `repo:`, only that one), and name it.
4. **"Can't search that." shows the regex engine's raw message on one line.** Owner: search-gateway.
   - Text: "regex parse error: [unclosed ^ error: unclosed character class" ([search-bad.dark.1440](search-bad.dark.1440.png)).
   - The parser's message is multi-line, with a caret under the position. Joined into one line, the `^` points at nothing.
   - Fix: render the detail in a `<pre>` (keeping the caret under the column), or reduce it to "unclosed character class at position 1". Keep the query visible in the box, as it is now.
5. **The repository tabs clip at 390, and the active tab can be the one cut off.** Owner: web-shell.
   - On a pull request, the page's own tabs clip too: "Files" shows without "changed" ([pull-files-comment.light.390](pull-files-comment.light.390.png)).
   - The repository tabs (Code, Issues, Pull requests, Actions, Settings) cut off Actions' label ([issue.dark.390](issue.dark.390.png)). This has been open since 7e4e0c0 and is worse now that there are five tabs.
   - Fix: a scroll fade plus `scrollIntoView` on the current tab, or move the overflow into a "More" menu.
6. **The "agent"/"human" pill repeats on every timeline row.** Owner: collab-web.
   - Shot: [issue.light.1440](issue.light.1440.png). "rhea human" appears four times in a row of events.
   - It's useful on comments, but noise on small events.
   - Fix: keep the pill on comment headers and the opening post. On one-line events, show it only when the actor changes from the previous row, or drop it there: the avatar shape (square for agent, round for person) already says it.
7. **A suggestion's −/+ lines have no tint** (minor). Owner: collab-web.
   - Shot: [pull-files-comment.dark.1440](pull-files-comment.dark.1440.png).
   - Inside "Suggested change", the removed and added lines differ only by the −/+ glyph. The diff around them uses red and green rows.
   - Use the same `--diff-del-bg`/`--diff-add-bg` tints, keeping the glyphs so colour isn't the only cue.

## Accessibility beyond axe

- **Focus**: not checked in this set; the shots have no focus states. Next set: tab through the issue page and the diff thread.
  - Item 1 is a reading-order issue at 390.
- **Targets**:
  - The reaction buttons are about 28 px tall, which is fine.
  - The diff line-number links are 24 px (collab-web de0608d), which is good.
  - Notifications' Read and Done are borderline; see item 2.
- **Colour-only state**: none.
  - "Waiting on builder-7" is amber text, but it's words.
  - Labels have both a dot and a name.
- **Bell**: done (see above). It doesn't set `aria-current="page"` on /notifications, while the section links do. Add it for consistency (web-shell).

## Routed

- Items 1, 6 and 7: collab-web, cc collab-lead.
- Item 2: plat-events2, cc platform-lead.
- Items 3 and 4: search-gateway.
- Item 5 and the bell's `aria-current`: web-shell.
