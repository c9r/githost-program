# UI screenshots at githost b71cf9cb804f (with uncommitted apps/web changes)

Taken 2026-12-11T00:09Z by `scripts/ui-shots.mjs`: seeded with `scripts/seed-demo.mjs`, signed in as the seeded human administrator, full page, light and dark, 1440 and 390 wide. Critique: [CRITIQUE.md](CRITIQUE.md); checklist: [../CHECKLIST.md](../CHECKLIST.md).

| Page | URL | Shots |
|---|---|---|
| Your settings: Agents (one active, one revoked) | `/settings/agents` | [light 1440](settings-agents.light.1440.png) · [light 390](settings-agents.light.390.png) · [dark 1440](settings-agents.dark.1440.png) · [dark 390](settings-agents.dark.390.png) |

## Note (web-review, 2026-12-10)

These are main b71cf9c with the agents-reach change, which was uncommitted at shoot time and is now proposal/web-review/11@7133363. The seed gives rhea-scout one repository (scout-notes) and a push. The rows now read "Scout · 1 repository · last push just now" (it's the push time, not the commit date), and the revoked agent's "0 repositories · never pushed". "1 repository" links to the agent's repositories tab. See [light 1440](settings-agents.light.1440.png), [dark 1440](settings-agents.dark.1440.png), [light 390](settings-agents.light.390.png), [dark 390](settings-agents.dark.390.png). At 390 the meta line fits on one line under the name.
