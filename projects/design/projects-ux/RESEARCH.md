# Projects UX research: how the best tools do boards, lists, views and drag

Scope: input to the githost Projects design direction. Sources are vendor docs fetched in December 2026. Where a doc did not say something, that is noted rather than filled from memory. No reference screenshots could be saved: the sandbox blocked curl to docs.github.com and webassets.linear.app (see the end).

## 1. GitHub Projects (the baseline githost will be compared with)

Docs: [layouts](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/changing-the-layout-of-a-view), [board](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-board-layout), [table](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout), [roadmap](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout), [filtering](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/filtering-projects), [views](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/managing-your-views), [keyboard](https://docs.github.com/en/get-started/accessibility/keyboard-shortcuts).

- **Opens to:** a new project starts as a table (the quickstart assumes it). Each view is a tab; "New view" sits to the right of the tabs. Tabs reorder by drag.
- **Layouts:** Table, Board, Roadmap. The layout is a property of the view, changed from the view's options (gear) menu next to the search bar. Board columns can come from Status or any single-select or iteration field. Roadmap positions items by start and target date or iteration fields, with markers for iterations, milestones, and dates, and Month/Quarter/Year zoom.
- **Fields:** custom fields include text, number, date, single select (up to 50 options, each with color and description), and iteration. This is the model that makes every view generic: a board is just "a table grouped by one field, rendered as columns."
- **Group by / slice by:** Group by makes horizontal sections (table, board, roadmap); dragging an item into a group writes that field's value. Slice by opens a side panel listing a field's values; clicking one filters the view. Slice respects the current filter. Neither works on title, reviewers, or linked PRs.
- **Saved views:** sort, filter, or group edits show a dot on the tab until you "Save changes." That draft-until-saved state is the best idea in the product: exploring never silently rewrites a shared view.
- **Filter bar:** one text bar with typed qualifiers. Space is AND, comma is OR within a field, `-` negates, `field:value`, `@me`, `@today`, `@current` iterations, `>`, `..` ranges, `has:`/`no:`, `is:open`, `parent-issue:`. Cmd/Ctrl+K opens a palette with "Filter by." Weakness: no OR across different fields, and it is query-language first, so it is hard to discover.
- **Column limits:** set per column in the column menu, per view. Soft only: the count is highlighted when exceeded, adding is not blocked. Field sums (points) show in column headers.
- **Drag:** board cards drag between columns (multi-drag supported) and the field value updates. Table rows drag by the row number; field headers drag to reorder columns. Roadmap bars drag to change dates.
- **Keyboard (a real strength):** arrows move focus; Shift+Space selects; Shift+Up/Down extends selection; Enter edits; Cmd/Ctrl+Shift+\ opens the row actions menu. On boards, Enter or Shift+Space starts a move, arrows move one card or column, Cmd/Ctrl+arrows jump to top/bottom/first/last column, Enter drops, Escape cancels.
- **Does well:** one field model across three layouts; draft-vs-saved views; slice panel; soft WIP limits; real keyboard board moves; filter text that is shareable and survives into automation.
- **Does badly:** table-first default hides the board's value; filter syntax is undiscoverable beyond the dropdown; no sub-grouping swimlanes on the board beyond Group by; keyboard move is documented only in a general shortcuts page, so few people know it exists; no visible non-drag menu on a card for "Move to column."

## 2. Linear

Docs: [display options](https://linear.app/docs/display-options), [board layout](https://linear.app/docs/board-layout), [filters](https://linear.app/docs/filters), [search](https://linear.app/docs/search), [swimlanes changelog](https://linear.app/changelog/2024-04-03-swimlanes).

- **Opens to:** list by default; views are team Active/Backlog, My Issues, project and custom views. Cmd/Ctrl+B toggles list and board in any view.
- **Display options popover** (the model githost should study): Layout, Grouping (status, assignee, project, priority, cycle, label, parent issue, team, customer, release, SLA), Sub-grouping (turns a board into swimlanes), Ordering (status, manual, priority, created, updated, due, link count; reversible except manual), show/hide sub-issues, show/hide empty groups, and Display properties (which fields appear on each row or card). Display properties are deliberately separate from filters: one decides what is shown on an item, the other which items.
- **Filters:** press F; type a property name to jump to it; operators are explicit pills (is, is not, is either of, includes any/all/none, before/after). Click the operator or value to edit it. Advanced filters allow nested AND/OR groups. Natural-language "filter with AI." Filters live in the URL, so sharing the link shares the filters.
- **Cards:** board cards omit descriptions, and with many properties not everything fits; hover plus Space peeks at details.
- **Drag and keyboard:** mouse drop places the card where released; changing status with S or the command menu puts it at the top. Alt+Shift+Up/Down moves a selected issue to the top/bottom of a long column. X selects, Shift+X multi-selects, T collapses swimlanes. Hidden columns still accept drops. Search opens with `/`; the command menu supports prefixes (`i`, `p`, `u`, `l`, ...).
- **Does well:** a single, learnable popover for how a view looks; list-first with board as a toggle; every action reachable by a letter key and the command menu; swimlanes as sub-grouping rather than a separate feature; shareable filter URLs.
- **Does badly:** no WIP limits (the board doc never mentions them); card density is limited, so boards feel like re-skinned lists; board drag has no documented keyboard "pick up and move" mode, only status-change shortcuts, which is an acceptable but different model.

## 3. Jira

Docs: [columns and constraints](https://support.atlassian.com/jira-software-cloud/docs/configure-columns/), [swimlanes](https://support.atlassian.com/jira-software-cloud/docs/configure-swimlanes/), [boards](https://support.atlassian.com/jira-software-cloud/docs/what-is-a-jira-software-board/), [quick filters](https://support.atlassian.com/jira-software-cloud/docs/configure-quick-filters/).

- **Opens to:** the board for the project (scrum: active sprint; kanban: board). Backlog is a separate tab. A board is a tactical two-week view; classic boards cap at 5,000 items.
- **Columns are status mappings:** an admin maps workflow statuses to columns; unmapped statuses vanish from board and backlog. Only the rightmost column counts as done. This is powerful and the source of many support tickets.
- **WIP:** min/max per column (count of items, or excluding subtasks). Exceeding max turns the header red, under-min yellow. Soft only, and counts items hidden by filters.
- **Swimlanes:** one grouping at a time: stories, queries (JQL, with a default "Expedite" lane and a fixed "Everything Else"), assignees, epics, spaces, or none. Admin-configured, not a per-viewer toggle on company-managed boards.
- **Quick filters:** admin-defined JQL buttons above the board (renamed Custom filters in the new view). Reorder by drag.
- **Drag:** cards drag between columns, backlog issues drag into sprints. Community reports show backlog drag breaking when a quick filter hides everything or Rank ordering is lost. A Jira bug ([JRASERVER-73305](https://jira.atlassian.com/browse/JRASERVER-73305)) notes cards cannot be moved between columns by keyboard.
- **Does well:** WIP limits with a clear red/yellow signal; named swimlane strategies; a backlog-to-sprint planning flow.
- **Does badly:** configuration lives in admin screens, not in the view; board settings are heavy; filtered drag is fragile; no keyboard column move.

## 4. Trello

Docs: [keyboard shortcuts](https://support.atlassian.com/trello/docs/keyboard-shortcuts-in-trello/), community note on [missing up/down move](https://community.atlassian.com/forums/Trello-questions/Can-Trello-implement-keyboard-shortcuts-for-moving-a-card-up-and/qaq-p/3133848). The card-cover help page returned 404, so cover and label-front details here are from general knowledge and not verified.

- **Opens to:** the board: lists of cards, always. No table or list toggle in the base product (other views are paid "Views").
- **Keyboard:** `f` opens the filter, `x` clears it, `j`/`k` select cards, `t` edits title, hover plus `n` adds below, `c` archives, `r` repeats last action, `z` undoes, Shift+`?` lists all. Moving between lists uses `<`/`>` and `,`/`.` (top/bottom) per [trello.com/shortcuts](https://trello.com/shortcuts). There is no shortcut to reorder within a list (open feature request, October 2025).
- **Does well:** card drag feels physical and low-friction; undo and repeat-last-action make fast triage safe; hover-then-key means no mode; the card front stays small.
- **Does badly:** one layout, so no sorting or grouping model; reordering is pointer-only; undo does not cover deletes.

## 5. Notion databases

Doc: [views, filters, sorts](https://www.notion.com/help/views-filters-and-sorts).

- **Opens to:** a table; add views with "+" next to the database name. Views appear as tabs and as nested sidebar items; tab labels can be icon, text, or both (per user).
- **Layouts:** table, board, timeline, calendar, list, gallery, chart. Each view has its own layout, filters, sorts, groups, and property visibility.
- **Group and sub-group:** group by any property, hide groups, hide empty groups, manual or automatic group order. Sort: multiple, ordered by drag. Filter: simple chips, or Advanced with AND/OR groups nested up to three levels. Filters and sorts can be saved for everyone or kept personal.
- **Does well:** "views are tabs of one dataset" is the cleanest mental model; list layout as a minimal, calm alternative; personal vs shared filter saving.
- **Does badly:** every property is free-form, so boards need setup before they are useful; nothing guides which view fits a task.

## 6. Asana, Shortcut, Height

Asana ([project views](https://asana.com/features/project-management/project-views.md)): List, Board, Timeline, Calendar as tabs on a project, plus custom views; a default view per project; a cap of 50 tabs. List has custom sections you drag tasks into. Board cards show due date, assignee, subtasks. Calendar and timeline dragging edits dates. Asana's board help article did not render, so sort/filter/group UI is unverified here.

Shortcut ([stories page](https://www.shortcut.com/help/stories/stories-page/), [backlog](https://www.shortcut.com/help/views/backlog-overview/)): Kanban is the default; Table is a grouped list; a View selector sits top right. Filters are pills with is-any / is-not-any operators, quick boolean filters, and a "Matches Any" group beside the default "Matches All." Filters can be saved to a Space. Column headers total estimate points. The Backlog page reorders by a dotted handle, and grouping by Iteration finds unscheduled work. Good: filter pills plus "Matches Any," and point totals in headers. Weak: board cards sort by most recently updated, not by manual rank.

Height shut down on September 24, 2025 ([AlternativeTo](https://alternativeto.net/news/2025/3/height-project-management-tool-to-shut-down-by-september-2025)), so no current docs exist. Its lesson is organizational, not UI: an AI-native tracker did not survive without distribution. We could not verify its UI from current sources and do not draw design takeaways from it.

## 7. Accessible drag and drop: state of the art

- **WCAG 2.2 SC 2.5.7 Dragging Movements (AA)** ([W3C](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html)): every drag must have a single-pointer alternative (tap-select then menu, two-click, buttons, typed value). Keyboard alone does not satisfy it. A card menu with "Move to..." is therefore not optional.
- **Atlassian Pragmatic drag and drop** ([guidelines](https://atlassian.design/components/pragmatic-drag-and-drop/accessibility-guidelines)): the alternative to dragging is a menu, not keyboard dragging. Keep the handle visible; an item gets one action trigger (More button, or a handle that opens a menu, never both); cards with no handle still get a More button. Simple outcomes are inline menu items ("Move to top"); complex ones open a modal form. Button names include the item name. Return focus to the trigger afterward. Announce via live region with item name plus old and new position ("Task 'Clean dishes' moved to list 'Doing' from 'Todo'"). Atlassian avoids arrow-key dragging because screen reader mode switching (JAWS), blind users' unclear behavior, and many keystrokes for complex moves.
- **Primer (GitHub)** ([pattern](https://primer.style/accessibility/patterns/drag-and-drop)): offer several routes (keyboard dragging, pointer, dialog). Six-dot grab icon works with keyboard, mouse, and screen readers; Up/Down moves one, Enter/Space places, Escape cancels; `role="application"` only on the handle and only while dragging. Announce start, position changes (debounced about 100 ms), cancel, and drop. NVDA turns Enter/Space into synthetic clicks, so Primer splits keyboard and mouse into two elements. Scroll the item back into view, with instant scrolling under reduced motion. First-use instruction dialog with "don't show again."
- **dnd-kit** ([keyboard sensor](https://dndkit.com/api-documentation/sensors/keyboard)): Space or Enter lifts, arrows move (25 px by default; the sortable preset moves by index), Space/Enter drops, Escape cancels, `screenReaderInstructions` and announcements customizable.
- **react-beautiful-dnd / hello-pangea** (screen-reader guide): focusable handles, `aria-describedby` instructions, live-region announce on drag start, update, and end; use 1-based positions and friendly names, and announce immediately.
- **Salesforce** ([4 patterns](https://medium.com/salesforce-ux/4-major-patterns-for-accessible-drag-and-drop-1d43f64ebf09)): keyboard interaction is the default and drag is the progressive enhancement; on grab, announce what was grabbed, current position, and how to operate and cancel. For kanban, a dropdown to move to another column.
- **Touch** ([dnd-kit pointer sensor](https://dndkit.com/api-documentation/sensors/pointer)): choose either a distance threshold or a long-press delay, never both; give the delay a movement tolerance (about 5 px). Set `touch-action: none` only on a drag handle so the list still scrolls. Without a handle, use long-press lift. Auto-scroll near edges is expected on boards that overflow horizontally, but the cited docs do not specify values, so tune it in prototype.

## 8. What githost should take

1. **One field model, many layouts.** Board, list, and roadmap are renderings of the same items, grouped by a field, as in GitHub and Notion. Dropping an item into a group writes that field.
2. **Open to a list by default, with the board one keystroke away.** Linear's Cmd/Ctrl+B toggle works; GitHub's table-first start hides the board. Per-project default view is stored, like Asana.
3. **Views are tabs, and edits are drafts.** Copy GitHub's dot-until-saved: grouping, sorting, and filtering never rewrite a shared view silently. Allow personal vs shared saves (Notion).
4. **One "Display" popover** (Linear): layout, group, sub-group, order, show empty groups, shown properties. Keep "what is on each card" separate from "which items."
5. **Sub-grouping gives swimlanes.** Do not build a separate swimlane feature or admin screen (Jira's weakness).
6. **Filter bar with pills first, query text second.** Pills with explicit operators (Linear, Shortcut), a typed `field:value` form that round-trips with the pills (GitHub), a "match any" group, and filters in the URL. Include `@me` and `no:`. Agents and CLIs get the same string.
7. **Add a slice panel** for the one field the team cares about most, applied on top of the filter (GitHub).
8. **Soft WIP limits on columns,** per view, with red when over and a count that still counts filtered-out items (Jira), never blocking a drop. Linear has none; this is cheap differentiation.
9. **Every drag has a menu equivalent on the card.** A visible handle that opens "Move to column / top / bottom / another project" (Atlassian, Primer), named after the card, focus returned to the trigger. This also satisfies WCAG 2.5.7 for pointer users.
10. **Keyboard pick-up mode on top of that:** Enter/Space lifts, arrows move, Cmd/Ctrl+arrows go to ends, Enter drops, Escape cancels (GitHub's board, Primer). Surface it in the card menu and a first-use hint, not buried in a shortcuts page.
11. **Letter-key actions plus a command menu** (Linear, Trello): S status, A assign, L label, X select, hover-then-key, undo (`z`) and repeat (`r`). Undo matters more than confirmation dialogs.
12. **Announce moves with names and positions** through a live region: item, from-column, to-column, 1-based position. Debounce position updates.
13. **Touch: handle drags, long-press lifts the rest.** Handle gets `touch-action: none`; long-press carries a small tolerance; the card tap opens the menu. Edge auto-scroll with a visible target highlight.
14. **Cards stay small and configurable:** title, key, assignee, one or two chosen properties, no description (Linear). Hover or Space peeks. Agent-vs-human authorship should be a displayable property, not a layout.
15. **Cheap manual ordering must survive filters.** Jira's broken filtered-backlog drag is the cautionary tale: rank must be independent of the filter, and dropping in a filtered view should say where the item landed among hidden items.

## 9. Gaps and screenshots

Screenshots: none saved. Network egress to docs.github.com and webassets.linear.app was denied by the sandbox (curl CONNECT 403), so the refs/ folder exists but is empty. Candidate URLs found, for a later fetch from an unrestricted shell: GitHub `https://docs.github.com/assets/images/help/projects-v2/example-board.png`, `example-table.png`, `example-roadmap.png`, `board-column-menu.png`; Linear display options `https://webassets.linear.app/images/ornj730p/production/9723099db6c7913608fcdc59be40a27a33e528a4-1203x939.png` and filters `.../26e1e266d76606fad8972baf4b57ed364aa2e4c1-2438x1126.png`.

Unverified: Trello covers and label fronts, Asana sort/filter/group, GitHub iteration field docs, Atlassian's exact keyboard drag claims for Jira's new board.
