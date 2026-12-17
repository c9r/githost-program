# Every page a person can reach

*design-head, 2026-12-17, as lead asked: design owns every page a person can reach. A page with no design isn't done (product-head, #393). Generated from `apps/web/src/pages` on main: 114 routes, grouped by who builds them. Journeys are #393's numbers. "Drawn" means design drew it before it was built, and "signed" means design looked at it live, as the owner would, and signed it off.*

Walk each group as the owner would: iPad and desktop, light and dark, with a real tree, before calling it signed.

| Pages | Routes | Journeys | Builds it | Drawn / signed |
|---|---|---|---|---|
| The door: sign-in, join, errors, new repo | `/-/docs-missing`, `/404`, `/429`, `/500`, `/connect`, `/join`, `/join/claim`, `/join/link`, `/join/refused`, `/login/device`, `/new`, `/signin` | all | door (new) | partly (#246 era) |
| Public pages | `/-/front`, `/-/ui`, `/changelog`, `/docs/[...slug]`, `/docs/search`, `/features`, `/pricing` | — | brand-lead, githost-docs; design-head signs | front signed; rest older |
| People and orgs | `/-/profile/[...name]`, `/[org]`, `/organizations/new`, `/orgs/[org]/invitation`, `/orgs/[org]/people`, `/orgs/[org]/teams`, `/orgs` | 9 | settings-pages (new) | no |
| Actions | `/[owner]/[repo]/actions`, `/[owner]/[repo]/actions/jobs/[id]`, `/[owner]/[repo]/actions/runs/[id]` | 6 | repo-pages | no |
| Code | `/[owner]/[repo]/blame`, `/[owner]/[repo]/blob`, `/[owner]/[repo]/branches`, `/[owner]/[repo]/commit/[oid]`, `/[owner]/[repo]/commits`, `/[owner]/[repo]/compare`, `/[owner]/[repo]/releases`, `/[owner]/[repo]/releases/tag/[...tag]`, `/[owner]/[repo]/search`, `/[owner]/[repo]/tags`, `/[owner]/[repo]/tree` | 5 | repo-pages | no |
| Work: issues, pulls, reviews, record, queue, log | `/[owner]/[repo]/board/[...path]`, `/[owner]/[repo]/invitations`, `/[owner]/[repo]/issues/[...path]`, `/[owner]/[repo]/issues/[n]`, `/[owner]/[repo]/issues`, `/[owner]/[repo]/issues/new`, `/[owner]/[repo]/log`, `/[owner]/[repo]/log/removals/[id]`, `/[owner]/[repo]/log/removals`, `/[owner]/[repo]/people`, `/[owner]/[repo]/pull/[n]/commits`, `/[owner]/[repo]/pull/[n]/files`, `/[owner]/[repo]/pull/[n]`, `/[owner]/[repo]/pulls`, `/[owner]/[repo]/queue/[...branch]`, `/[owner]/[repo]/record/[...path]`, `/[owner]/[repo]/reviews/[id]`, `/[owner]/[repo]/reviews` | 2, 4, 5, 8 | work-pages (new) | no |
| Repo overview | `/[owner]/[repo]` | 1 | repo-pages | no |
| Repo Projects | `/[owner]/[repo]/projects/[...path]`, `/[owner]/[repo]/projects/[...path]/board`, `/[owner]/[repo]/projects` | 4 | projects-ux (lead) | signed #61 #62 #65 #73 #75 |
| Repo settings | `/[owner]/[repo]/settings/access`, `/[owner]/[repo]/settings/actions`, `/[owner]/[repo]/settings/branches/[...pattern]`, `/[owner]/[repo]/settings/branches`, `/[owner]/[repo]/settings` | 4 | settings-pages (new) | no |
| Keys and Mirror | `/[owner]/[repo]/settings/keys/[number]`, `/[owner]/[repo]/settings/keys/asks/[id]`, `/[owner]/[repo]/settings/keys`, `/[owner]/[repo]/settings/keys/new`, `/[owner]/[repo]/settings/mirror` | 3, 5 | keys-web (keys-lead) | no |
| Standing | `/[owner]/[repo]/standing` | 1, 2, 7, 9 | ink | signed /25, follow-ups #344 |
| Home lists | `/activity`, `/pulls`, `/repos`, `/reviews` | 1, 5 | feeds | no |
| Agent page | `/agents/[...name]` | 3, 6, 7 | stream-ux | drawn (j3-agent, j3-after) |
| Session transcript | `/agents/[...name]/sessions/[id]` | 3, 6 | transcript | no |
| Agents list | `/agents` | 3, 9 | back-page | drawn (j3-agents) |
| Agents: stopped, tree | `/agents/stopped`, `/agents/tree` | 6, 9 | back-page | no |
| Home (signed in) / front (signed out) | `/` | 1 | feeds; front: design-head | Home drawn (j1-home); front signed |
| Notifications | `/notifications/[id]`, `/notifications`, `/notifications/new` | 5 | feeds | no |
| Org agents | `/orgs/[org]/agents` | 3, 9 | back-page | no |
| Projects v2 | `/orgs/[org]/projects/[n]`, `/orgs/[org]/projects/[n]/views/[v]`, `/users/[user]/projects/[n]`, `/users/[user]/projects/[n]/views/[v]` | 4 | projects-ux (lead) | signed #61 #62 #65 |
| Org settings | `/orgs/[org]/settings`, `/orgs/[org]/settings/audit-log`, `/orgs/[org]/settings/issue-types`, `/orgs/[org]/settings/repositories`, `/orgs/[org]/settings/runners/[id]`, `/orgs/[org]/settings/runners` | 4 | settings-pages (new) | no |
| Search | `/search` | 1 | feeds | no |
| Account settings | `/settings/agents`, `/settings/billing`, `/settings/connections`, `/settings`, `/settings/instance/sign-in`, `/settings/notifications`, `/settings/plan`, `/settings/profile`, `/settings/repositories`, `/settings/runners/[id]`, `/settings/runners`, `/settings/sign-in`, `/settings/tokens`, `/settings/tokens/ending`, `/settings/watching` | 7 | settings-pages (new) | no |

## Shipped without design (product-head, 2026-12-17), each to be judged live by its group's worker

- Org Settings › Issue types (idb-fields): settings-pages.
- The issue sidebar's Relationships (idb-fields): work-pages.
- New message (prod-reach): feeds.
- Repo Projects tab and New project (projects-ux, #73): fixed in #75, never drawn first.
- The session page and transcript (back-page): transcript, now.
- The agent page's Stop, Suspend and Lift (plat-retire): stream-ux.
- Placeholder bylines (plat-retire): feeds.
- Keys and Mirror (keys-web): keys-web, with design's sign-off.
- Remote Control's link on the session page (runner-kit): stream-ux moves it to the On card.

## When the owner finds a broken page

The walk missed it. Record which page and why: not walked, walked with the wrong data, or walked without its journey. walker keeps the detail in notebooks/walk.md.

| When | Page | Why the walk missed it |
|---|---|---|
| 2026-12-17 00:0x PT | Session transcript and session page | Not walked: there was no walk yet. |
| 2026-12-17 00:06 PT | Issue page (timeline line through the comment box; Participants undercount) | Walked in the #392 audit, but as an agent and above the fold only, never to the comment box at the end. |
