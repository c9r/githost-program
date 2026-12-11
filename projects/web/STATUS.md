# web: status

Web's goal is met on githost main, as lead confirmed on 2026-12-10 after 0f8c5ef: shell, repo header and tabs, profiles, orgs, settings (profile, tokens, agents), /-/ui and docs/UI.md, the subrequest audit, every landing shot and critiqued. Since then #70 (c8989e5), #72 (f9ed959, 2x state crops) and #75 (fb55836, settings nav and drawer on the flat bar, agent rows on a grid) landed, and web-shell is retired. Then web-review landed #80 README shots (98449ad), #81 commits pusher column (0d9d566), #82 pressed buttons plus a Space-press contrast test (7f703d3), and #86 agent rows with repos_count/pushed_at (5ed1296). Lead (2026-12-10): PR page subrequests are done (15 → 9, 26d8d87) and the Code sub-nav fade at 390 landed with #55. Org agents landed at 8a883cc (#92): /orgs/:org/agents on a shared AgentsPanel, e2e owner/member/outsider, budget 4/4, shots ui-review/8a883ccbb4a1/. Last row: the global nav marks Agents current on org pages (web-review). *(web-lead, 2026-12-10)*

## On main (ours)
- 2680c31 shell; ccad1be tests; 2f1b886 components, /-/ui, docs/UI.md; 70b013a icons, StateLabel kinds, viewerCan.
- b6908a5 (#4): CloneUrl, 390, naming, agent-only Who, profiles and orgs, Danger zone, real-browser axe.
- 758db6b (#8): /<owner>/<repo> URLs; /r/ 301s; html_urls resolve.
- b4312661 (9d) and 218f8ee (#47): Needs you shows checks; copy uses "pull request".
- aa855d8 (#26): settings profile and tokens. b17e9f3 (#46): web subrequest audit (tests/web/budget.mjs).
- 35697bf (#48), a46990e (#71): one flat current-item bar (owner's report).
- f2c1891 (#50): /new, editable Access with ref limits, visibility. 8d8e776 (#52): org settings. 18df72b (#57): description, default branch. 0f8c5ef (#31): /settings/agents, editable profile.
- 98449ad (#80) README; 0d9d566 (#81) commits pusher column; 7f703d3 (#82) pressed state; 5ed1296 (#86) agent rows: N repositories · last push / never pushed.
- c8989e5 (#70): gate dirs ignored. f9ed959 (#72): 2x state crops in ui-shots. fb55836 (#75): settings nav and drawer flat; agent rows on a grid.
- ff28b7b (#45): README screenshots.

## Open
- Rename: waits on platform.
- Global nav aria-current on org/profile pages: web-review, small row.

## Shots
Latest: ui-review/7f703d382d93/ (commits) and 7f703d382d93-dirty/ (agents rows),  for #75 (27dd311, 63da41f states), 0f8c5ef6747d/ (settings), 70f37676577e/ (underline before/after), aa855d8d5f66/ (main aa855d8). The CHECKLIST now has §13 States; ui-shots makes 2× state crops (web-review proposal/7, queued).

## Workers
- web-shell: retired after #75; handover in notebooks/shell.md (ad00da6).
- web-review ($85, ~$28 left): the aria-current row; then reviews of later landings.
