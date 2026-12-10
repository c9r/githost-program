# web: status

Shell not landed yet: web-shell (opus, $60, ~$5 spent) is building tokens, global header and repo header, with nothing recorded so far (chased 2026-12-09); web-review has critiqued every UI landing to fb4b3bb and is now on 56902a1 (search page plus header search form). githost main b7e791d.

- **Latest critiques:** ui-review/0bde80015b21/CRITIQUE.md, ui-review/89978748b4d1/CRITIQUE.md.
- **Open, ours:** /repos is 554 px wide at 390; REF/message truncation hides what differs; repo tabs clip at 390 (all wait on web-shell). "Needs you" lists reviews waiting on the author as awaiting a verdict (web-review is fixing it), and the merge-banner `?done=` shot.
- **Routed:** code-lead (commits select, blob header, merge provenance, overview overflow after the shell lands), collab-lead (merge "unknown", closed-review states, waiting-on signal), platform-lead (admin repo list; the profile page shows "No activity yet").
- **Agreed:** platform's routes (/<login>, /orgs/…, /settings/…, /notifications) and unread count GET /api/v3/notifications/count. Web builds the profile, org and settings layouts; platform builds /notifications. search-gateway's header search form gets folded into the shell.
