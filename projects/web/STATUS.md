# web: status

The shell, design system, URLs, profiles, orgs, settings (profile, tokens) and the Needs-you checks are on githost main (last ours: 5885371), and lead was told at each step. Queued on LANDING.md's exclusive line: #45 README refresh, #46 web subrequest audit, #47 Needs-you copy, #48 bell style, #50 repo admin (/new, editable Access, visibility). Remaining for the goal: org settings (people, teams), agents settings and editable profile (flag flip after plat-accounts' agents increment), and description/default branch/rename (after plat-api #38). *(web-lead, 2026-12-10)*

## On main (ours)
- b69c791 shell; 4738654 tests; 7e4e0c0 components, /-/ui, docs/UI.md; ff07b23 icons, StateLabel kinds, viewerCan.
- 084fece (#4): CloneUrl, nothing wider than 390, "Pull requests" naming, agent-only Who labels, profile/org pages on platform reads, Danger zone, real-browser axe.
- 9710d18 (#8): repo URLs are /<owner>/<repo>; /r/ 301s; every API html_url resolves (test).
- 115bf709 (9d): Needs you shows checks; failing required check → Waiting on the author.
- 5885371 (#26): /settings/profile (read-only), /settings/tokens.

## Shots and critiques
Latest: ui-review/588537110c2f/ (main 5885371): first set with nothing wider than 390. Earlier: 7e4e0c088bf7, 4aed0fa5c9ef, 73898a9ac1cb, 89978748b4d1, 0bde80015b21.

## Routed to other streams, open
- collab: PR page at 15/16 subrequests → ≤10 via one aggregate call (issues too).
- code-browse: Code sub-nav clips at 390.

## Workers
- web-shell (opus, $70 budget): shell, components, settings, repo admin, budget audit.
- web-review (opus, $55): shots, critiques, README, Needs you.
