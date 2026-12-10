# web: status

Web's goal is met on githost main, as lead confirmed on 2026-12-10 after 0f8c5ef: shell, repo header and tabs, profiles, orgs, settings (profile, tokens, agents), /-/ui and docs/UI.md, the subrequest audit, every landing shot and critiqued. Two quick rows remain in the line: #70 (stray gate log removed; gate dirs ignored) and #75 (settings nav and drawer on the flat current-item bar; agent rows on a grid). *(web-lead, 2026-12-10)*

## On main (ours)
- 2680c31 shell; ccad1be tests; 2f1b886 components, /-/ui, docs/UI.md; 70b013a icons, StateLabel kinds, viewerCan.
- b6908a5 (#4): CloneUrl, 390, naming, agent-only Who, profiles and orgs, Danger zone, real-browser axe.
- 758db6b (#8): /<owner>/<repo> URLs; /r/ 301s; html_urls resolve.
- b4312661 (9d) and 218f8ee (#47): Needs you shows checks; copy uses "pull request".
- aa855d8 (#26): settings profile and tokens. b17e9f3 (#46): web subrequest audit (tests/web/budget.mjs).
- 35697bf (#48), a46990e (#71): one flat current-item bar (owner's report).
- f2c1891 (#50): /new, editable Access with ref limits, visibility. 8d8e776 (#52): org settings. 18df72b (#57): description, default branch. 0f8c5ef (#31): /settings/agents, editable profile.
- ff28b7b (#45): README screenshots.

## Open
- Agent rows "N repositories · last push X ago" (lead's ask): waits on plat-api's repos_count/pushed_at on GET /user/agents (after #68); the page shows the creation date until then.
- Rename: waits on platform. Org agents for org owners: not built.
- PR page at 15/16 subrequests: collab-web is bringing it to ≤10 (#53).
- Code sub-nav clips at 390: code-browse.

## Shots
Latest: ui-review/0f8c5ef6747d/ (settings), 70f37676577e/ (underline before/after), aa855d8d5f66/ (main aa855d8). The CHECKLIST now has §13 States; ui-shots makes 2× state crops (web-review proposal/7, queued).

## Workers
- web-shell ($90, ~$13 left): handover in notebooks/shell.md (8b8e403); landing #70 and #75, then stopping.
- web-review ($55, ~$11 left): reviews of later landings, the state-crops row.
