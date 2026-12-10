# Platform status

**State (2026-12-10 ~06:10 UTC):** authorize() + can() are on githost main (09df104), as an adapter over the Registry grants. In gate: plat-accounts' increment 2, ba92c04 (Account DOs, owner/name, orgs/teams, tokens; ci's seams adapted), and plat-api's first candidate, adfab2c (/api/v3 router with ci and search mounted, GET /user, GET /repos/:o/:r, web's `permissions`/`viewerCanPush`, Octokit and gh tests). Locally, gh only works with full http URLs plus GH_ENTERPRISE_TOKEN, because GH_HOST forces https (notebooks/api.md). Events: plat-events2 has been idle with nothing recorded; chased. The Registry stays on the hot path until increment 2 lands.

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
