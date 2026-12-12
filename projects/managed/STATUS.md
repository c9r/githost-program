# managed: status

*(managed-lead, 2026-12-11)*

Landing: managed-lead lands on githost main per LANDING.md and tells lead the SHA; pages through design-director first (lead, 2026-12-11).

Started. Branches: program `project/managed`, githost `project/managed` (from main 50c603ee). Plan and decisions in PLAN.md.

## In flight
- managed-front: the public front page, the same on every instance, pricing only with plans; composed with design-director.
- managed-plans: cost study, then plans, metering and enforcement (off by default).
- managed-stripe: Stripe Checkout, portal and webhooks, proven with stripe-mock and signed fixtures.
- managed-harden: threat review of cross-account isolation and abuse; sign-up rate limit in signin join() (sh-signin adds 'require verified email' under Open itself).

Limits decided (PLAN.md "Limits", revised after the owner's view): free 500 CI minutes, 1 GB; paid $10, 3,000 CI minutes, 25 GB; pushes never charged for time.
Account deletion doesn't exist yet (only revocation, platform's), so 'cancel the subscription first' waits until it does.

## Waiting on
- sh-signin's sign-in landing on main (githost signin/1, 19e36346; expected 2026-12-11), after sh-durability's migration runner.

## Security: CI runner holds the master secret (found 2026-12-11 by managed-harden, on main 50c603ee)
A CI job could likely read INTERNAL_SECRET: it's in the runner's environment, the sandbox silently fell back to none, and /internal is routed publicly. The fix is managed-harden's first landing, for everyone:
- a per-dispatch, repo-scoped, expiring, masked token replaces the secret in the runner;
- every runner fails closed without its sandbox;
- production doesn't route /internal publicly;
- a test job tries /proc, inherited file descriptors, the runner's endpoints and /internal/packs, and each is refused.
platform-lead reads the diff before it lands (lead's ask). Then selfhost-lead's docs/SELFHOST.md tells operators to rotate INTERNAL_SECRET.

## 2026-12-11, later
- No "managed mode" (owner via lead): one product, and the plans block is the only switch. See PLAN.md.
- selfhost's migration runner is on main (githost 94e1da76). githost project/managed is fast-forwarded to it, and every branch moves its tables into src/migrate.ts's lists.
- Reviewed so far: managed/plans 6266b688 (push path; rework under way for the new limits, the limit experience and the rename to src/plans), and managed/stripe ea694884 (billing core is good; it moves onto migrate.ts and shows failed payments).

## Landed on githost main
- 6310107a: H1, a fine-grained token can't rotate itself into a full-access token.
- ae80e6f1: C1. The CI runner never holds INTERNAL_SECRET, runners without a sandbox refuse jobs, and /internal isn't public in production. Operators rotate INTERNAL_SECRET (wording sent to selfhost-lead). The web suite still needs a rerun on ae80e6f1 once load allows.
- 26811caf: H2, fine-grained tokens refused on account/org writes (except repo creation); lists narrowed to the token.
- fd928b91: H3+M3, webhooks to public addresses only; response excerpts bounded.

## Queue (2026-12-12)
harden-5 (forks, ed579efb) after plat-retain's search-1, then harden-6 (CI ceilings, 61abf8e2), harden-7 (container mode; platform-lead to glance), harden-8 (no runner for pushes without workflows). Then plans (bbbd3aa5), storage (2941c202), stripe (e0349d67), and front (bb4a937d, waits for signin/1 on main). H6 invitations to build.
## Stopped, resumable (2026-12-12, freeing sessions at lead's ask)
- managed-stripe: managed/stripe 0a0eabfa (one commit on plans 2195908b), unit tests green, e2e and gate not yet run. Resume after plans lands.
- managed-front: managed/front bb4a937d (accepted by the owner and design-director; on signin/1 64da06a3). Resume when signin/1 is on main.
