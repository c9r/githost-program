# Tabs, a list's state, filters and views: before and after

Before is githost main at e8a277adb. After is the tabs-and-filters change (githost branch
tabs-filters until it lands). Each image is a full page taken with the gate's screencast capture by
scripts/ui-shots.ts.

- **A list's state** (Open / Closed / All) is ListState: the chosen state on a quiet neutral pill in
  ink, weight 500, and the others muted words with their counts, in the list's own head. Before, it
  had the same underline as the repository's tabs just above it.
- **The Code views** (Files, Branches, Tags, ...) are tabs: underlined, flush on their own divider.
  Before, they were filled segments.
- **At 390**, a tab strip that doesn't fit shows a chevron button over each faded side with more.
  Before, "Actions" was cut at the edge with nothing to say the strip scrolls.

| Page | Frames |
|---|---|
| Issues | [night 1440](issues.dark.1440.png) · [night 390](issues.dark.390.png) · [day 1440](issues.light.1440.png) |
| A repository's pull requests (open) | [night 1440](pulls.dark.1440.png) · [night 390](pulls.dark.390.png) · [day 1440](pulls.light.1440.png) |
| A repository's pull requests (all) | [night 1440](repo-reviews.dark.1440.png) · [night 390](repo-reviews.dark.390.png) · [day 1440](repo-reviews.light.1440.png) |
| Files (the Code tabs) | [night 1440](tree.dark.1440.png) · [night 390](tree.dark.390.png) · [day 1440](tree.light.1440.png) |
| Actions (six states, wrapping at 390) | [night 1440](actions.dark.1440.png) · [night 390](actions.dark.390.png) |
