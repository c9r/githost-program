# Decisions (platform-lead)

## 2026-12-09, platform-lead
- Model v1 published (MODEL.md, f2aaff8) and sent to collab, code, ci, search and web leads.
- Workers land directly on githost main after the full gate (battery, test:api, test:web, test), then report the SHA; I review after landing. Why: platform is the critical path and a review queue through me would serialize two workers. The gate protects main, and I read each landed diff.
- Agreed with code-lead: GitHub paths under /api/v3/repos/{o}/{r}/..., router dispatches to stream modules (`routes`).
- Agreed with collab-lead: protection rules live in collab's Repo DO section; can() denies with `protected`, then git.ts calls collab's rules check. Readers may issues:write/pulls:write (comment, open). Index carries pull_request events.
- Agreed with ci-lead: router gets a `ci` downstream queue (push, pull_request envelopes); the consumer is ci's (apps/gateway/src/ci/consumer.ts).
- Agreed with web-lead: web builds profile/org/settings layouts; platform builds /notifications and the token/agent APIs; unread count at /api/v3/notifications/count.

## 2026-12-09, platform-lead: identity page defects (from web-lead, ui-review/0bde80015b21/CRITIQUE.md)
- /agents/<admin> says "No repositories you can see": the Registry's `principals()` lists only grants, and admins have none. Fix when profile data moves to Account DOs and roleOf(): an admin's (or org owner's) repos are all repos, so say "Administrator: all repositories" instead of listing them.
- A quiet agent's page reads "Over the latest 0 events"; with no events it should say there's no activity yet. This is page copy, fixed with the profile pages (web builds the layouts, platform supplies the data).
