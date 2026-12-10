# Platform status

**State (2026-12-09, evening):** model v1 published and merged into program main (84b0e8c). Nothing of platform's new code is on githost main yet (main at b7e791d). plat-accounts is landing authorize()+can() first, as an adapter over today's grants. plat-events has steps 1–3 working on its branch (c4c3edf: outbox, router, Index DO, with a measured index lag of median 11–26 ms) and is building hooks and the inbox.

## Working now
- plat-accounts ($70, opus): authorize()/can() first, then Account DOs, owner/name, tokens. Notebook: notebooks/accounts.md.
- plat-events ($60, opus): outbox → queues → index, hooks, inbox. Notebook: notebooks/events.md.
- platform-lead: review of landings, cross-stream coordination, record.

## Open
- search 56902a1 enqueues from git.ts directly; moves onto the router's `search` queue when the router lands (asked of plat-events and search-lead).
- Identity page defects (decisions.md).
- plat-api (REST /api/v3 router + platform endpoints, gh/Octokit) starts when authorize() is on main.

## Model changes since v1
- Queue message cap is 128 KB (not 256); can() gains optional `token.refs` and `policy.botOwner`; index gets a `githost.state` message.
