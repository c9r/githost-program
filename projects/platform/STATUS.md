# Platform status

**State (2026-12-10 ~12:10 UTC):** on githost main: authorize()+can() (729655f); accounts, owner/name, orgs/teams, tokens (541c098); the /api/v3 router (676825a, with collab's routes in its table since b3362a4); events, queues, Index DO, webhooks and inboxes (bdfc1af); the org outbox (5881433); /notifications (416e17a); index follow-ups for deleted and public repos (27dcfae); the events-test flake fix (5638666). Increment 3 on main (c2091a3): memberships, team repos, repo delete (R2 sweep, fork ledger, events), org/team/account events, team grants by stable id. User/org reads on main (485d767): /users/:login, /orgs/:org, members, teams, and repo lists. Next from plat-api: real ids everywhere, then /user/orgs and the org/team/collaborator writes. Next: index team grants by id and notification recipients via can(); CI job tokens; the /notifications mobile layout fix; the shared test runners' temp-dir leaks.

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
