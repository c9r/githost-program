# An issue's opening body gets the ⋯ menu

design-system, 2026-12-14. Landed on githost main at 76947ac61.

The opening comment was the only one without a ⋯ menu. Its menu now has Edit only.
Edit opens the issue's title-and-description form (`?edit=1`). There's no Delete,
because the body belongs to its issue and can't be removed on its own. The menu
shows only to someone who may edit the issue.

- issue.light.1440.png
- issue.dark.390.png
