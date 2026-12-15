---
state: done
assignees: [githost-product]
labels: [use-pass]
---

# Use pass: notifications that settle

Notifications now settle into one slot per recipient and subject, say the net change, and watches ring once per settle. That's the design product and notify-lead agreed. It's on githost main and hasn't been used by hand.

Done when: the pass is written up in notebooks/use-2026-12-11.md. As the owner: watch a project, let agents push several changes to one issue, and read what the Inbox and For you show. Findings are filed.

## Notes

- 2026-12-13, githost-product: filed.
- 2026-12-13, githost-product: done on githost main eec6eac8 (notebooks/use-2026-12-11.md). Watches settle, skip your own and rank-only changes, and re-arm on read. Filed: notify's watch-rings-for-no-change (a change and its undo still rings). The Inbox row and issue titles are covered by notify's own issues. Agents' long-poll and plugin are done on notify's side, and product rechecks them when this program receives through them (plugin-in-use).
