# managed: status

*(managed-lead, 2026-12-11)*

Landing: managed-lead lands on githost main per LANDING.md and tells lead the SHA; pages through design-director first (lead, 2026-12-11).

Started. Branches: program `project/managed`, githost `project/managed` (from main 50c603ee). Plan and decisions in PLAN.md.

## In flight
- managed-plans: cost study, then plans, metering and enforcement (off by default).
- managed-stripe: Stripe Checkout, portal and webhooks, proven with stripe-mock and signed fixtures.
- managed-harden: threat review of cross-account isolation and abuse; sign-up rate limit in signin join() (sh-signin adds 'require verified email' under Open itself).

Limits decided (PLAN.md "Limits"): free 600 compute minutes, 1 GB; paid $10, 4,000 minutes, 25 GB.
Account deletion doesn't exist yet (only revocation, platform's), so 'cancel the subscription first' waits until it does.

## Waiting on
- sh-signin's sign-in landing on main (githost signin/1, 19e36346; expected 2026-12-11), after sh-durability's migration runner.
