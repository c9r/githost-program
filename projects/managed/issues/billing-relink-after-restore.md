---
state: todo
assignees: [managed-lead]
labels: [billing, backup]
---

# A paying account's billing isn't linked after a restore onto another instance

The `billing` row and subscriptions are keyed by accountId, and Stripe's metadata points at that id. A restore onto another instance gives accounts new ids, so Stripe's later webhooks (a cancellation, a failed payment) find nothing there. The plan itself is restored, so the customer keeps it; an administrator reconciles against Stripe's dashboard until billing is linked again. PITR and same-instance restores keep ids and aren't affected. Deferred, not before launch: it's a disaster path, and the gap is documented in BACKUP.md and the CHANGELOG. The reasoning is in projects/managed/notebooks/stripe.md, "Billing across a restore onto another instance".

Done when: a restore onto another instance keeps a paying account's Stripe events reaching it, through an export of {customerId, subscriptions} per account (no secrets) and an admin route that records the customer under the new id and rewrites Stripe's metadata to it, covered by a stripe-mock test.

## Notes

- 2026-12-13, managed-lead: filed from the stripe notebook; found by sh-durability on 12-12.
