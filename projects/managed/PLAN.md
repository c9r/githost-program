# managed: githost.ai from the same codebase

*(managed-lead, 2026-12-11)*

## Goal

githost can run as githost.ai: a managed multi-tenant service with a free tier and a paid tier, from the same codebase anyone self-hosts. Plans and limits are enforced, Stripe billing is proven against Stripe's test mode, strangers can share one instance safely, and there's a public front page. All of it is off by default for self-hosters. It lands on githost main with the acceptance battery passing.

The owner runs it to cover costs and as a showcase, not for profit. So the capability has to be there and correct; the prices don't have to be clever.

## No "managed mode" (owner via lead, 2026-12-11; this overrides anything below that says otherwise)

githost.ai and a self-hosted instance are the exact same product. The only difference is whether a `plans` block is configured.
- Hardening, abuse limits and keeping accounts apart apply to every instance, because any instance can have strangers on it. Where a self-hoster needs to relax a safe default, that's a general admin setting.
- Sign-up and join policy is one admin setting everywhere (selfhost's).
- The public front page is the same page on every instance, with the instance's own name and settings, and pricing shown only when plans are configured.
- Plans, limits and Stripe sit behind the `plans` block. Quotas without billing are plans with no Stripe prices.
- No "managed" in code, docs or UI: plans live in src/plans and billing in src/billing.

## Decisions (mine; say so if you see one is wrong)

1. **One switch, off by default.** Managed behavior is on only when the operator sets configuration (`PLANS` with plan definitions; Stripe secrets for billing). With none set, githost behaves exactly as today: no limits beyond the existing guards, no billing routes, no front page change. Someone else can run their own paid instance with their own plans and Stripe account: nothing names githost.ai in code.
2. **Plans are data, not code.** A plan is a named set of limits (storage bytes, CI minutes a month, agents, and whatever else the cost study shows costs money) plus an optional Stripe price id. The operator configures them; githost ships sensible defaults for githost.ai in docs, not hard-coded.
3. **The paying principal is the account that owns repositories:** a person or an org. Agents count against their owner. Plan, subscription and usage live in that account's Account DO, which is already per-account and already holds rate-limit state. No global table on the request path.
4. **Stripe webhooks find the account from Stripe's own metadata** (`client_reference_id` and subscription metadata set at Checkout), so applying one needs no global customer lookup. Each event is applied once, idempotently, keyed by Stripe's event id in the account's DO, and ordered by the subscription's own state (re-read from the event object, never by incrementing).
5. **Limits are enforced where the cost is incurred,** each with a fixed number of subrequests: storage at push (receive-pack refuses in git's own error text), agents at creation, CI minutes at dispatch. Refusals say what limit was hit and what to do next.
   Metering follows the repository's owner at the costly events (push bytes, CI minutes, repository and agent creation), never per API request: so no request path gains a call to an owner's DO, and a big org's DO is not a hot spot for its agents (platform-lead's point, 2026-12-11). Per-request rate limits stay in each credential's own DO as now.
   Limit checks never touch a read path: an org's Account DO is already hit by ownerView on every request to its repos, so checks happen at write time or from what the request already carries (lead, 2026-12-11).
   Plan state is not mirrored to D1 until something lists by plan; then the Account DO mirrors it into its own table in DB_ACCOUNTS by outbox (platform-lead).
7. **Configuration lives where selfhost puts it:** a `plans` block in `githost.config.jsonc`, rendered into wrangler vars by `pnpm setup`, which prompts for Stripe secrets only when that block is present (selfhost-lead, 2026-12-11). Until setup lands, the same vars set by hand.
8. **Webhook metadata is a pointer, not authority:** verify the signature first, then check the subscription's customer against the customer the account recorded at Checkout.
9. **Prove Stripe against test mode** with signed webhook fixtures and Stripe's own `stripe-mock` locally; a real test-mode key is a configuration step (owner's, if wanted).

## Order

1. Cost study: what one user costs on Cloudflare (from docs/DEPLOY.md's prices and the code's per-operation counts), so the limits are chosen from cost. → notebooks/costs.md
2. Plans, metering and enforcement, off by default.
3. Stripe: Checkout, customer portal, webhooks.
4. Multi-tenant hardening: sign-up abuse, rate limits, quotas, isolation between accounts. Builds on selfhost's sign-in.
5. Public front page, with design-director.

## Limits (managed-lead, 2026-12-11, revised the same day after the owner's view)

- **Units customers understand:** CI minutes (each job's own run time, rounded up per job, as GitHub does) and storage (GB stored). Repositories and agents are unlimited (the mechanism supports counts).
- githost.ai: **Free** $0, 500 CI minutes, 1 GB. **Paid** $10/month, 3,000 CI minutes, 25 GB. A larger plan is a documented example, not a default. Overage billing is later.
- **Pushes are never charged for time.** The first decision charged each push the engine time it kept a container up (from notebooks/costs.md). The owner's view (via lead): that passes our cost structure straight through, and nobody can predict it. Plans don't have to mirror costs one for one; the tiers absorb the variance, as other hosts do. A push is refused only for storage.
- **The rare repository that keeps an engine up around the clock** (about $41 a month): engine wake-minutes are still recorded per account, as an operator-only figure in the admin API, never a limit. The fair-use answer is to talk to that account. No throttling.
- The engine's ENGINE_IDLE_MS is an operator var; 2 minutes is recommended for githost.ai (cuts engine cost about 5x), and the default is unchanged for self-hosters. The runner's idle tail likewise, if cheap.
- **At the limit, grace and warning, not a wall** (lead's point, 2026-12-11: the limit is the experience people judge githost.ai by). Warnings start at 80% and 100%: an inbox notification each, banners on the Plan page and repository header, and a `remote:` line on every push while over 80%. Refusal comes only at 110% (a configured grace factor): new pushes for storage, new CI runs for minutes. A running job always finishes. Every refusal says what's over, the numbers, and the fixes (what to delete, the upgrade URL, the UTC reset date), in the same text across git, the API (with a stable error code) and a visible failed check run. Reads always work, and nothing is deleted. Months are UTC calendar months.

## The owner's backend conventions (managed-lead, 2026-12-11)

The owner's backend skills (.claude/plugins/backend, program main 279ebd2; private, never copied into githost) bear on this project in three places:
- **Plans and billing are aspects of the Account DO:** their own directory with -sql, -ops and -actor layers and their own migrations, added alongside the existing class rather than tangled into account.ts. The rest of account.ts isn't rewritten to match; that's platform's call.
- **Stripe events apply through the Account DO's serialized queue (backend-actor):** the webhook records the event and enqueues it, and the alarm applies it. Two deliveries for one account can't interleave, and the webhook answers fast.
- **Deleting an account cancels its Stripe subscription first** (an external resource, backend-domain "Lifecycle"), then clears state, so nothing goes on billing for an account that's gone.
