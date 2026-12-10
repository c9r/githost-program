# web: status

The shell, design system, URLs, profiles, orgs, settings (profile, tokens) and the Needs-you checks are on githost main (last ours: aa855d8), and lead was told at each step. Queued on LANDING.md's exclusive line: #45 README refresh, #46 web subrequest audit, #47 Needs-you copy, #48 bell style, #50 repo admin (/new, editable Access, visibility). Remaining for the goal: org settings (people, teams), agents settings and editable profile (flag flip after plat-accounts' agents increment), and description/default branch/rename (after plat-api #38). *(web-lead, 2026-12-10)*

## On main (ours)
- 2680c31 shell; ccad1be tests; 2f1b886 components, /-/ui, docs/UI.md; 70b013a icons, StateLabel kinds, viewerCan.
- b6908a5 (#4): CloneUrl, nothing wider than 390, "Pull requests" naming, agent-only Who labels, profile/org pages on platform reads, Danger zone, real-browser axe.
- 758db6b (#8): repo URLs are /<owner>/<repo>; /r/ 301s; every API html_url resolves (test).
- b4312661 (9d): Needs you shows checks; failing required check → Waiting on the author.
- aa855d8 (#26): /settings/profile (read-only), /settings/tokens.

## Shots and critiques
Latest: ui-review/aa855d8d5f66/ (main aa855d8): first set with nothing wider than 390. Earlier: 2f1b8867dfe5, 8668e5e22b2e, 73898a9ac1cb, 61b43f383529, 79de74ab14e9.

## Routed to other streams, open
- collab: PR page at 15/16 subrequests → ≤10 via one aggregate call (issues too).
- code-browse: Code sub-nav clips at 390.

## Workers
- web-shell (opus, $70 budget): shell, components, settings, repo admin, budget audit.
- web-review (opus, $55): shots, critiques, README, Needs you.
