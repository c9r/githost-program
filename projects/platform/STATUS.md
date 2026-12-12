# Platform status


**Now (2026-12-11): goal 6, D1 read paths. plat-d1 (Opus, $38) is building.** Design: notebooks/reads.md (62ff9ba..a70c352).
- Four scoped D1 databases: DB_ACCOUNTS (Registry), DB_INDEX (Index), DB_SEARCH and DB_ISSUES (Search).
- Writer DOs stay sole writer and source of truth, mirroring through an outbox and alarm. D1 migrations are owned by the DOs (sh-durability's migrate.ts), with `remirror()` for rebuilds.
- Reads use `withSession("first-unconstrained")`; no request reads through a singleton DO.
- Landings: (a) spike + bindings + migrations, (b) Registry mirror and reads, (c) Index mirror, reads and long-poll probes. Then plat-search: DB_SEARCH/DB_ISSUES, and commits FTS per repo.
- **(a) landed: githost main ad75426e.** It adds the DB_ACCOUNTS and DB_INDEX bindings, D1 migrations owned by their writer DOs, migrate() and the d1 budget kind. No reads have moved yet.
- (b) (Registry mirror and reads) and (c) (Index) are read by platform-lead and rebase onto main next. They gate after managed and selfhost, per lead's order.
- When (c) rebases, it ports harden-3's token filter and collab-names' feed changes.
- **Now (2026-12-11 ~15:00 PT):**
  - **Retention landed: githost main 9ebffa64** (outbox prune, windows, CI logs, CI archive; full gate green). plat-retain is now on the can.ts 403 wording and a 2 GB size warning per store.
  - **D1 (b) landed: githost main f3b4e1bb.** Every Registry read on a request path comes from DB_ACCOUNTS. Also in it: remirror({prune}) for PITR, and POST /api/admin/mirror/sync as the post-deploy call.
  - Next: (c) Index, after harden-3, with the feed's 90-day window. Then the org-facts 60 s cache, then plat-search (per-repo search, the involvement index, the org index). V2 (agents owned by agents) is designed (notebooks/agents-tree.md) and gets built after N1.
  - **Plain 403s and the 2 GB size warning landed: githost main eddb29bc** (plat-retain).
  - plat-retain now builds search per notebooks/reads.md (plan approved with changes; S1 per-repo FTS and code manifest first). It's funded to $60.
  - (c) is gating under the lock (f8f14f2e), with harden-3's token filter ported. plat-d1 is funded to $58.
  - harden-2, the CI secret fix read by platform-lead, landed on main (e6cfc3fc..4630b663).
- **The reds fix landed: githost main 82e5db27** (limits test made load-independent, search results labeled by repository).
- **The storage audit is recorded** (reads.md 2762f0f2). plat-retain (Opus, $40, lead-funded) builds the retention windows: outbox prune first, then hooks, inbox and PATs, then CI logs, checks and annotations. plat-d1 adds the feed's 90-day window with (c).
- Search scope (with product-lead): per repository, an involvement index per principal, an org index per org. DB_SEARCH, DB_ISSUES and the Search DO go.
- The org-facts fold is built after (c), with a 60 s bound and immediate revocation.
- plat-search's spawn was refused at the program's 24-session limit; it retries when a slot frees.
- Product-lead's wording fix (can.ts:185 shows internal action names) is plat-d1's small next branch.
- Auth hardening in platform's area, built by managed-harden and read by platform-lead:
  - harden-1 landed (6310107a): a fine-grained token can't rotate itself.
  - Next: the CI INTERNAL_SECRET fix; default-deny fine-grained tokens on account and org writes (only repository creation opts in); invitations (H6, notebooks/invitations.md); rate limits on every route (H4).
  - M4 (long-poll waiters) is closed by landing (c).
- Crossings: sh-signin's identities, instance_settings and invites stay in Registry DO SQL, unmirrored. sh-durability gets the SHA when (a) lands. Billing stays in Account DOs (managed-lead).

**Before that (~17:50 UTC): no live workers.** plat-undeleg's three landings are on githost main (handover: delegation.md 5019b8f):
- **A, #136 046fdf18:** @org/team mentions notify, and comment webhooks carry GitHub's objects.
- **B, #137 888d9972:** delegation trimmed (lead's decision). Standing rules and allow_delegated_self_approval are removed; the author rule is the author plus the author's Bots; MAX_AGENTS is 10,000.
- **C, #138 12905844:** `agent_owner` on Bot users in comments, reviews and review comments; the Bot clause compares owners by id.
- collab has a note on its own branch listing platform's changes in its code: project/collab 96da4c9, projects/collab/notebooks/from-platform.md.
- Consultation was dropped (PLAN.md "What githost is for"); delegation stays as trimmed. Standing guidance is AGENTS.md.

**Goal 5, agent provenance: MET (2026-12-11).** githost main b433fce0 (#135, lock, full gate + battery 46/46, no pages).
- Sessions attach by trailer, `-o session=` or API. Agent and on_behalf_of (by id) plus the session are recorded per ref update and commit.
- `provenance` appears on commits, pull commits, blame, pulls, provenance/{sha}, the feed, push events and webhooks. Squash and rebase carry sessions.
- Reviews: my invariant read (must-fix: another writer's -o could tag a commit) plus code-lead and collab-lead on 35989cbc; I verified their points on 9d93d37f.
- Handover: notebooks/provenance.md cc717df. plat-prov is retired.
- Later: job tokens' on_behalf_of, refs/for → pull_sessions, UI rendering (after R1).

**Goal 4 (2026-12-11 11:40 UTC): Goal 4, delegation: MET. No platform workers are live; all are retired.**
- On githost main:
  - step 1, #110 354e178: Decisions, canDecide, /decisions API, standing rules with expiry warnings, events, notifications, webhooks, ?for=@me;
  - step 2, #117 991d0f86: review requests as decisions, every review and merge settle through canDecide, merge decisions bound to the head, close and merge withdraw;
  - steps 3+4, #120 442aa8b0: run approval through canDecide, gate reasons citing the chain, decision events in the index feed.
- Each landed with the full gate green, battery and gh included; ui was skipped by the gate (no UI changes).
- 9 /decisions routes are held at ceiling 4 (tests/api/budget.mjs). e2e: tests/api/delegation.mjs (22 checks) plus ci.mjs; unit: can.test.ts, decisions.test.ts.
- Docs: docs/API.md "Delegation".
- Handover: notebooks/delegation.md 9a13fe9, covering invariants, warnings and pointers.
- Later, not built: CODEOWNERS via delegation (#118 placeholder), GraphQL delegated_by, org-level rules.
- Rate limits: closed. #115 landed d10669f6.
- Note: the 2026-12-10 headers in commits 4b39ed7..54cccb1 were misdated; those entries were 2026-12-11 UTC.

**Goal 3, rate limits (2026-12-11 02:17 UTC):** plan approved (PLAN.md "Goal 3"). plat-limits ($30) has its design approved (limits.md b388752) and is building: counters in verify(), an ALS meter, the waitUntil charge for 200-after-conditional, job tokens in policy() (platform-lead reviews), and anonymous via the ratelimits binding.

**Goal 2, gh compatibility: MET (2026-12-11 ~02:10 UTC).** Real gh 2.107.0 (pinned, sha256) runs every goal command against `pnpm acceptance:serve` in gate:quick (suite "gh", 0 pending):
- gh api (REST and graphql);
- repo view/clone/create;
- issue create/list/view/comment/close;
- pr create (incl. from a fork)/list/view/checks/diff/review --approve/merge (incl. --auto, --delete-branch);
- run list/view/watch/rerun.
The query catalog is enforced, and egress fails the suite. /api/graphql plans ≤10 subrequests before execution.
Landings: #87 ee61ab8f, #88 928a0b4, #89 d0263b03, #91 c47159e, #95 ce423115.
Docs: docs/API.md "gh" and "GraphQL".
Handovers: notebooks gh.md (d8a3713) and graphql.md (301751b).
All workers are retired.

**Goal 1 (closed) — State (2026-12-11 ~00:30 UTC): platform's goal is met and its workers are retired.** Everything is on githost main:
- accounts (User, Bot, Org) in Account DOs, with orgs, teams and the five roles through one can();
- owner/name repositories, with the acceptance interface unchanged;
- fine-grained, expiring, revocable tokens (ghp, gho, ghs job tokens);
- agents owned by people and orgs, with sticky revocation;
- the GitHub-shaped /api/v3, driven by Octokit and documented in docs/API.md;
- events through Queues to the Index, notifications and signed webhooks;
- worst-case subrequest audits on every platform HTTP route and queue consumer;
- conditional requests (ETag, Last-Modified) on every v3 GET;
- the Registry off the hot read paths.
Final landings: #64 ca502d6, #66 b8a8402, #68 a64a1d0, #79 f60f35b.
Open for later, unowned (see notebooks/api.md 0fe587d, events.md, accounts.md):
- rename (design (a), needs the clone and push A/B first);
- the remaining ≤1-per-request Registry calls;
- account emails;
- the feed handle by rid;
- retiring gone_seq.

**23:48 update:** #64 ETag/304 landed ca502d6 and #66 Last-Modified/poll interval landed b8a8402. collab (005182a) and ci (2615475) adopted conditional() for their polled routes. #68 (ids off the Registry) is first in line, then #79 (agents' repos_count and pushed_at, platform/agents-reach-1@d9ecd4a). plat-api is the only worker.

**21:17 update:** every item of platform's goal is on githost main:
- accounts, orgs, teams, roles and can();
- tokens;
- the /api/v3 API driven by Octokit;
- events, notifications and webhooks;
- subrequest audits on HTTP and queues.
Latest landings: #58 Octokit sweep 4c98e1c, #59 token sweep a44c48f.
Queued: plat-api's #64 ETag/304, #66 Last-Modified and poll interval, #68 ids off the Registry.
plat-accounts and plat-events2 are retired; plat-api is the only active worker.

**18:47 update:** no platform landings since #42. Platform's queued entries are #58, #59, #64 (ETag/304), #66 (Last-Modified, poll interval) and #68 (ids off the Registry; cross-stream lines OK'd). They sit at the back of a 27-entry line. plat-events2 is retired; plat-accounts waits on #59; plat-api waits on its four.

**18:20 update:**
Landed:
- #29 agents and profile dc2644a;
- #41 index by repo id 71c7174c;
- #42 queue-consumer audit 99846c45.
In line:
- #58 plat-api Octokit sweep (octo-2@0688d03);
- #59 plat-accounts token sweep (tokens-sweep-1@cac47bc).
Next:
- plat-api: conditional requests (etag-1@ebe98bb gating; lead approved; ~$25 funded). Collab and ci adopt conditional() for pulls, checks and statuses once it lands.
Workers:
- plat-accounts lands #59, then retires;
- plat-events2 is idle, with its goal met;
- plat-api goes on to ETag.

**17:47 update:** #38 landed 52cfd03 (team repos, description, default_branch, and the platform subrequest audit with 87 ceilings). #28 bot-owner landed a552fcda. #29 agents-6@3cfc0b7 is first in line, full gate running. Then #41 and #42. plat-api is on a final Octokit coverage sweep (≤$15).

**17:17 update:** main d1e0a9c. #14 landed: GITHUB_TOKEN (ghs_) in authorize/can is at 19520906 (plat-accounts' part, reviewed); sessions are gho_. Line: 15, 38, 39, 28, 29, 41, 42, … so platform's #38 is next after #15.

**16:48 update:** main 43e2a6d. #40 refs/for is fixed (f026d302). web has landed /settings/agents and the profile behind FEATURES, waiting on #29. Line: 14, 30, 34, 15, 38, 39, 28, 29, 41, 42, 16, … Platform has landed nothing since #27; its entries are queued.

**16:17 update:** main a3398a8. The exclusive line is 40, 33, 26, 37, 22, 14, 30, 34, 15, 38, 39, 28, 29, 41, 42, 16. Platform's entries:
- 38 api-30;
- 28 bot-owner;
- 29 agents-5@4ce6c57 (+ authorizeAll cap 5, org owners cap 3);
- 41 index-rid b7e6af7;
- 42 queue-audit 85bec25 (notify and hooks per-batch caps, drain test).
plat-api's HTTP subrequest audit table: 87 ceilings, nothing grows (api.md 17e8ea0); its quick row comes when green. Funding: plat-api +20.

**15:48 update:** #27 html_url landed ad59216. #38 api-30 is on the exclusive line, which now reads 21, 32, 33, 26, 37, 22, 14, 30, 34, 15, 38. #28 and #29 are to be appended when green (agents-3@8bf47e0 is green). Workers were chased for notebook entries.

**State (2026-12-10 15:17 UTC):** main is 562534b. Holds are over, and the quick gate is `pnpm gate:quick`.
Landed today:
- #5 org-facts 1a85844;
- #13 api-22..28 021a95d (org writes, collaborators, repo admin, real ids);
- #24 sweep test 972f080.
Platform queue, in order:
- #27 plat-events2 html_url (gating);
- #28 bot-owner rank 772cc8f;
- #29 plat-accounts agents-1 (people/org-owned agents, profile PATCH, sticky revoke + restore, reserved-name reasons; reviewed);
- plat-events2 index-rid 256b34c/9a6ac62 (Index DO keyed by repo id, bounded backfill; reviewed);
- plat-api api-30 (team repos, description, default_branch) when green.
Also:
- collab's authorizeAs (#35, reviewed). Whichever of #29 and #35 lands second adds the revokedAt check.
- Rename is deferred (decisions 5af689d).
- Budget: plat-events2 funded +18; plat-api ~$8 left.
Earlier state:

On githost main:
- authorize()+can();
- accounts, owner/name, orgs/teams and tokens;
- the /api/v3 router, with collab, ci, search and code mounted;
- events, queues, Index DO, webhooks and inboxes;
- /notifications;
- repo delete with fork-ledger release;
- team grants by stable id;
- user/org reads (485d767);
- the acceptance-interface pin test (961d3cd);
- routes and reserved logins (7eb85b8, #7).

Web's URL move (#8) is on main at 758db6b. Repos now live at /<owner>/<repo>, and /r/ answers 301.

Queued in LANDING.md:
- #5 plat-events2 org-facts. Quick; rerunning api+web on b6908a5, then it pushes.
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
- search f3627d6 enqueues from git.ts directly; moves onto the router's `search` queue when the router lands (asked of plat-events and search-lead).
- Identity page defects (decisions.md).

## Model changes since v1
- Queue message cap is 128 KB (not 256); can() gains optional `token.refs` and `policy.botOwner`; index gets a `githost.state` message.
