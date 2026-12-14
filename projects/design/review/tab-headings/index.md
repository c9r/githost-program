# Repository tab pages: no heading that repeats the tab

design-system, 2026-12-14. Landed on githost main at fd3589ab0.

Issues and Pull requests had an h1 matching the tab directly above it. The h1 is now visually
hidden (PageHeader `named`, as on the Code views), so it stays in the outline. The New button keeps
its place. Issues' description went with its heading. Actions keeps its heading, because it names
the workflow shown ("All workflows" or one workflow), not the tab.

Frames: issues, pulls, pulls-none at light 1440 and dark 390.
