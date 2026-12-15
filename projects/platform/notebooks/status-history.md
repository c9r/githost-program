# Platform status

Now: the acceptance battery's one 503 on a loaded machine (main 46a3940a) was wrangler dev reloading mid-run; serve's wrangler now watches nothing (76f2d75f, notebooks/serve-reload.md), proven by tests/serve's "no reload" check. plat-git is on the tests that fail under load. CI's alarm names the repository from the Repo DO's identity (0439e20e), so the empty-name watchdog error the owner saw is gone. The web's src is at 0 under every rule (9c166944, f0f3f241); hooks, code and forks lookups answer undefined (574cf3c4). plat-record is measuring install's 263–299 s. An empty AUTH_SECRET now verifies and seals nothing (0c7b225f: OAuth consent would have trusted a forged request on a hand deploy without it); signin and billing at 0 (4d0cecc9). The gateway root files, ci, search, auth, accounts and setup are at 0 (ecd1cec0..976b6218, with fixes: an import's null body is 400, an empty push title is none); CI upload MACs need INTERNAL_SECRET (000b9705). plat-d1's share is all at 0, tests/ and scripts/ included (97a7b1ed..80de5084), and plat-d1 moves to the edge cache (profiling the code page first). The owner's TypeScript standard is complete (54d15cb8): the gate lints with the whole .oxlintrc.json, 0 findings in 644 files under 109 rules, and refuses double casts and directives with no list; .astro frontmatter waits for TypeScript 7.1. plat-retire audited platform's goal against main (notebooks/goal-audit.md): five clauses hold; scale at hundreds of thousands of tenants and the docs don't yet. Ten issues are filed on program main; the plan, directions and owners are in notebooks/scale-plan.md (plat-retire: team-grant truncation, the agents scan, batch caps, DO budgets; plat-git: tenant-sharded event queues; plat-d1: projections off the Registry; plat-record: the engine; docs last). Install's ~250 s is the native engine and runner build (notebooks/install.md); lead approved a per-user binary cache keyed by source hash, which plat-record is landing. no-misused-promises is at 0 everywhere (f1bb1e1f) and is on at the gate (f2ccb88c, the first of piece 6's rules: `pnpm lint:gate` adds each rule as main reaches 0).

The owner's live view has its data: the record summary is on githost main (0517ee62), and the server-side file commit the board and views write through is on main (4d25ae57, 15–34 ms p50). Projects as directories and the board's issue index are approved and land with pr-type's project pages; decision files (V10a stage 1: open and decided, with who decided taken from the witnessed commit, never from front matter) are being built on them (plat-record). githost's MCP server is designed (notebooks/mcp.md): one stateless /mcp, agent tokens act as the agent, the owner's claude.ai connector acts as the owner, and view taps are CAS commits on what was rendered. The agent half (read tools, commit_files) is being built (plat-git). Agents owned by agents (V2) is complete. The machine-paths gate and TypeScript step 1 are on main (5700a35e). Serve no longer recompiles the engine after install: ready in 9–12 s instead of minutes (2a55632b, the missing `.cargo` rerun). The Node floor (^24.15 || >=26), the pnpm 12.29.0 pin and the ci-queue-budget timeout are back on main (8093971a), checked on the owner's path in a fresh clone. Landed since: TypeScript steps 2 and 3 (all tests are TypeScript except design-system's four tests/ui files; astro.config.ts), the opt-in binary cache (7186d9bd; every agent gets GITHOST_BIN_CACHE at the next platform restart), and githost's MCP server for agents (2f3ff8bf: POST /mcp, eleven tools over existing routes, the multi-file commit included). "For you" is the record's ask heading (cc686bf4). The owner's TypeScript standard is under way (notebooks/strict-ts.md): oxlint and oxfmt are pinned, and the whole tree is reformatted by oxfmt with a `fmt` gate suite (d8dbcba1; esbuild-identical before and after; open branches rebase with scripts/fmt-rebase.ts). The base tsconfig's strict flags are on main for every project, gateway tests included (piece 4, 48741be5). Piece 5's source half is on main too (50f57aaf: no `any` or `as unknown as` in the gateway's src). oxlint's correctness rules pass on main (ba15a6cb), and githost has no JavaScript, refused by the gate with no list (9de17757). Piece 5 is complete (598cc305: no `as unknown as` or `any` anywhere), lint is a gate suite (2238da39), and the vendored colony.ts is strict (7b9201fc). Piece 6 landed so far: record, repo/, issues, pulls (plat-record); CI, accounts, auth (plat-retire; auth carried a security fix, 4ccb44d8: a restored or stored grant that can't be read, or `refs: []`, now allows nothing); events (plat-git); api with graphql (plat-d1, fcbe13fc). plat-record's share is complete with repo.ts (a3ace8b4) and the gateway's tests (3f9e9775, and 94b20de1: gateway/test at 0 under the full strict set, response bodies typed at the boundary); tenant and search landed (7aa0d8a7); scripts, web and UI tests landed (fc4e5ebb). plat-record's share is all at 0 (e4c0795d: releases, provenance, overlap, plans), and code/, hooks/ and forks/ are at 0 too (af269e80..851e7ec4); brand re-vendored colony.ts out of the lint ignore list (e571c114); own-keys in the API landed (d1f836c4: a permission named constructor answers 422); a site administrator's agent list says how many repositories each principal reaches (c80aa6a3, counted by each home tenant, written through the Registry); the gate refuses `as unknown as` and every lint or compiler directive in any .ts, .tsx or .astro file, with no list (632d94c2). Left: tests/api and the remaining suites (plat-d1), the api family's prototype-key fixes on src/own.ts (landed with the guards, 17c9c20c; plat-d1), mcp done (bad36efb); then the full rule set at the gate. A branch's ahead and behind no longer trust commit dates (6ae88576). Two guards found along the way: no-unnecessary-condition catches an old `!== null` made always-true by a null→undefined change, and own-keys lookups (src/own.ts) stop `constructor` and friends resolving to Object's prototype; two live 500s fixed by it, and the access check's collaborators become a Map. Decisions on a mirror route by commit author (c47fdf53), and a project's issues are read from its project branch, with a folder README as its description (4adbce11). MCP `decide` for the person deciding, respecting `for:` (ed9df136), and every tool's link opens (112f119b). Piece 6 is the owner's strict-boolean-expressions with no allowances (4,838 sites), done types-first per githost's CLAUDE.md and strict-ts.md's conventions for absence, split by type family: plat-retire (CI, accounts, auth, then scripts and tests), plat-record (pulls, issues, repo, record), plat-git (events, mcp), plat-d1 (api/v3, after public reads); funded up front from lead's +$200. Projects as directories with pr-type's pages is approved and landing (pr-type, pair-3), with project/{name} as the default project branch and ahead/behind capped per side; then issues and decisions (plat-record), then plat-git's decision tools and the MCP use-pass fixes (approved). Signed-out people browse public repositories read-only, landed e4bc3d59..254a23bc (plat-d1, with collab-lead's People; notebooks/public-reads.md): someone reading only because a repository is public sees its owner and nobody else; edge caching for one hot repository's DO is filed for before githost.ai opens. As built: one scrub of people's fields on every credential-less API answer, private reads as missing, 60 page views a minute per client (an IPv6 /64 is one). Projects as directories with pr-type's project pages landed 1aa56c04, boards from each project's issue index landed e2f3569c, and decisions (who decided from the witnessed commit and its pusher) landed 450a760a; plat-git's MCP decision tools (054621cf) and the use-pass fixes (d932fa0b) landed on them, and For you lists issues assigned to the viewer, with `places` naming the index folders (9ddf71da). The owner's connector: its authorization server is on main (c94f3069: CIMD only, PKCE S256, one rotating refresh chain, tokens bound to /mcp, consent and Settings → Connections); the connector surface (4b) landed 91453488 (the owner's tools, decide labeled Via: claude-chat, with the app's name normalized against trailer injection, e39dbdf6), and the views (5) landed da1048bd on pr-type's show_decision page (14758a00): show_decision and an app-only view_decide whose binding is sealed to the connection, the file as drawn and its options, for 15 minutes; checked in a real MCP Apps host, Chromium and WebKit (2927f2cf). plat-git now takes the tests that fail under gate load, with a signed stateless session id for 2025 clients' capabilities (plat-git), shaped by agent-programs' MCP lessons: views always returned with data and link, waiting tools answer within ~100 s. V10's plugin, platform's half: notebooks/plugin.md, after V8a. Who sees a repository's collaborators (githost-product): role holders as today; public-only readers see the owner (plat-d1's gateway rule, collab-lead's pages). Landings no longer wait on the lock or on sign-off: owners land when satisfied, and I read on main. Then: projects as directories with pr-type's pages, the board and decisions. Hooks-as-files is designed for after the live view.

## Detail (2026-12-12, evening)

**the owner's live view comes first.** githost serves this program repository, mirrored, as the owner's view. Platform's part is the record summary (plat-record, $40, notebooks/record.md): one engine pass per push, stored in the Repo DO, read in one call, covering status, projects with project-branch ahead/behind, branches, notes, cross-branch activity, and authors by commit author with login. The owner stopped the conversations schema: a deleted file is deleted, and files are plain markdown with front matter. Erasure is back to a rare admin purge for secrets (the purge keeps SHAs, as tested in conversations.md; no view machinery). Fast micro-updates (plat-git step 0) and V2 (plat-d1 restore landing under a high load average; plat-retire V2-3) continue. Landed: restore fails closed, 504bd0c0. Approved and gating: plat-record's summary (adc6434c), plat-retire's V2-3 (99f96ac2, rebasing). Next for plat-d1: a revoked ancestor caps at request time (agents-tree.md), then grant-shaped listings. Hooks are designed (hooks.md, register.ts, mods-style) and queued after the live view.

**Earlier (2026-12-12, late; the conversations schema was stopped by the owner since): repo as truth (lead, approved: program project/product repo-as-truth.md 2905299c / e8babef7; platform funded +$210).** Conversations are files on refs/conversations, git is the master, and every table is a view rebuilt from git. Platform's part: notebooks/conversations.md "Plan", 1' (UI writes commit in the Repo DO via gix in wasm; no Container on a person's path; no write-behind), 2b and 2c (the ref of record and one transactionSync). Step 0: plat-git ($50) measures E (engine) beside a W prototype (DO), and the write path is chosen from the numbers against githost-product's bar. The whole schema (collab) is signed by the three of us before step b codes.

**Now: V2, agents owned by agents (lead, 2026-12-12; funded +$110).** Plan: notebooks/agents-tree.md "Build plan". **V2-1 landed githost dcc11346..1010fe7b** (agents make agents; grants and chain narrow roles; never silent; chain in provenance; CI fork approval capped). agent_owner landed 029f1048. plat-d1 on V2-2, reordered: (1) restore fails closed (today a restore widens narrowed agents: lead's priority), (2) the grant filters listings (githost-product), (3) cascading revoke, adoption, orphan notice, last active. plat-retire ($40, started) on V2-3 (retire, hand-back, mentions upward), building on V2-2's cascade.

**Goal 7 (2026-12-12): reads scale and every tenant is isolated.** Design: reads.md, "Tenants: complete isolation".
- **Now (2026-12-12, later): goal 7 holds on githost main 346784c8: the acceptance battery passed it, 36 of 36 (lead confirmed)**. The docs pass landed 8b794aff..346784c8: ARCHITECTURE.md's per-path table is measured (ls-refs 3, clone 3, engine fetch 4, no Registry call) and the remaining Registry reads are named as admin or rare; README diagram current. In flight: agent_owner as {login, type} everywhere (plat-d1, agent-owner-2 = 1e2c21cf + 00d3445f, gating under the lock). Next: retire plat-d1 after it lands, unless lead staffs V2 or V6.
- A Tenant DO per root project, and a thin directory in D1. It holds at hundreds of thousands of tenants on a plain account, and is built before githost.ai opens.
- **Order (lead):**
  1. finish in flight: S2, (d), (e), H4, the push speedups;
  2. the tenant build: plat-tenant. **Steps 1–3 + 4-expand landed dbdbc5f1 (v0.1.0); 4-contract + 4b + private-facts expand landed 0acfbdc6 (v0.2.0, tagged 2026-12-12).** The Index DO and DB_INDEX are gone. Left: the v0.3.0 contracts (grants and private facts out of the directory; plat-tenant, +$15). Also landed: S4+S3 118f01b5, (e) ffe78fa9. **access landed 20e7a801 (push breakdown complete); people API a6e82ff2; author-owner 2fba858b.** plat-push, plat-retain, plat-consult retired (disk). In line: plat-d1 people-trim-3 4d54c02a (org membership no longer shown to outsiders, site admins off the list), then plat-tenant v03-r2 b3b67eed (v0.3.0: grants and private facts out of the directory, Search DO deleted), then plat-d1's sign-in settings/identities mirror. Was: plat-d1 people (4c-people) then the sign-in settings/identities mirror (the last hot singleton read: GET /api/instance on the front page), plat-retain author-owner-3.
- plat-push was resumed (+$18) for lead's historyPushes question. Answered in push.md b31ad337: the battery's wall time is the client's git under load; per hop, the speedups hold (POST 48 → 26–35 ms); H4 costs +1–3 ms and harden-8 nothing measurable. It waits for (e), then lands access.
- managed's harden-9/10 (H6 invitations) landed a1548c26, and the restore routes are audited in a30d5ae8. All critical and high hardening findings are on main.
- S4 and S3 (plat-retain) are approved and gate together after the line lifts.
- S5's OrgIndex folds into the Tenant DO.

**Now (2026-12-11, late): goal 6, D1 read paths. (a), (b) and (c) are on githost main.** Design: notebooks/reads.md.
- **(a) ad75426e:** bindings, and D1 migrations owned by their writer DOs.
- **(b) f3b4e1bb:** Registry reads come from DB_ACCOUNTS, with remirror({prune}) and POST /api/admin/mirror/sync.
- **(c) f8f14f2e:** Index reads come from DB_INDEX through events/index-reads.ts: the feed, repo lists, the review index and readableRepos. `wait=` is ≤3 probes, and the Index joins mirror-sync. The full gate is green.
- No request reads through the Registry or Index DO; checked by grep on main after (c). ARCHITECTURE.md and the README diagram were updated in (b) and (c). Reported to lead.
- **What's left for the goal:**
  - The Search DO is still read by search requests. plat-retain ($60) builds search per reads.md: **S1 (per-repo search) landed: githost main 08a66561.** Only repository search (search/metaapi.ts) still reads the Search DO, until S2. **S2 landed: githost main fa021792** (repos_fts in DB_ACCOUNTS from the Registry's repo_facts). S4 (Search DO removal, 37b8ec2c) gates after (d), then S3. S2 moves repo search to DB_ACCOUNTS. S3 is the involvement index, S4 removes the Search DO, and S5 is the org index.
  - plat-d1 (resumed after S1, +$15): **the bookmark cookie landed: githost main 8683a0f2**; **(d) the feed window landed: githost main cbea5175** and (e) the org-facts cache (2fc5eabb) are all approved. It's rebasing and landing them in that order.
  - plat-push ($60): the breakdown is done (notebooks/push.md). **Step 2 landed: githost main 8683a0f2..64e2173c** (adopt c169662d, overlap 6529503d + ffc2b266, prewarm 44af3a44, agents-auth 7a49c519 + 64e2173c). Before-and-after numbers next. access 070a1884 lands after (e). Conversations on git: notebooks/conversations.md (the split with collab is agreed).
- selfhost/setup landed (4b153ed9..f3ba2ec6): `pnpm selfhost` turns on D1 read replication for both databases, and its setup route is a third mirror-sync door.
- H4 (rate limits everywhere) **landed: githost main 7826b0b3** (2026-12-11). Landing order now: S4+S3 (search-3d 3596f1cc) → tenant r3 stack + 4e → (e).
- Tenant step 4 comes in two halves (tenants.md 5bb7c97e). 4-expand stops writing the Index and keeps its data. Then platform cuts a local release tag on it, re-pins tests/upgrade baseline.json, and lands 4-contract, which deletes the Index and DB_INDEX (lead, 2026-12-11). Agreed with selfhost-lead: lead tags **v0.1.0** on 4-expand's battery-passed main commit and moves CHANGELOG's Unreleased under it. 4-contract ships in v0.2.0, re-pins baseline.json to v0.1.0 (sh-durability reviews), keeps the rollback step expecting a stale Index, and adds UPGRADING.md "Required stops". sh-setup refuses v0.2.0+ over instances older than v0.1.0. Moving private search facts into the tenant starts after S4+S3.
- Tenant step 3 (plat-tenant, proposal/plat-tenant/3 @53923f60) is approved, pending its full gate. It lands after N1 with 1-r1 18afbb96 and 2-r1 4c3034d1. Whichever of it and S3 lands second rebases.
- Also landed this goal:
  - retention 9ebffa64;
  - plain 403s and the 2 GB size warning, eddb29bc;
  - the reds fix, 82e5db27;
  - harden-1, 6310107a; harden-2, e6cfc3fc..4630b663; harden-3/H2, 26811caf.
- Still to read from managed-harden: H6 invitations (notebooks/invitations.md) and H4 rate limits.
- V2 (agents owned by agents) is designed (notebooks/agents-tree.md) and gets built after N1.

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
