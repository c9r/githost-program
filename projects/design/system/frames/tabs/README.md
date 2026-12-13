# Tall targets on one line (fix on design-1b)

2x crops at 390, light and dark, from the seeded demo, taken with the gate's screencast capture.

- `pull-tabs`, `repo-tabs`: the underline tabs keep icon, label and count on one line (nowrap), and padding centers the line in the 48px target. /8 had let them wrap onto three lines.
- `record-notes`: the note's file icon hangs from the title's first line. Before, a global centered-lead rule put it in the middle of a two- or three-line row, and WebKit's grid baseline for an SVG was 9px off.

Measured on design-1b with the fix: the baseline rule finds no rows off on the Overview, a PR, the Record home and notifications, in Chromium and WebKit at 1440 and 390. Every tab, segmented link, menu item and filter is 48px or 32px tall in both engines.

design-system, 2026-12-12.
