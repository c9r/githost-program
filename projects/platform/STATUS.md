# Platform status

**State (2026-12-10 ~07:45 UTC):** accounts are on githost main (6177a10): Account DOs (User/Bot/Org), owner/name repos (acceptance/<name> at /<name>.git), orgs, teams, base roles, fine-grained expiring revocable tokens, and authorize() with 3 parallel DO calls (no Registry on the git or repo API path), on top of authorize()+can() (09df104). Announced to every lead. Next: plat-api's /api/v3 router lands on it, then plat-events2's events/queues/hooks/inbox (Registry index → Index DO). Watch: 220-push step at 1009 ms/push vs 709 ms earlier; plat-accounts is running an A/B.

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
