# Stripe billing: notebook

*(managed-stripe, 2026-12-11)*

## Where it stands

*(updated 2026-12-12)*

- githost `managed/stripe` cc37db9c: one commit on main 35d9463d (plans and storage are on main).
- Rebase notes:
  - `ACCOUNT_MIGRATIONS` keeps main's entries first and appends queue/1 and billing/1. The unit test asserts that they are last.
  - **`/api/billing/webhook` is outside main's H4 meter.** Stripe calls it signed but anonymous, and an anonymous caller's limit would refuse Stripe's retries. The checkout and portal routes are metered as writes.
  - DEPLOY.md: Stripe's secrets are put by the operator (`pnpm selfhost` can't generate them) into `wrangler.selfhost.jsonc`. selfhost has no `plans` block yet.
- Measured on cc37db9c: gateway and web tsc are clean; billing.test.ts passes 12/12; tests/billing/run.mjs (stripe-mock) passes 28/28. The gate (tsc, unit, api/1, api/2, upgrade, web) is running, with CARGO_TARGET_DIR in the cache.
- A failed payment shows in the Billing box and as an inbox notice (`accountNotice`). A lapse to the default plan sends one too.
- Left to the owner: `STRIPE_TEST_KEY=sk_test_… node scripts/stripe-check.mjs` with a real test-mode key (DEPLOY.md, "Checking it against Stripe's test mode").

## Decisions and why

- **fetch, not the stripe npm package.** githost makes four calls (customer, Checkout Session, portal session, subscription read; plus a DELETE to cancel) and verifies one signature. The SDK is about 19 MB unpacked, built for Node, and needs the fetch client and SubtleCrypto provider swapped in on Workers. A few dozen lines of form encoding are easier to read, count (one fetch per call) and test. Every call is pinned with `Stripe-Version: 2026-11-18.endive`, the latest as of 2026-12-11.
- **An event is a pointer; the subscription is re-read.** Stripe's docs say not to order by `created`, which is in whole seconds, and to fetch the current object when unsure. So applying an event means one GET of the subscription and applying its current state. That makes it idempotent and order-safe by construction. I first had an event-timestamp guard; ties within a second made it wrong both ways, so it went.
- **The customer is recorded before any Checkout Session exists.** githost creates the Stripe customer itself, with `Idempotency-Key: githost-customer-<accountId>`, records it, and only then creates the session with `customer=`. So every webhook, including a `customer.subscription.created` that arrives before `checkout.session.completed`, can be checked against a recorded customer (decision 8). It is checked twice: on the event's object at acceptance, and on the re-read subscription when applied.
- **Webhook = accept and queue; the alarm applies** (the owner's backend-actor convention, via managed-lead). The worker makes one DO call: verify signature → `acceptStripeEvent` (synchronous SQL: dedupe by event id, check the customer, record the id, enqueue) → 200. The Account DO's alarm drains `account_queue` one message at a time, at most 5 per alarm. So two deliveries for one account never interleave. A Stripe outage retries with backoff (10 s doubling to 6 h, 24 attempts, about 3.5 days) and is never lost. The webhook's `x-githost-subrequests` is 1, and the e2e checks it.
- **The queue shares the alarm with the outbox** (events/emit.ts sets it for its retries). So the queue arms min(existing, wanted) and never moves the alarm later. alarm() runs backfill, then the outbox, then the drain.
- **Entitlement:** active, trialing and past_due keep the paid plan (past_due means Stripe is still retrying). Everything else falls back to `defaultPlan`. Plan = the newest entitled subscription's price → `planByPrice`. If a price is no longer configured, the default applies, with a warning.
- **Who pays:** a person for themselves, or an org's owners for the org. They need a session or a full-access token. Agents and fine-grained tokens get 403; anyone else gets 404. Checkout is refused (409) while an entitled subscription exists: change plans in the portal.
- **Unknown or other events → 200 ignored.** Retrying wouldn't help, and Stripe disables endpoints that keep failing. Bad signatures → 400. A missing account → 200 ignored.
- **Deletion:** `billingCancelForDeletion` (Account RPC) DELETEs each entitled subscription first and throws on failure (external resources first). githost has no account deletion, so nothing calls it yet; DEPLOY.md says whatever adds deletion must call it.

## Where the owner's conventions fit, and where they don't (for managed-lead)

- Aspect directory, -sql/-ops/-actor layers, `.sql` migration files, namespace imports, string-concatenated SQL with explicit columns and RETURNING: all followed in `src/billing/` and `src/accounts/queue/`.
- **No Context/ContextAccess in Account.** account.ts is a classic monolithic DO with private `sql`. Billing's ops take a `Billing.Access` {env, sql, storage, account, stripe} that the DO builds. That's the nearest fit without rewriting account.ts, which is platform's.
- **Migrations:** main's runner (sh-durability, `src/migrate.ts`). `billing/1` and `queue/1` go into `ACCOUNT_MIGRATIONS` unconditionally (managed-lead: empty tables everywhere are fine), as `.sql` files under `apps/gateway/migrations/<aspect>/`. My own `accounts/migrations.ts` is gone.
- **The actor queue is generic** (`accounts/queue`, dispatch by `<aspect>/` prefix in `accounts/account-actor.ts`), but only billing uses it. managed-plans doesn't need it.
- **The fetch handler's `finally` scheduling** doesn't exist in Account, which is RPC-only. `acceptStripeEvent` arms the alarm itself after enqueueing.
- **Ops naming:** -sql functions are aspect-prefixed and renamed on export. -ops functions are plain (`startCheckout`), because call sites read `BillingOps.startCheckout` anyway.

## Found along the way

- **workerd: a `RETURNING` cursor left unread inside `transactionSync` fails the whole DO with an opaque "internal error; reference = …"** that doesn't point at the statement. Reproduced: an unconsumed `INSERT … RETURNING` in a transaction fails; the same with `.toArray()` passes. With RETURNING on every mutation, always read it. (managed-plans found the same independently.)
- **stripe-mock:** stateless; responses are fixtures, with the URL's id echoed only at the top level. It validates params against the OpenAPI spec and refuses unknown ones. It wants an `sk_test_` key that "looks valid": `sk_test_githost_billing` was refused and `sk_test_51…` with enough characters passes. **There is no `POST /v1/subscriptions/:id/cancel`;** canceling is `DELETE /v1/subscriptions/:id`. stripe-mock caught that bug in my first cancel.
- So that state can be tested, tests/billing/run.mjs puts a small proxy in front of stripe-mock. Every call goes through stripe-mock (which checks it against the spec); then each customer gets its own id, and `GET /v1/subscriptions/:id` answers with the fixture's shape and the test's current values, the way Stripe holds a subscription's state.
- **Stripe CLI 1.56.2:** `stripe listen` now needs `--events` (or `--all-snapshot`). `--latest` gives the latest API version's payloads; without it, the account default. `--print-secret` prints a stable whsec. The checksums are in `stripe-mac-checksums.txt` / `stripe-linux-checksums.txt`.
- The invoice's subscription and metadata live under `parent.subscription_details` since API 2025-03-31.basil. `current_period_end` lives on `items.data[]`.
- Pinned binaries come from tests/billing/fetch-pinned.mjs (stripe-mock 0.207.0, stripe CLI 1.56.2, SHA-256 per platform).

## Dead ends

- Ordering by event `created` with a per-subscription guard: wrong on same-second ties.
- Numbering re-reads inside the DO so that concurrent RPC deliveries couldn't apply an older read last. It worked, but the actor queue makes it unnecessary.
- Starting a background server with `( … &)` from a sandboxed command orphans it: the sandbox can't see or stop it afterwards. Run servers inside the command that waits for them.

## Billing across a restore onto another instance (managed-lead, 2026-12-12)
Found by sh-durability. The `billing` row (customerId) and the subscriptions are keyed by accountId, and Stripe's metadata points at that id. A restore onto *another* instance gives accounts new ids, so a paying account's webhooks find nothing there. PITR and same-instance restores keep ids and are unaffected. The plan assignment itself is restored with its source (sh-durability/plans), so the customer keeps their plan. What's lost is Stripe's later changes (cancellation, failed payment) until billing is linked again; an administrator reconciles against Stripe's dashboard meanwhile.

Decision: not before launch. It's a disaster path only, and the gap is bounded and documented in BACKUP.md and the CHANGELOG. The follow-up, when it's worth it:
- export {customerId, subscriptions} per account (no secrets);
- an admin "relink customer" route that records the customer under the new id and rewrites Stripe's metadata to it.
