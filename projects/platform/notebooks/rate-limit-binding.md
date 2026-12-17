# Should githost put Cloudflare's Rate Limiting binding in front of its Durable Objects?

plat-actors, 2026-12-14. A judgment asked of me by the owner via lead and platform-lead. Nothing is built yet: this goes to platform-lead and then lead first.

## What the binding is (Cloudflare's docs, read today)

From developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/:
- **Configuration:** `simple: { limit, period }`, where period is 10 or 60 seconds only. `limit()` takes any string key and an optional weight (`delta`). It answers `{ success }` and nothing more: no used, remaining or reset.
- **Per location, approximate:** "Rate limits are approximate and apply separately in each Cloudflare location." "Counts are eventually consistent." A burst can get more successes than the limit.
- **Cloudflare's own line:** "If you need one strict limit across all locations, implement a rate limiter with Durable Objects." That is what githost does today.
- **Keys:** user IDs, tenant IDs and API keys are recommended; IP addresses are not.
- **Cost:** no price line, and the binding isn't listed among the services that count as subrequests. I count it as one anyway, to be safe under the charter.
- **Local emulation:** miniflare emulates it with fixed windows on the clock (`floor(now / period)`; ratelimit-object.worker.js). That's good enough to test against, with the window caveat in issues/h4-limits-window.md.

## What githost does today

- **Anonymous callers:** limited per IP by the binding (`AnonLimiter`, 60 a minute), one call.
- **Authenticated callers:** counted exactly in the caller's Account DO, inside the `verify()` call authentication already makes (accounts/ratelimit.ts). No call of its own.
  - Primary: GitHub's hourly fixed window from the first charged request, per resource (core 5000, graphql 5000 points, web).
  - Secondary: a sliding window over content-creating writes, 80 a minute and 500 an hour.
  - The token's own use is recorded beside the account's.
- **Job tokens:** counted in the Repo DO's `policy()` call.

The owner's concern holds. Every authenticated request is a write to one Account object, the same object that mints the seal. A runaway agent's traffic reaches that object in full before anything sheds it, and the same goes for a job token's traffic and its Repo.

## Decision

**1. Shed in front of the DOs with the binding: yes.** Keep the exact counting where it is.
- **What:** one `limit()` call in the Worker before `verify()` (and before `policy()` for a job token). A refusal answers 429 with Retry-After at once, and never reaches the DO.
- **Key: the presented credential's hash, not the claimed account.** The account named in an unverified credential is the attacker's choice. Keyed by account, anyone could burn a victim's shed budget by sending bad tokens that name the victim, and lock the victim out. Keyed by the credential, a bad token burns only its own key, and bad credentials already count against the IP (H4 4a). A runaway agent has one token, so its token is the right thing to shed.
- **Ceiling:** far above any legitimate rate, so it never decides a request GitHub's numbers would allow. GitHub's 5000 an hour averages 1.4 a second. A ceiling around 50 per 10 s per credential per location sheds only a loop gone wrong. It protects the object, not the quota.
- **Cost:** a fixed +1 call per authenticated request. Within the charter's fixed-count rule, it counts neither in the request's growth nor in the DO.

**2. Replace the exact counting with the binding: no.** GitHub-facing behavior needs what the binding can't give.
- `X-RateLimit-Limit/Remaining/Used/Reset` on every response, and `GET /rate_limit`: exact used and remaining, and a reset time. The binding says only yes or no.
- The primary window is an hour starting at the first charged request. The binding allows only 10 or 60 seconds, aligned to the clock.
- GraphQL is charged in points per query, which the binding's `delta` could carry, but not report.
- The secondary limit (80 a minute, 500 an hour, with Retry-After) is a sliding window per account across every location. The binding is per location, so an agent spread across locations would get several times the limit.
- An owner's caps on their agents, and an administrator's on anyone, are per account and must hold exactly.

So the count stays exact, in one place. Because GitHub's numbers bound legitimate traffic to a low rate per account, an Account object that sees only shed-filtered traffic has a bounded write rate.

**3. Hot Repo and Tenant traffic: don't shed by repository.** A popular repository's clones come from many callers, all legitimate. A per-repository limiter would refuse the many for the load of the few.
- Anonymous clones are already limited per IP, and authenticated clones would be shed per credential (point 1).
- What protects a hot Repo object is not touching it per clone: refs and policy served from the read copies, and packs streamed from R2. Where a clone still calls the Repo object on every request, that's the thing to fix (plat-git's and plat-pack's area). I'll send them the question rather than answer it here.

## Departures from Cloudflare's guidance

- **Keying anonymous callers by IP** (`AnonLimiter`), which Cloudflare advises against. An anonymous caller has no other identity, and GitHub limits anonymous callers per IP too. IPv6 clients are keyed by their /64 (auth/client.ts).
- **Keying the shed by credential hash rather than user ID.** Before verification the user ID is only a claim (point 1). Cloudflare's guidance lists API keys as a good key, so this is close to it.

## What it costs and what tests can do

- **Cost:** a fixed +1 call per authenticated request, and a namespace in wrangler.jsonc (`CredentialLimiter`, following the binding naming scheme).
- **Local:** miniflare emulates the binding. A test of the shed needs a low ceiling, which comes from a test-only binding config, as `RATE_LIMITS` does for the exact limits. The test must start its loop in a fresh window (issues/h4-limits-window.md).
- **Building it:** about half a day. The authorize.ts call site, the 429 with Retry-After, the binding and a test of a shed burst that never reaches the DO (an Account stub that counts calls).
