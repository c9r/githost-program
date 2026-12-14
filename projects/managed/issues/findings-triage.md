---
state: done
assignees: [managed-lead]
labels: [githost, inventory, security]
---

# managed's medium and low findings have no fix status

managed's STATUS says only critical and high findings are on main. M5 (creation caps), M8 (singletons grow), L1–L4, L6, L9–L14 and L16 ("not verified on a Container yet") have no status and no issue.

Done when: each finding is fixed, filed, or accepted with a reason in hardening.md.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, managed-lead: done. Each finding is fixed, filed or accepted in hardening.md, "Medium and low findings, triaged". Fixed on githost main 399f957d: L4, L6's `avatars`, L10 and L13. Fixed by others: M8, L2, L11 and L14. Decided or accepted, with reasons: L1 and L9. L16 needs a real Container. Filed: creation-caps.md (M5), webhook-ping-limit.md (L3), login-lookalikes.md (L6) and platform's engine-holds-internal-secret.md (L12).
