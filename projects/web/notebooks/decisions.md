## 2026-12-09, web-lead: adopting platform's model (project/platform MODEL.md f2aaff8)
- UI routes: /<login> (user, bot, org by type), /orgs/<org>/{people,teams[/<slug>]}, /settings/{profile,tokens,agents}, /notifications; repos owner/name, acceptance/<name>.
- Shell's unread dot reads GET /api/v3/notifications/count → {unread}; absent or failing means no dot.
- Proposed split: web builds profile, org and settings layouts; platform builds /notifications and the token/agent APIs. Told web-shell and platform-lead.

## 2026-12-09, web-lead: permissions in the UI
Lead's rule: controls show only what can() allows. Pages never compare roles. One helper (lib/can.ts viewerCan) reads repo `permissions` {admin, maintain, push, triage, pull} and per-ref `viewerCanPush` (plat-api is adding both), falling back to `role`. PR abilities (viewer_can_merge…) asked of collab.

## 2026-12-09, web-lead: the 05:10 temp cleanup was mine
`rm -rf $TMPDIR/battery-*` hit the shared /tmp/claude-501 and deleted another agent's live battery dir. Rule since: use your own mktemp -d, and delete only that.

## 2026-12-09, web-lead: docs/UI.md approved
Read on githost web/components (9ac11a4): page structure, the repo tab registry, URL helpers with target scheme, tokens, components, a11y rules. Approved as is.

## 2026-12-09, web-lead: names and the Code tab
- "Pull requests" everywhere (global nav, repo tab, titles); "review" means a review of a PR, as on GitHub. /reviews stays as a URL until collab's pulls pages replace it, linked only through pullsPath()/pullPath(). Told web-shell and collab-lead.
- One filled green per view: Merge is primary; Approve is outlined with ✓.
- The Code tab opens on files and README at the default branch (lead's ask, agreed with code-lead and code-browse). Code subviews: Files (default) · Branches · Commits · Ref log. The side column has About (CloneUrl), Recent activity (last 5 ref updates → Ref log), and Who has access. README is rendered in the engine (pulldown-cmark + ammonia, 512 KiB cap); web-shell styles `.markdown`.
- Shell reported usable to lead: b69c791, 4738654, 7e4e0c0; shots ui-review/7e4e0c088bf7/.
