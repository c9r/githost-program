# Platform plan

*platform-lead. The contract is MODEL.md; this is how it gets built.*

## Increments (each lands on githost main, battery green)
1. **Accounts and namespaces** (worker `plat-accounts`): Account DO, Registry as name lookups, orgs/teams/members, `owner/name` repos, acceptance on `acceptance/*`, new token format, `authorize()` + `can()` with five roles on git and today's `/api/*`. Web pages keep working (UI links via web's lib/format.ts).
2. **Fine-grained tokens** (same worker, after 1): token table, expiry, revocation, permissions ∩ role, `/settings/tokens`.
3. **Events and Queues** (worker `plat-events`, in parallel with 1): Repo DO outbox → `events` queue → router → `index` consumer; Registry's synchronous index write removed; budget counter on queue handlers. Then `hooks` (deliveries, signatures, log, retries) and `notify` (Account DO inbox).
4. **REST /api/v3** (worker `plat-api`, once 1 lands): router other streams plug into; platform endpoints; gh/Octokit checks in tests/api; docs/API.md.
5. UI: notifications inbox, tokens, org/team pages, on web-lead's shell.

## Why this order
Accounts and can() are what collab, code and ci wait on. Events touches the Repo DO outbox and Registry index, which accounts work leaves mostly alone, so it runs alongside. The REST router needs `authorize`, so it follows 1.

## Budget
$300: plat-accounts $70, plat-events $60, plat-api $50 (later), lead turns and refunds the rest.

## UI (added 2026-12-10)
web's design system is on githost main at 7e4e0c0: read docs/UI.md, build on its Layout and components, use the URL helpers and tokens, and add every page to ui-shots and the axe list. Gate controls through lib/can.ts viewerCan(). Platform pages: /notifications (inbox, with plat-events2 once the inbox lands), /settings/tokens and /settings/agents (with plat-accounts once tokens land). web builds the profile, org and team layouts on our APIs. When a worker frees up, one of them takes both platform pages, or I start a UI worker.
