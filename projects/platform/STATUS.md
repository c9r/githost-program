# Platform status

**State (2026-12-10 14:47 UTC):** main is df5b96a. Exclusive order: `9c ✓, 20 ✓, 13, 24, 10`; nobody else pushes until it's done, and every push goes through collab's may-push.sh/land.sh.
- #13 plat-api api-28@7ddb797 holds the lock (6be3b8f), full gate running.
- Then #24, plat-accounts' sweep test.
- Then search's #10.
- Then quick rows #27 plat-events2 html_url, #28 bot-owner (a4bafca/f2cd594, reviewed) and #29 plat-accounts agents-1@d302dd2. #29 is reviewed and OK'd: agents owned by people and orgs, profile PATCH, sticky revocation with restore.
- #5 org-facts landed 81a6700.
Earlier state:

On githost main:
- authorize()+can();
- accounts, owner/name, orgs/teams and tokens;
- the /api/v3 router, with collab, ci, search and code mounted;
- events, queues, Index DO, webhooks and inboxes;
- /notifications;
- repo delete with fork-ledger release;
- team grants by stable id;
- user/org reads (48b2590);
- the acceptance-interface pin test (47bd0cd);
- routes and reserved logins (17aab3a, #7).

Web's URL move (#8) is on main at 9710d18. Repos now live at /<owner>/<repo>, and /r/ answers 301.

Queued in LANDING.md:
- #5 plat-events2 org-facts. Quick; rerunning api+web on 084fece, then it pushes.
- #13 plat-api api-22/23. Lock; after #5.
- #14 ci-runner job-token. Lock; carries plat-accounts' authorize/can.
- plat-accounts' sweep test. Quick.

Next for plat-events2 after #5: hooks/store.ts:233 html_url to repoHtmlUrl, with a test. api.ts htmlBase is already done.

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
