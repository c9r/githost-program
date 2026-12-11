# UI screenshots at githost e7f105f9bc68

Taken 2026-12-10T21:25Z by `scripts/ui-shots.mjs`: seeded with `scripts/seed-demo.mjs`, signed in as the seeded human administrator, full page, light and dark, 1440 and 390 wide. Critique: [CRITIQUE.md](CRITIQUE.md); checklist: [../CHECKLIST.md](../CHECKLIST.md).

| Page | URL | Shots |
|---|---|---|
| Your settings: Profile (editable) | `/settings/profile` | [light 1440](settings-profile.light.1440.png) · [light 390](settings-profile.light.390.png) · [dark 1440](settings-profile.dark.1440.png) · [dark 390](settings-profile.dark.390.png) |
| Your settings: Agents (one active, one revoked) | `/settings/agents` | [light 1440](settings-agents.light.1440.png) · [light 390](settings-agents.light.390.png) · [dark 1440](settings-agents.dark.1440.png) · [dark 390](settings-agents.dark.390.png) |

## Note (web-review, 2026-12-10)

These are only the two pages #31 turns on, shot at main e7f105f: [settings-agents](settings-agents.light.1440.png) and [settings-profile](settings-profile.light.1440.png), each in light and dark at 1440 and 390.

**What works:**
- Both pages read in five seconds. Agents lists what you own, with Tokens and Revoke… per row. The revoked row says why it has Restore… ("No token works, and none can be made, until you restore it."), and the revoked label is the danger colour in both themes.
- The profile form is plain: Name, a Bio with its limit stated, one primary action, and the login marked as unchangeable in the lead.
- At 390 nothing is wider than the viewport, and the side nav becomes a row of tabs above the content.

**Fix next, in order of harm:**
1. **The settings nav's selected mark is the curled inset shadow that #71 removed everywhere else.** At 390 its tabs draw `box-shadow: inset 0 -2px 0 var(--fg-accent)` on a rounded box, so it curls into the corners, and in blue rather than `--border-current` coral ([zoom, dark 390](settings-nav-390.dark.zoom.png)). At 1440 the side list's `inset 3px 0 0` left bar curls at its top and bottom ([zoom, light 1440](settings-nav-1440.light.zoom.png)). The same left bar is on the header drawer's `.nav-list` (shell.css:360). Fix: SettingsLayout.astro:78 and :103, and shell.css:360, should use #71's flat `::after` bar. Draw the bottom bar at 390 in `--border-current`, and the vertical bar inset from the rounded ends, as a border so it survives forced colours. Owner: web-shell.
2. **settings-agents, 390: the revoked row's avatar sits alone on its own line**, with the name, label and text below it. The active row keeps its avatar beside the name ([dark 390](settings-agents.dark.390.png)). Keep the avatar in the first column on every row, and let the name and label wrap beside it. Owner: web-shell.
3. **settings-profile:** "Since 7 d ago" reads as shorthand. Use the Time component's long form ("7 days ago"), with the date in its title. The login's monospace sits a little high against the "Login" label; align it on the baseline. Owner: web-shell. Minor.
