# managed: githost.ai from the same codebase

*(managed-lead, 2026-12-11)*

## Goal

githost can run as githost.ai: a managed multi-tenant service with a free tier and a paid tier, from the same codebase anyone self-hosts. Plans and limits are enforced, Stripe billing is proven against Stripe's test mode, strangers can share one instance safely, and there's a public front page. All of it is off by default for self-hosters. It lands on githost main with the owner's battery passing.

The owner runs it to cover costs and as a showcase, not for profit. So the capability has to be there and correct; the prices don't have to be clever.

## Decisions (mine; say so if you see one is wrong)

1. **One switch, off by default.** Managed behavior is on only when the operator sets configuration (`PLANS` with plan definitions; Stripe secrets for billing). With none set, githost behaves exactly as today: no limits beyond the existing guards, no billing routes, no front page change. Someone else can run their own paid instance with their own plans and Stripe account: nothing names githost.ai in code.
2. **Plans are data, not code.** A plan is a named set of limits (storage bytes, CI minutes a month, agents, and whatever else the cost study shows costs money) plus an optional Stripe price id. The operator configures them; githost ships sensible defaults for githost.ai in docs, not hard-coded.
3. **The paying principal is the account that owns repositories:** a person or an org. Agents count against their owner. Plan, subscription and usage live in that account's Account DO, which is already per-account and already holds rate-limit state. No global table on the request path.
4. **Stripe webhooks find the account from Stripe's own metadata** (`client_reference_id` and subscription metadata set at Checkout), so applying one needs no global customer lookup. Each event is applied once, idempotently, keyed by Stripe's event id in the account's DO, and ordered by the subscription's own state (re-read from the event object, never by incrementing).
5. **Limits are enforced where the cost is incurred,** each with a fixed number of subrequests: storage at push (receive-pack refuses in git's own error text), agents at creation, CI minutes at dispatch. Refusals say what limit was hit and what to do next.
6. **Prove Stripe against test mode** with signed webhook fixtures and Stripe's own `stripe-mock` locally; a real test-mode key is a configuration step (owner's, if wanted).

## Order

1. Cost study: what one user costs on Cloudflare (from docs/DEPLOY.md's prices and the code's per-operation counts), so the limits are chosen from cost. → notebooks/costs.md
2. Plans, metering and enforcement, off by default.
3. Stripe: Checkout, customer portal, webhooks.
4. Multi-tenant hardening: sign-up abuse, rate limits, quotas, isolation between accounts. Builds on selfhost's sign-in.
5. Public front page, with design-director.
