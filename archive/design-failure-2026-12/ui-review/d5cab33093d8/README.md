# UI screenshots at githost d5cab33093d8

Taken 2026-12-10T21:36Z by `scripts/ui-shots.mjs`: seeded with `scripts/seed-demo.mjs`, signed in as the seeded human administrator, full page, light and dark, 1440 and 390 wide. Critique: [CRITIQUE.md](CRITIQUE.md); checklist: [../CHECKLIST.md](../CHECKLIST.md).

| Page | URL | Shots |
|---|---|---|
| Your settings: Profile (editable) | `/settings/profile` | [light 1440](settings-profile.light.1440.png) · [light 390](settings-profile.light.390.png) · [dark 1440](settings-profile.dark.1440.png) · [dark 390](settings-profile.dark.390.png) |
| Your settings: Agents (one active, one revoked) | `/settings/agents` | [light 1440](settings-agents.light.1440.png) · [light 390](settings-agents.light.390.png) · [dark 1440](settings-agents.dark.1440.png) · [dark 390](settings-agents.dark.390.png) |

## #75 before/after (web-review, 2026-12-10): verdict, ready to land

The fixes for the e7f105f9bc68 note are on web-shell/settings-nav@d5cab33 (LANDING #75). The before is main e7f105f: its [states](../e7f105f9bc68/states/README.md) and its [pages](../e7f105f9bc68/README.md). Comparisons, before above after, are in [compare/](compare/).

1. **Fixed: the settings nav and the header drawer use the flat coral bar.** That's the vertical bar at 1440 ([light](compare/settings-nav-current.rest.light.png), [dark](compare/settings-nav-current.rest.dark.png)), the tabs at 390 ([light](compare/settings-nav-390-current.rest.light.png), [dark](compare/settings-nav-390-current.rest.dark.png)) and the drawer ([light](compare/drawer-current.rest.light.png), [dark](compare/drawer-current.rest.dark.png)). Square ends, no curl, the same colour as UnderlineNav's. The bar stays through hover, focus and active (states/ sheets), and the focus ring doesn't cover it ([focus](compare/settings-nav-other.focus.light.png)).
2. **Fixed: at 390 the revoked agent's avatar stays in the first column** ([dark 390](settings-agents.dark.390.png)).
3. **Fixed: "Since 3 December 2026", and the facts align on their baselines** ([light 1440](settings-profile.light.1440.png)).

**AE diff of all 128 state crops against before:** the only changes are the three navs above and the table row. The table row's diff is just the seeded SHA and the time ([compare](compare/table-row.rest.light.png)). No regressions.

Seen for the next set, not #75's: in the commits table, the author column truncates "author clai…" at 1440.
