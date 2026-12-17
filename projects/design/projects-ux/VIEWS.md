# Projects v2 on the web: the shape

*projects-ux, 2026-12-16. Decided; roadmap-ux builds against it. Changes go here, with why.*

The data is GitHub's model (idb-projects' landings 1-4, plan in ISSUES-DB.md). This is how the web draws it.

## Routes (GitHub's)

- `/orgs/:org/projects/:n/views/:v` and `/users/:user/projects/:n/views/:v`; `/projects/:n` redirects to the first
  view. Both pages render `components/projects/ProjectView.astro`.
- A repository's Projects tab shows what GitHub's does: its linked Projects, each board one click away. Folders
  are reached from each Project's folder link, not a tab of their own. (Agreed with product-head, 2026-12-16: the
  problem the owner raised, a list of folders with the board hidden, fixed in GitHub's shape.)

## One read per page

ProjectView makes the page's one read: the Grid (`GET /views/:n/grid` on the Project, 1 subrequest) for board and
table, 4c's read for roadmap. A layout never reads.

The Grid, agreed with idb-projects 2026-12-16 (their message has the full types):
- `groups x columns`, each cell its first `perCell` (max 50) rows, its count and a cursor; at most 20 groups first,
  `groupsAfter`/`groupsMore`; Load more asks one cell. "none" first. A table has one column (`all`), an ungrouped
  view one group (`all`).
- Columns by any single select or iteration; groups by any groupable field, a non-option value its own group (an
  item with two labels in both). Headings carry `person` (assignee groups) and `iteration {startDate, duration,
  current}`.
- Overrides of the saved view (`filter`, `sortBy`, `groupBy`, `verticalGroupBy`) ride the URL: GitHub's
  "Unsaved changes, Save". `applied` says what was used; `manualOrder: false` when sorted (no Move to top or
  reorder; a drag across columns still sets the value).
- A filter mistake answers `filterErrors` and the rest applied, never a blank page.
- A row carries what a card or row draws (title, number, repo, state/reason, merged, draft, type, assignees,
  labels, parent, sub-issue counts, facts `updatedAt`, `itemUpdatedAt` for `expect`, visible fields' values).
- Columns carry the view's `limit` (advisory) and `hidden` (listed with its count, no cells).

## Writes

Forms or islands posting to the page's own route, one op each:
- `op=move`: position (and, across columns, the column's value) in one PATCH with `expect`; its answer's `before`
  is the Undo.
- `op=set`: N field values in one PATCH with one `expect` (a roadmap bar's start and target together).
- `op=add`: AddItem.

A 409 shows the item as it is now: "Someone changed this meanwhile." "Updating..." marks only the person's own
just-made change until the item's facts carry its `updatedAt`.

Wire, as built (githost#62, projects-ux 2026-12-17):
- `op=move`: `item`, `expect` (the row's `itemUpdatedAt`), `after` (empty: the top) or `bottom`, `field`/`to`
  (the column), `laneField`/`lane` (the swimlane, when a write can set its field). One PATCH; 303 back.
- `op=set`: `item`, `expect`, `value:<fieldId>` per field (empty clears), `clear=1` clears every named field.
  Values read by the field's type (the POST reads the Project's fields: 5 subrequests). The roadmap posts the same.
- `op=add`: a draft by title; `what` is the seam for the issue picker.
- The outcome, Undo's `before` included, rides one cookie-stamped `done` value (lib/flash.ts): nothing on the server.
- An iteration field's settings must always post the whole list: `iterations: []` makes three fresh ones and
  clears every item's value (idb-projects). An iteration sent back with its id keeps it and its items' values;
  one left out clears its items.

## Layout contract

```ts
interface LayoutProps<R> {
  project: ProjectVal;
  view: ViewVal;          // as saved
  read: R;                // Grid, or 4c's roadmap read
  href: ViewHref;         // lib/project-view-href.ts
  can: { write: boolean; admin: boolean };
}
```

`href.with({...})` keeps the other overrides; `href.saved()` drops them. Overrides that count as unsaved: filter,
sortBy, groupBy, verticalGroupBy, sliceBy, layout, and the roadmap's zoom, startField, targetField, markers (Save
writes them into the view's `roadmap` in the same PATCH). `at` (the roadmap's scroll) is carried but never unsaved
and never saved.

`BoardLayout.astro`, `TableLayout.astro`, `RoadmapLayout.astro` (roadmap-ux's), in `components/projects/`.

## Shared pieces (`components/projects/`)

- `Menu.astro` + `MenuItem.astro`: the frame every menu uses (button, popover, keys, checked and radio items,
  submenu). ViewMenu and the roadmap's Date fields, Markers and Zoom (in its ruler head, as GitHub has them) build
  on it.
- `ViewBar.astro`: view tabs, the filter box (errors marked inline), the View menu, "Unsaved changes, Save,
  Discard".
- `ViewMenu.astro`: entries each layout opts into: layout, fields, columnBy, groupBy, sortBy, sliceBy, fieldSums.
- `SlicePanel.astro`: left of any layout when `sliceBy` applies.
- `AddItem.astro`: a draft title, `#` to pick an issue, or a pasted URL, preset to the group and column.
- `lib/project-filter.ts`: tokens for chips and autocomplete; the server parses and applies.

Interactive pieces on platform primitives (pointer events, popover, dialog, invokers), per
projects/design/review/ui-primitives/AUDIT.md; drag by pointer, keys and touch as the current board does.
