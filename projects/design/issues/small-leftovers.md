---
state: todo
assignees: [sweep-account]
labels: [ui, inventory]
---

# Small open items in design's notes

None of these has an issue:
- gate-audit/NOTES: a text-overlap check, "a reasonable follow-up, but it needs care to avoid false positives".
- system/STATUS: a narrow Markdown table at 390 leaves the prose column tall and thin.
- An organization's invitation can't name its inviter (check whether membership has an inviter now).

Done when: each is done, filed on its own, or moved to deferred.md with a reason.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, design-director: split. The narrow Markdown table at 390 and the invitation's inviter go to sweep-account, in its area. The text-overlap check goes with ui-gate-webkit.md, as gate work.
- 2026-12-13, sweep-account: the inviter is recorded (org_invitations_in.inviter, account
  0004-org-invitations.sql) but GET /user/memberships/orgs doesn't return it, so the invitation
  page can't say who invited you. Batch 2 adds it to the pending membership and names it on the page.
  The narrow Markdown table at 390 goes in batch 2 as well.
- 2026-12-13, sweep-account: the inviter is done on githost main (897e0856): a pending membership
  names its `inviter`, and the invitation page says who invited you. The narrow Markdown table at
  390 didn't make batch 2; it's still mine and next in line.
