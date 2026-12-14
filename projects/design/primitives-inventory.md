# What githost's menus, popovers, drawers and dialogs are built on today

design-system, 2026-12-14, read from githost main after the drawer fix. This is input for ui-primitives' audit. The plan: once the audit picks primitives, design-system builds Menu, Popover, Dialog and Drawer on them and moves the components below over in the order it recommends.

## The one shared mechanism

`components/Menu.astro` is a `<details class="menu" data-menu>` whose panel is a `.menu-panel` positioned under the summary. The script in `layouts/Layout.astro` enhances every `details[data-menu]`. It works without JavaScript:
- only one menu is open at a time;
- Escape closes the menu and focuses its summary;
- a click outside closes it (delegated on the document);
- `button[data-close-menu]` closes it;
- since the drawer fix, a tap on the open `<details>` box itself closes it and focuses the summary. That handler is bound per menu, because iOS doesn't send a tap on non-interactive content up to the document. The drawer's scrim is `.drawer[open]::before`.

On data-menu (Menu or a raw `<details data-menu>`):
- `<Menu>`: CloneMenu, AppHeader's Create and Account menus, the ⋯ menus on comments and review-thread comments, and the issue list's Label, Assignee and Milestone filters.
- A raw `<details data-menu>`: AppHeader's navigation drawer (`.drawer`) and BranchPicker (`.bpick`, which has a filter field).

Known gaps, even here:
- No arrow-key movement and no `role="menu"`. Items are reached with Tab, which is honest for a disclosure of links, but there's no roving focus.
- Outside-click is delegated, so on iOS a tap on plain page text may not close a menu (untested). The drawer got its own handler; the others haven't.
- The panel can run off the viewport edge, and there's no collision handling.
- The drawer doesn't make the page behind it inert, and focus isn't trapped in it.

## Floating panels that hand-roll it (no data-menu, no script)

These are `<details>` with an absolutely positioned panel. They have no Escape, no outside-click, no one-at-a-time rule, and nothing that returns focus. Each can stay open while another opens over it.

| Panel | Where | What it holds |
|---|---|---|
| `.react-more` | collab/Reactions.astro | emoji picker |
| `.side-edit` ×3 | collab/Sidebar.astro (styles/components/side.css) | assignee, label and milestone pickers with a search field; opened from the server when `?q=` is set |
| `.board-move` | record/BoardCard.astro | move a card to a column |
| `.col-edit` | record/BoardColumns.astro | rename or delete a column (form); opened from the server on a refused edit |
| `.board-add` | record/BoardAddColumn.astro | add a column (form) |
| `.docs-contents` | pages/docs/[...slug].astro (styles/docs.css) | the docs' contents on narrow screens |

The quickest gain, before any new primitive: add `data-menu` to these six. They would inherit Escape, outside-click and one-at-a-time at once. I'm holding that until the audit, so we move once.

## Inline disclosures (not floating; these are fine as `<details>`)

`.settings-pick` (SettingsLayout), `.thread-reply` and `.tc-edit` (ReviewThread), MergeBox's details, `.dc-act` and `.dc-more` (decisions), `.change-more` (Changes), `.more` (ForYou, RecordHome), `.board-col`, and the islands' `.tx-body`, `.fe-run` and JobLog. They expand in place and need no dismissal.

## Dialogs

There are none. Destructive confirmations are inline `.confirm` sheets (components.css), opened by navigating to a `?confirm=` URL, so they work without JavaScript. Nothing uses `<dialog>`, `showModal` or the `popover` attribute yet.
