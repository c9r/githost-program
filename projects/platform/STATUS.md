# Platform status

**State (2026-12-10 ~08:50 UTC):** accounts and authorize()/can() are on githost main (6177a10, 09df104). The accounts change's r<id> storage key broke two callers that had no e2e test on main: code search (search-gateway is fixing it in b56684f, reviewed by plat-accounts) and pull requests on owner/name repos (fix and test on platform/accounts5, quick gate green). Push A/B: authorize()'s 3 DO calls are no measurable share of a push (+2.5% within ±20% noise). Main is held for push-perf's 45eccef (landing lock). Waiting to land, in order: plat-accounts' pulls fix (quick gate), plat-api's router (api-7@1ef13f5), plat-events2's events (79fe460; full pre-check green except the known import timeouts).

## Working now
- plat-accounts ($70, opus): authorize()/can() first, then Account DOs, owner/name, tokens. Notebook: notebooks/accounts.md.
- plat-api ($50, opus): /api/v3 router, platform endpoints, gh/Octokit tests, docs; plus repo `permissions` and per-ref `viewerCanPush` for web. Notebook: notebooks/api.md.
- plat-events2 ($45.80, opus; successor to plat-events, which spent $14.19): events, queues, index, hooks, inbox. Notebook: notebooks/events.md.
- platform-lead: review of landings, cross-stream coordination, record.

## Open
- search 56902a1 enqueues from git.ts directly; moves onto the router's `search` queue when the router lands (asked of plat-events and search-lead).
- Identity page defects (decisions.md).

## Model changes since v1
- Queue message cap is 128 KB (not 256); can() gains optional `token.refs` and `policy.botOwner`; index gets a `githost.state` message.
