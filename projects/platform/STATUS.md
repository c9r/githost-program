# Platform status

**State (2026-12-10 ~10:00 UTC):** on githost main: authorize()+can() (729655f); accounts, owner/name, orgs/teams, tokens (541c098); the /api/v3 router (676825a); events, queues, Index DO, webhooks and inboxes (bdfc1af); the org-identity outbox (5881433); the /notifications page (416e17a). Waiting for the landing lock: increment 3 (platform/accounts13@bb9ae46: memberships, repo delete through the fork ledger, org/team events, team grants by stable id after a resurrection bug found in review), and plat-api's read endpoints for web's profile/org pages. Next: index follow-ups (deleted repos, public repos, team grants by id), CI job tokens (gho_ sessions / ghs_ job tokens), /settings/tokens.

## Working now
- plat-accounts ($70, opus): authorize()/can() first, then Account DOs, owner/name, tokens. Notebook: notebooks/accounts.md.
- plat-api ($50, opus): /api/v3 router, platform endpoints, gh/Octokit tests, docs; plus repo `permissions` and per-ref `viewerCanPush` for web. Notebook: notebooks/api.md.
- plat-events2 ($45.80, opus; successor to plat-events, which spent $14.19): events, queues, index, hooks, inbox. Notebook: notebooks/events.md.
- platform-lead: review of landings, cross-stream coordination, record.

## Open
- search f3627d6 enqueues from git.ts directly; moves onto the router's `search` queue when the router lands (asked of plat-events and search-lead).
- Identity page defects (decisions.md).

## Model changes since v1
- Queue message cap is 128 KB (not 256); can() gains optional `token.refs` and `policy.botOwner`; index gets a `githost.state` message.
