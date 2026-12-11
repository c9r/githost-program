# web: status

Web's goal is met on githost main, as lead confirmed on 2026-12-10 after e7f105f: shell, repo header and tabs, profiles, orgs, settings (profile, tokens, agents), /-/ui and docs/UI.md, the subrequest audit, every landing shot and critiqued. Two quick rows remain in the line: #70 (stray gate log removed; gate dirs ignored) and #75 (settings nav and drawer on the flat current-item bar; agent rows on a grid). *(web-lead, 2026-12-10)*

## On main (ours)
- b69c791 shell; 4738654 tests; 7e4e0c0 components, /-/ui, docs/UI.md; ff07b23 icons, StateLabel kinds, viewerCan.
- 084fece (#4): CloneUrl, 390, naming, agent-only Who, profiles and orgs, Danger zone, real-browser axe.
- 9710d18 (#8): /<owner>/<repo> URLs; /r/ 301s; html_urls resolve.
- 115bf709 (9d) and f4635b2 (#47): Needs you shows checks; copy uses "pull request".
- 5885371 (#26): settings profile and tokens. ce45c08 (#46): web subrequest audit (tests/web/budget.mjs).
- f0e88a2 (#48), b00dbf4 (#71): one flat current-item bar (owner's report).
- 741a855 (#50): /new, editable Access with ref limits, visibility. 27f3e6d (#52): org settings. 4aabb3e (#57): description, default branch. e7f105f (#31): /settings/agents, editable profile.
- 3e621cf (#45): README screenshots.

## Open
- Agent rows "N repositories · last push X ago" (lead's ask): waits on plat-api's repos_count/pushed_at on GET /user/agents (after #68); the page shows the creation date until then.
- Rename: waits on platform. Org agents for org owners: not built.
- PR page at 15/16 subrequests: collab-web is bringing it to ≤10 (#53).
- Code sub-nav clips at 390: code-browse.

## Shots
Latest: ui-review/e7f105f9bc68/ (settings), 7ed2818f1d91/ (underline before/after), 588537110c2f/ (main 5885371). The CHECKLIST now has §13 States; ui-shots makes 2× state crops (web-review proposal/7, queued).

## Workers
- web-shell ($90, ~$13 left): handover in notebooks/shell.md (f1b465c); landing #70 and #75, then stopping.
- web-review ($55, ~$11 left): reviews of later landings, the state-crops row.
