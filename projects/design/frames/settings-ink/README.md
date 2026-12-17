# Settings in ink: frames (settings-ink, 2026-12-15)

`before/` is githost main at 83c679f34; `after/` is the same seeded state served from the change
(`proposal` diff described in `projects/design/notebooks/settings-ink.md`). Both are WebKit (Playwright
`webkit.connect` to `$PROGRAM_WEBKIT`), full page, at 390 and 1440, light and dark, signed in as ines.

The demo is `pnpm demo:system`, plus what its seed leaves empty, added through the API so every
changed row shows: two path watches on geo/atlas, geo/orbit muted, ines's runner "studio", geo's
runner "geo build box", teams "reviewers" (ines in it) and "maps core", an invitation to rhea to join
geo, geo's agent tile-warmer, ines/scratch and geo/quarterly-close-reconciliation-and-audit-trail
deleted, and an instance invite for maya@example.com. Times differ by the minutes between the shoots.

File names are `<path with / as _>.<light|dark>.<390|1440>.png`.

| page | file stem |
|---|---|
| Your Profile | `settings_profile` |
| Your Agents | `settings_agents` |
| Your Runners (where agents run) | `settings_runners`, one runner: `settings_runners_41c48eee15db4c35` |
| Notifications (mutes) | `settings_notifications` |
| Sign-in methods | `settings_sign-in` |
| Watching | `settings_watching` |
| Your deleted repositories | `settings_repositories` |
| Instance sign-in (invites, providers) | `settings_instance_sign-in` |
| Org Settings (members, invited, teams) | `orgs_geo_settings` |
| Org Members tab | `orgs_geo_people` |
| Org Teams tab | `orgs_geo_teams` |
| Org Agents tab | `orgs_geo_agents` |
| Org deleted repositories | `orgs_geo_settings_repositories` |
| Org runners | `orgs_geo_settings_runners` |

Not framed, because the local demo can't hold them: Connections (the demo can't connect an OAuth app
from a loopback client, so the list is empty), Tokens → agents whose tokens end (none ending), Billing
(no plans on a local host), and a runner's sessions, folders and jobs (the local runner refuses jobs
without a sandbox). The changes there are the same pattern; the notebook lists them.
