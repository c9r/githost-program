# web: status

The design system and shell are on githost main and were reported usable to lead (b69c791 shell, 4738654 tests, 7e4e0c0 components + /-/ui + docs/UI.md, ff07b23 icons + StateLabel kinds + viewerCan; shots and critique ui-review/7e4e0c088bf7/). In the gate: web-shell bc9981e (CloneUrl, 390 overflow, "Pull requests" naming, outlined Approve, .markdown). Next: web-shell's profile/org/settings layouts (local wip), and web-review's Needs-you landing plus a new set. Other streams build on docs/UI.md: collab-web (issues, PRs), ci-gateway (Actions), code-browse (Code tab: files+README default, agreed layout), search.

- **Latest critiques:** ui-review/0bde80015b21/CRITIQUE.md, ui-review/89978748b4d1/CRITIQUE.md.
- **Open, ours:** /repos is 554 px wide at 390; REF/message truncation hides what differs; repo tabs clip at 390 (all wait on web-shell). "Needs you" lists reviews waiting on the author as awaiting a verdict (web-review is fixing it), and the merge-banner `?done=` shot.
- **Routed:** code-lead (commits select, blob header, merge provenance, overview overflow after the shell lands), collab-lead (merge "unknown", closed-review states, waiting-on signal), platform-lead (admin repo list; the profile page shows "No activity yet").
- **Agreed:** platform's routes (/<login>, /orgs/…, /settings/…, /notifications) and unread count GET /api/v3/notifications/count. Web builds the profile, org and settings layouts; platform builds /notifications. search-gateway's header search form gets folded into the shell.
