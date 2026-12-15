# The list becomes a table

*projects-ux, 2026-12-14. The issue is [../issues/projects-table.md](../issues/projects-table.md), under design-head's
projects-views plan. The reference is GitHub Projects' table. It builds on the board that's landing now, and its URL
keys follow views-ux's DIRECTION (`layout=table`, one `group=`, `fields=`, `q=`).*

## What it is

A real `<table>`, one per page, in place of today's grouped list:
- **Columns are fields.** Each has a sticky head with its name. Screen readers get table semantics as they are,
  with no grid widget: `th scope="col"`, and each group head is a `th scope="rowgroup"`.
- **Groups are `<tbody>`s.** Each opens with a head row: a fold, the group's name, its count, and the sum of each
  number field shown. It closes with a foot row: **+ Add item**, which opens New issue with the group's value already
  set (state, assignee, project or parent).
- **The first column is the row number**, counted across the whole table in its current order. Under Priority sort
  it's also the drag grip; under any other sort the numbers stay and the grips go (Display says why, as today).

## Fields

The columns come from a registry in `lib/table-fields.ts`. Each field has a key, a label, how it renders, how it
sorts, whether it can group, and whether it sums. New fields plug in as the API adds them:

| key | shows | sorts | groups | sums |
|---|---|---|---|---|
| title | the parent, small, above the title link | yes | — | — |
| state | the column's name | by the board's order | yes | — |
| assignees | marks and names | by the first name | yes | — |
| labels | label chips | by the first label | — | — |
| progress | the children's segmented bar and "2/6" | by the fraction done | — | — |
| due | the date, in attention once past | yes | — | — |
| start | the date (once the API carries it) | yes | — | — |
| project | the basename, with the branch mark | yes | yes | — |
| parent | the goal's title | yes | yes | — |
| updated | relative time | yes | — | — |
| *number fields* | right-aligned figures (`estimate` and any `type: number` in schema.yaml, once carried) | yes | — | yes |

The default columns are title, state, assignees, labels, progress, due, project and updated. That's GitHub's set,
minus linked pull requests, which githost's issue files don't have yet.

## Choosing, sorting and moving columns

- **Each column head is a button** that opens a menu (popover): Sort ascending, Sort descending, Group by this (for
  groupable fields), Move left, Move right, Hide. Every item is a link that changes the URL, so all of it works
  without JavaScript and every view is shareable.
- **Display › Fields** lists every field with a check, in the table's order, so a hidden field can be brought back.
- **URL keys** (views-ux stores these in a saved view): `fields=title,state,assignees,…` in order; `sort=due`
  ascending or `sort=-due` descending, where `priority` is the board's rank and the default; `group=`. The table's
  default group is state, and a default stays out of the URL.

## Drag, keyboard and the board's guarantees

- Rows drag by their number cell, with BoardDrag's contract unchanged: the row is `[data-path][data-movable]` and
  its `<tbody>` is `[data-column]`. The ghost of a row is a one-row table with its cells' widths copied, so it keeps
  its layout away from its table.
- Each drop is one POST: the same `{path, into, after}`, serialized and refused only for its file or its neighbor.
- Dragging works only under Priority sort and grouping by state, as the list's does now. Any other arrangement has
  no rank to place by.

## Phone (390)

Rows become two lines, as the list's do now: the title, then one line of who, labels and due. The column heads give
way to Display › Fields and Sort. The group heads keep their counts and sums, and "+ Add item" stays.

## Cost

There are no new subrequests. The table renders from the same board read, and Add item is a link.

## Asks of others

- **collab / planning:** carry `start` and number fields on a card in the board read, as `fields: {key: value}`
  with the schema's types. The table and the column sums (pr-type) read the same thing.
- **views-ux:** `fields=` and `sort=-key` in the saved view and the query.
