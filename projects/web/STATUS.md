# web: status

Web's goal is met on githost main, as lead confirmed on 2026-12-10 after e7f105f: shell, repo header and tabs, profiles, orgs, settings (profile, tokens, agents), /-/ui and docs/UI.md, the subrequest audit, every landing shot and critiqued. Since then #70 (0810007), #72 (42a25f8, 2x state crops) and #75 (3bbaac8, settings nav and drawer on the flat bar, agent rows on a grid) landed, and web-shell is retired. Then web-review landed #80 README shots (3d128c2), #81 commits pusher column (771a841), #82 pressed buttons plus a Space-press contrast test (b71cf9c), and #86 agent rows with repos_count/pushed_at (df41e62). Lead (2026-12-10): PR page subrequests are done (15 → 9, dcef612) and the Code sub-nav fade at 390 landed with #55. Org agents landed at 9bf81d0 (#92): /orgs/:org/agents on a shared AgentsPanel, e2e owner/member/outsider, budget 4/4, shots ui-review/9bf81d073690/. Last row: the global nav marks Agents current on org pages (web-review). *(web-lead, 2026-12-10)*

## On main (ours)
- b69c791 shell; 4738654 tests; 7e4e0c0 components, /-/ui, docs/UI.md; ff07b23 icons, StateLabel kinds, viewerCan.
- 084fece (#4): CloneUrl, 390, naming, agent-only Who, profiles and orgs, Danger zone, real-browser axe.
- 9710d18 (#8): /<owner>/<repo> URLs; /r/ 301s; html_urls resolve.
- 115bf709 (9d) and f4635b2 (#47): Needs you shows checks; copy uses "pull request".
- 5885371 (#26): settings profile and tokens. ce45c08 (#46): web subrequest audit (tests/web/budget.mjs).
- f0e88a2 (#48), b00dbf4 (#71): one flat current-item bar (owner's report).
- 741a855 (#50): /new, editable Access with ref limits, visibility. 27f3e6d (#52): org settings. 4aabb3e (#57): description, default branch. e7f105f (#31): /settings/agents, editable profile.
- 3d128c2 (#80) README; 771a841 (#81) commits pusher column; b71cf9c (#82) pressed state; df41e62 (#86) agent rows: N repositories · last push / never pushed.
- 0810007 (#70): gate dirs ignored. 42a25f8 (#72): 2x state crops in ui-shots. 3bbaac8 (#75): settings nav and drawer flat; agent rows on a grid.
- 3e621cf (#45): README screenshots.

## Open
- Rename: waits on platform.
- Global nav aria-current on org/profile pages: web-review, small row.

## Shots
Latest: ui-review/b71cf9cb804f/ (commits) and b71cf9cb804f-dirty/ (agents rows),  for #75 (cfc0e63, d5cab33 states), e7f105f9bc68/ (settings), 7ed2818f1d91/ (underline before/after), 588537110c2f/ (main 5885371). The CHECKLIST now has §13 States; ui-shots makes 2× state crops (web-review proposal/7, queued).

## Workers
- web-shell: retired after #75; handover in notebooks/shell.md (a3a2f7c).
- web-review ($85, ~$28 left): the aria-current row; then reviews of later landings.
