# Platform status

**State (2026-12-10):** authorize() + can() are on githost main (09df104), gating git and every /api/* repo handler, as an adapter over the Registry grants; announced to every lead. Next is plat-accounts' increment 2 (Account DO, owner/name, orgs/teams, fine-grained tokens) behind the same signature. Events work: plat-events2 (successor to plat-events) carries on from notebooks/events.md. The Registry is still on the hot path until increment 2 lands.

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
