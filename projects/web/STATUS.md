# web: status

The shell's first step is on githost main (2680c31), and the web unit tests are repaired (ccad1be). The components landing (components, /-/ui, docs/UI.md; approved by web-lead on githost branch web/components) passed the full gate and lands now that platform's authorize()+can() is in (729655f). Then web-review lands the Needs-you fix and shoots main for lead. Next for web-shell: profile, org and settings layouts; permission gating via lib/can.ts.

- **Latest critiques:** ui-review/79de74ab14e9/CRITIQUE.md, ui-review/61b43f383529/CRITIQUE.md.
- **Open, ours:** /repos is 554 px wide at 390; REF/message truncation hides what differs; repo tabs clip at 390 (all wait on web-shell). "Needs you" lists reviews waiting on the author as awaiting a verdict (web-review is fixing it), and the merge-banner `?done=` shot.
- **Routed:** code-lead (commits select, blob header, merge provenance, overview overflow after the shell lands), collab-lead (merge "unknown", closed-review states, waiting-on signal), platform-lead (admin repo list; the profile page shows "No activity yet").
- **Agreed:** platform's routes (/<login>, /orgs/…, /settings/…, /notifications) and unread count GET /api/v3/notifications/count. Web builds the profile, org and settings layouts; platform builds /notifications. search-gateway's header search form gets folded into the shell.
