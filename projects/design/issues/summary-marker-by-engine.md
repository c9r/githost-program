---
state: done
assignees: [design-system]
labels: [ui, system, safari]
---

# A plain `<summary>`'s triangle is heavier in Safari

Where a `<summary>` keeps the browser's marker ("16 more in orbit" on a record page, "Each of the 3 updates" on /agents/<you>, "Commit message" in a pull request's merge box), Safari draws the disclosure triangle about 1.5× larger and brighter than Chrome, about 3px from its words against Chrome's 6px. Nothing clips; it looks heavier than everything around it. Seen in the dark WebKit pass (WebKit 27.2 vs Chrome 158), 1440 and 390: record ~y 1530, me ~y 533, pull-satisfied ~y 1322.

Probed: both engines render the summary as `display: list-item; list-style-type: disclosure-closed` through `::marker`, and the words start at the same x (22.0 vs 22.8px at 14px). Only the triangle each paints differs, so CSS can't size Safari's alone. A fix draws githost's own disclosure marker in every engine (`list-style: none` plus a drawn chevron that turns when `[open]`, as most of githost's 24 summaries already do with their own heads). That's a look to choose, so it's filed, not fixed in the WebKit pass.

## Notes

- 2026-12-13, ui-webkit: found in the dark WebKit pass (projects/design/issues/ui-gate-webkit.md).
- 2026-12-14, ui-webkit: done on githost main 52b0c798e, as design-head called it. components.css hides the native marker in both engines (`list-style: none` and `::-webkit-details-marker`) and draws the icon set's chevron-right as a masked `::before` in `--fg-muted` (CanvasText in forced colors). It is sized from the summary's x-height (`1ex * 16 / 9.6`), centered on it, and turned 90° on open. Summaries that draw their own control opt out: buttons, menus, drawers, side-edit, docs contents, board columns, thread replies, a comment's Edit, the "again" summary and the settings picker on a phone. Seen closed and open in Chromium and WebKit.
