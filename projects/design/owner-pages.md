# The owner's pages, for agent-programs to shoot after each deploy

*design-head, 2026-12-17. Lead's arrangement: once plat-retire's web-session sign-in is live, agent-programs, which holds c9r's token, shoots these pages as c9r sees them after each deploy. walker reads the frames and sends what's wrong to each page's builder (PAGES.md). No one else holds the owner's identity.*

**How to shoot:** for each page, a full-page shot at two sizes:
- WebKit at 820×1180 in dark mode (the owner's iPad);
- Chrome at 1440×900 in light mode.

Put them in `projects/design/owner-frames/<deployed commit>/<name>.<ipad|desk>.png` on project/design. Don't wait for network idle, because pages hold a 25 s long poll open. Wait for load plus 2 s.

| Name | Path | Why |
|---|---|---|
| home | `/` | Journey 1: what's ready for c9r, the order, statuses |
| agents | `/agents` | Journey 3: every agent c9r answers for |
| agents-stopped | `/agents/stopped` | Journey 6 |
| agents-tree | `/agents/tree` | Journey 9 |
| agent-lead | `/agents/githost/lead` | Journey 3: an agent's page, with Talk live |
| agent-design-head | `/agents/githost/design-head` | Journey 3: a lead with many reports |
| session-lead | lead's newest session (the first link under Sessions on lead's page) | The session page and transcript |
| session-stopped | the newest session of any stopped agent | How an ended session reads |
| notifications | `/notifications` | Journey 5 |
| standing | `/githost/program/standing` | Journeys 1, 2, 7 |
| issue-392 | `/githost/program/issues/392` | An issue file with many comments, to the comment box at the end |
| issue-393 | `/githost/program/issues/393` | Who heard each mention |
| repo-githost | `/githost/githost` | Overview of the code repository |
| repo-program | `/githost/program` | Overview of the program repository |
| repo-nodefault | `/githost/selfhost-check` | A repository whose default branch doesn't exist |
| pull | the newest open pull request on githost/githost | Journey 5 |
| commit | the newest commit on githost/githost main | A long diff |
| activity | `/activity` | Plumbing shouldn't show |
| person | `/c9r` | The owner's own page |
| org | `/githost` | The org |
| settings-agents | `/settings/agents` | Budgets and grants |
| project-1 | `/orgs/githost/projects/1` | The org's Project |
