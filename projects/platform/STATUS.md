# Platform status

**State (2026-12-10 ~13:40 UTC):** on githost main: authorize()+can(); accounts, owner/name, orgs/teams and tokens; the /api/v3 router (collab, ci, search and code mounted); events, queues, Index DO, webhooks and inboxes; /notifications; repo delete with fork-ledger release; team grants by stable id; user/org reads (48b2590); the acceptance-interface pin test (47bd0cd). Queued in program LANDING.md: #5 plat-events2 org-facts (quick; fixes the notify race, adds team/org reach to lists and recipients), #7 plat-accounts routes (lock; must precede web's URL move), #13 plat-api api-22 (lock; org writes, collaborators, repo admin, real ids), #14 ci-runner job-token (carries plat-accounts' authorize/can for GITHUB_TOKEN). All three workers are idle, waiting for their slots; I ping each as its slot comes up.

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
