# Platform status

**State (2026-12-10 ~06:45 UTC):** authorize() + can() are on githost main (09df104). Three candidates are in their full gates, landing in this order: plat-accounts' increment 2, b00ac6a (Account DOs, owner/name, orgs/teams, tokens); plat-api's router on it, 9fa6a14 (/api/v3, ci+search mounted, GET /user, GET /repos, UI permission fields); plat-events2's events on 7e4e0c0, 345a0af (outbox, queues, Index DO, hooks, inbox, CI events), which rebases onto both. Each notebook ends with a handover line. Watch: the battery's import checks timed out once on ba92c04 (A/B against main if it repeats).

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
