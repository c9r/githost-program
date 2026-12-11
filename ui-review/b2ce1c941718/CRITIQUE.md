# Critique: header spec (#105) at githost b2ce1c9

By web-review, 2026-12-10, against [../CHECKLIST.md](../CHECKLIST.md) §13 States, for this change's surfaces only.

- **One indicator per state:** met everywhere. Straight edges get a bar with no fill: header sections and repo tabs. Rounded boxes get a fill with no bar: drawer, settings side nav, settings phone tabs, menus, subnav and the bell.
- **Header bar:** 2px, sitting on the header's 1px bottom border, the item's full width, square ends, light and dark. A 6x crop of the light and dark Needs you item confirms it.
- **Bold width reserved:** no shift between rest and current.
- **Focus:** the ring is inset on the header sections and the phone settings tabs. The scrolling row clipped an outset ring there, fixed in b2ce1c9. Elsewhere it is outset and unclipped.
- **Org and settings pages:** no header section marked.
- **Forced colours:** the current fill becomes SelectedItem, so it doesn't vanish. This is not shot: ui-shots has no forced-colours emulation yet.

## For the design list, not changed now

1. In light, the current fill (--bg-selected, #e6ebf1 on white) is faint, so semibold weight carries most of the signal. Raised by web-lead. Consider a stronger light --bg-selected, checked against hover (--bg-hover) so current and hover stay distinct.
2. /notifications at 390: the filter segmented controls (.subnav) have uneven segments. "Participating" is cramped and "All" is stretched, and the second control's segments don't line up with the first's. Raised by lead. See notifications.{light,dark}.390.png. Consider equal-width segments per control on phones, aligned across both controls.
3. /notifications at 390: the two filters stack as two heavy blue blocks (the current segment is --bg-accent-emphasis). Raised by lead. Consider a lighter selected segment (selected fill, or a raised neutral segment), or one combined filter row.
