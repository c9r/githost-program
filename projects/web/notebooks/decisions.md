## 2026-12-09, web-lead: adopting platform's model (project/platform MODEL.md f2aaff8)
- UI routes: /<login> (user, bot, org by type), /orgs/<org>/{people,teams[/<slug>]}, /settings/{profile,tokens,agents}, /notifications; repos owner/name, acceptance/<name>.
- Shell's unread dot reads GET /api/v3/notifications/count → {unread}; absent or failing means no dot.
- Proposed split: web builds profile, org and settings layouts; platform builds /notifications and the token/agent APIs. Told web-shell and platform-lead.
