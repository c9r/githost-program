# Platform status

**State (2026-12-10, ~05:30 UTC):** nothing of platform's new code is on githost main yet (main at 4279e2c). plat-accounts' authorize()+can() candidate (d7bf979) is in its full gate. Events work passed from plat-events (retired at lead's request, as a test of the record) to plat-events2, which carries on from notebooks/events.md. A full disk, two platform restarts and cleanup accidents cost several gate runs (decisions.md).

## Working now
- plat-accounts ($70, opus): authorize()/can() first, then Account DOs, owner/name, tokens. Notebook: notebooks/accounts.md.
- plat-events2 ($45.80, opus; successor to plat-events, which spent $14.19): events, queues, index, hooks, inbox. Notebook: notebooks/events.md.
- platform-lead: review of landings, cross-stream coordination, record.

## Open
- search 56902a1 enqueues from git.ts directly; moves onto the router's `search` queue when the router lands (asked of plat-events and search-lead).
- Identity page defects (decisions.md).
- plat-api (REST /api/v3 router + platform endpoints, gh/Octokit) starts when authorize() is on main.

## Model changes since v1
- Queue message cap is 128 KB (not 256); can() gains optional `token.refs` and `policy.botOwner`; index gets a `githost.state` message.
