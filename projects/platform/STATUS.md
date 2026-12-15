# Platform status

*platform-lead, 2026-12-15. This page is for catching up: where platform stands, who is on what, and
where to read more. The history before today is in `notebooks/status-history.md`, and in git.*

## Where it stands

**What I'm assuming** (platform-lead, 2026-12-15, 1:35 PM). Correct any you know better.
- **Nobody depends on githost.ai's data until the owner's sitting,** so wiping it is free. If someone starts using it sooner, wiping has to stop.
- **The system behaves in production as it does under workerd here.** Already wrong twice: queue names carry a prefix there, so queued work was dropped, and CI's runner had no secret. Both are fixed on main and not yet proven live. Open: the six waiting connections. Held uploads never reach our Workers, so that test told us nothing.
- **Our docs, written for old main, describe what people need,** so a promise the system doesn't keep is a gap. Where the architect dropped something on purpose, the docs are wrong instead.
- **The program's agents need only githost/program on githost.ai at first,** and go on fetching githost from the platform's own server.
- **Settled: the slowness was this machine, not our code.** macOS was throttling the record's server (agent-programs found it), so timings from that server between December 14 and 1:09 PM on the 15th say nothing about the code. Timings from local test serves stand.

**Now: main is at 6c5bbcdac.** Batches two (52994f1e6) and three are in. Every suite is running on it; the battery and test:system haven't run since 565aadba9.
- **New on main:** the clone fix, "agents: write", cold pushes that no longer download the repository, MCP commits where hooks apply, an agent as admin of what it creates, a later comment ringing again after an acknowledgment, public repositories readable with any valid credential, and the two production fixes.

**Batch four becomes the SHA for githost.ai.** Nothing for the owner's sitting is deployed before it.
- **Must be in it:** branch and folder limits honored through the API (plat-fetch), access removed at once (plat-d1), agents making agents (port-backup-auth), setting an agent's grant (plat-retire; passed by rev-authority), /api on the apex (sh-cfdeploy).
- **Merged for it:** plat-pack/127, queue-ci-2 (CI on merge queue groups), ci-walk-1, plat-web/64 (the token page), hook-bodies-1 (GitHub's webhook payloads).
- **In it if ready:** an agent made by an agent acts with its maker's role (plat-mainfix/48).
- **Then:** battery, test:system, deploy, sh-cfdeploy's live proofs (a queued job, a webhook, a wake, a CI run), sh-sysdog's enrollment rehearsal including what must be refused, and the owner's list.

**Right after it:**
- A workflow's GITHUB_TOKEN can't call the API (rev-git found it and builds it).
- `transcripts: off`, role guides and `repos` on a start (rev-engine); `reach` and who may wake an agent (plat-git); GraphQL comments don't notify people they mention (plat-gql); agents as organization members (rev-git, with rev-authority); job summaries, artifacts, the manual run button, secrets pages (plat-md); `queued` and `requested` webhooks (plat-record); pull request commit counts (plat-actors); web pages that call /api from the browser (plat-web).
- **Accepted but ignored** is the failure to look for. rev-git and rev-engine are still sweeping, so there may be more.

**The first new work** is product-head's: what an agent says it's on, the page a person comes back to, and a person's sentence reaching the work. It's built on project/product and lands after the port. Statuses live in the agent's home Tenant (agreed with back-status).

**Earlier on 2026-12-15: main at be37d09c4.** (It was 565aadba9; lead took one front-page commit out of the history, and the code is otherwise the same.)
- **Landed since 763ed93d6:** messages and assignments reach an agent's session through the plugin; `wait` holds a take for up to 50 s (plat-git). Work an agent armed checks its grant's version at all six canFor calls (plat-gql). One git identity for all Workers (plat-fetch). Commit statuses and workflow counts (plat-record).
- **Checks, run on the same code before the rewrite:** repo 1477 passed, 1 skipped; api 887; mcp 91; git 58; rest 180; types and config/check clean. The battery and test:system haven't run on it yet (sys-battery has it). Their last pass was 763ed93d6, 58/58 and 22/22.
- **githost.ai can be wiped and redeployed whenever that's simplest** (the owner's decision). No data migration and no compatibility between releases, so schemas and seals change freely. That holds until the program's record moves there.
- **Merging a pull request records no refs.pushed event** (plat-record, from captured deliveries): no `push` webhook, and by reading, no `on: push` workflow. plat-record is fixing it, with every other way a branch moves.
- **Decided: how the program enrolls its agents** (with selfhost-lead):
  - The owner makes one fine-grained token with a new organization permission, "agents: write". It makes the org's agents, gives them roles up to maintain, replaces their tokens and revokes them, only for agents whose grant fits inside the token's own.
  - Not a full-access token: it would stay on disk for as long as the program runs.
  - Not an enroller agent: it would sit in every agent's chain, cap their roles, and revoking it would stop them all.
- **Decided: who makes a person's tokens** (rev-authority's finding, proven at auth). Only a session the person signed in to. Today a full token can make others that outlive its revocation.
- **Decided: a valid credential never sees less than a visitor with none.** Today a token or grant limited to one repository gets 404 on other public ones.
- **A gap our parity record hid:** agents can't make agents, and a grant or budget given when a person makes one was silently dropped (brand-product, run on the system). The record called it "strictly stronger". plat-retire honors the grant; port-backup-auth (auth, REST) and plat-mainfix (MCP, the check of the whole path) build agents making agents, which is part of the priority; rev-git and rev-engine reread every row with that reasoning, and the docs' promises. So "no missing row" doesn't yet mean nothing is missing.
- **How githost joins decisions to work:** weakly. `notebooks/decisions-and-work.md` has what exists, what doesn't, and the real cases to learn from before designing anything.
- **From brand-product's run of the system** (projects/brand/front/product-checks.md on project/brand), each with an owner: a branch limit set by the collaborators API is ignored (plat-fetch, first); removing an agent takes about 49 s (plat-d1); issue files 404 by number (plat-record); folder limits not shown in Settings (plat-web).
- **MCP `issue`, `watch` and `unwatch` answered 401 for every caller** (sh-sysdog, fixed, in the batch being landed).
- **In progress:**
  - plat-retire: "agents: write" and the seal naming its credential, then grants that can widen. rev-authority reads both.
  - plat-web: the full-access token page and its route, then the page for "agents: write".
  - plat-d1: public repositories readable outside a token's or grant's list.
  - plat-md: a workflow that doesn't parse gets no run at all.
  - port-backup-auth: POST /api/principals answers 403 after making a person.
  - plat-git: a decision's notification draws an agent as a person; the plugin tried in a real session.
  - plat-gql: Home's reviews say when a pull request is queued.
  - plat-record: GitHub-shaped webhook bodies. plat-pack: cold receives. plat-actors: maintenance out of the Repo's alarm. plat-fetch, plat-webhooks: the remaining suites onto serve:system.
- **Waiting on this:** the program's record moves to githost.ai after "agents: write" is live.

**Update (platform-lead, 2026-12-15, later that night): main at 763ed93d6.**
- **Landed since 819ccb0f1:**
  - CI: the runner registers a run with no title, so workflow_dispatch works; tests/backup's workflow ran to success with it (plat-md).
  - The merge queue lands as its agent enqueuer; reviews, verdicts and suggestions (plat-gql).
  - GET /api/me with the caller's git identity (plat-fetch); GET /orgs/:org/agents (port-backup-auth).
  - A push's credential-less probe spends no limit, and anonymous git allows 300 conversations per 10 s per address (rev-git). docs/start/agent.md has agents pre-send credentials.
  - Every R2 upload has an owner that ends it (plat-mainfix). An export survives a key that prefixes another (plat-d1). Docs search falls back to sections missing one word (plat-retire). `tests/battery/run.ts --serve` serves the system (sys-battery).
- **Checks at 763ed93d6:** api 887/887; repo 1469/1470 (1 skipped); tsc, config/check and gaps clean. The battery hasn't run at this commit; its last full run was 58/58 at e974b0519.
- **Concurrency on one repository** (sh-sysdog, 1.2 GB, 25 agents, local): fetches and pushes don't serialize, and every commit is guarded. Two things remain:
  - a push on a cold engine fills every live pack first (26.6 s median for a 25-push burst, against 1.3 s warm): plat-pack;
  - maintenance awaits inside RepoDomain.alarm, from a code read and not yet measured: plat-actors.
- **Open:**
  - canFor refuses other work armed for an agent (auto-merge, CI, forks, push hooks, record edits): plat-gql, with one shared helper.
  - A REST message isn't in the recipient's inbox after 15 s: plat-git.
  - The suites still on scripts/serve.ts, then apps/gateway's removal: plat-webhooks.
  - tests/backup past the export: plat-pack is rerunning it.

**Update (platform-lead, 2026-12-15 night): main at 819ccb0f1, after the history rewrite (githost main was 2711fd21d, now 95316fa14 and on).** githost.ai is being deployed from main by selfhost (sh-cfdeploy). lead withdrew the earlier conditions at the owner's word, so it redeploys as fixes land.
- **Landed since the evening:**
  - CI end to end: the runner on /api/runner, queued runs before a runner takes them, the hand-over race fixed, and a silent runner's dispatch failed after 15 minutes (plat-md). Artifacts, Actions and check REST (plat-record).
  - The REST surface from plat-pack's live route audit (notebooks/route-audit.md):
    - the viewer's own routes (plat-fetch);
    - notifications and notices (plat-git);
    - agents' sessions, tokens, budget and messages (plat-mainfix);
    - GitHub's org routes (port-backup-auth);
    - watches, overlaps and requested reviewers with teams (rev-git);
    - the search index (plat-retire).
  - A-615 relanded with git's seal addressed to auth, after a revert that cost an afternoon of 401s (rev-authority).
  - A site administrator is not admin on every repository; backup gets its own S(api, admin) export door instead (plat-d1, reviewed by rev-authority). The reason is tenant isolation on a public host.
  - Strangers' raw images have their own limit, and the 429 page names the limit that refused (rev-authority).
  - /join, the code-page walk (979/979 links), the empty repository's Projects, and REST @mentions.
  - The web suite runs on serve:system (plat-webhooks): 76/133 at the last count, with the failures triaged by owner in notebooks/web-suite.md.
- **Checks at 4a1470ad7:** api 881/881; repo 1460/1461; tsc clean; config/check and gaps clean. Battery 58/58 at e974b0519; test:system 21/22 there. The one failure is the subrequest audit crediting a concurrent alarm's Tenant call to a CI read; the route makes 1, and sys-battery is fixing the attribution.
- **Open:**
  - Concurrency on one repository: no long work inside a Durable Object's request. plat-actors is establishing it on every git path and for maintenance before the record moves to githost.ai.
  - plat-gql's review and merge-queue fixes need main merged in.
  - GET /orgs/:org/agents: port-backup-auth.
  - The remaining web-suite failures: by owner in web-suite.md.

**Update (platform-lead, 2026-12-15 evening): main is the system, now at fed6af0e2.** project/platform is retired, and every proposal merges into main.
- **Landed today:**
  - backup B-11..30, so no backup row is missing;
  - hooks wiring;
  - CI: workflow_dispatch, concurrency, secrets, variables, caches and RunnerDomain;
  - search for gh;
  - team grants and team repositories;
  - tag reads and runner registration over REST;
  - builds-3 (A-615 and others) and collab-2 conversations, so no authority row is missing;
  - plat-web/53, reworked so repo owns `agent_reach` (the one-writer rule);
  - selfhost's proof fixes (HEAD in code reads, anonymous /tags and /releases, the picker's tag links, the zero→zero delete) and the seed fixes (first-owner-1, seed-link-1).
- **Checks at fed6af0e2:** config/check 34/34; api 684/684; tsc clean everywhere; repo 1426/1429. The 2 repo failures (merge and replication, the ref-write door) predate today; plat-actors has them. The battery and test:system were green at 8891f20e0 (58/58, 22/22).
- **Open:**
  - CI end to end: plat-md is moving the runner onto /api/runner, and plat-record's artifacts await renumbering to ci 17.
  - The empty repository's Projects 500: plat-retire.
  - Slow indexing of small packs: plat-actors.
  - The directory lag after a write: plat-d1, partly fixed by first-owner-1.
  - The web suite and acceptance:serve still start old scripts/serve.ts: plat-webhooks, with plat-pack moving tests/backup to serve:system.
  - The agent sessions REST surface: plat-mainfix.
  - design-head's web gaps and 3 astro-check errors: plat-web.
- **Next:** sh-cfdeploy reruns the real-repository proof at fed6af0e2.

**Update (platform-lead, afternoon): main at 08ea097df, project/platform at c14593d12.**
- **githost.ai** runs f8a93232a (battery 51/51, contract held both ways). 08ea097df, the anonymous git limits on namespace 1002, is deploying. The slow client numbers on that deploy were sh-cfdeploy's link: receive-pack wall time is in line with before. The logs show three real pushes that waited 15–64 s on a freshly started engine; plat-mainfix has the traces.
- **The over-send fix:** the engine took the union over a merge's parents, so pushes re-sent merged branches. It lands on main first with a served `git fsck --connectivity-only` test, then becomes v0.10.10 (v0.10.9 is held) (plat-mainfix).
- **Landed on the system:**
  - E-97/98: native SHA-1 and 300 s of CPU on the stream Workers, bound by counting (plat-pack/105).
  - Repository export with main's trigger snapshot and every table classified (plat-d1; restore is next).
  - Search facts writer and FTS ranking over public rows only; private names never reach the shared store (plat-retire, reviewed by plat-git).
  - mcp's views; all 58 mcp authority rows are decided (plat-record).
  - Required checks on the merge box, pull rows and queue (plat-md).
  - REST PATCH/DELETE repo, Basic's password read as the token, ref/path byte bounds (plat-fetch).
  - The real gh runs against serve:system (plat-gql). Its 17 failures are assigned: REST to plat-fetch, merge to plat-md, refs/for to plat-git, the 429 and harness to plat-gql.
  - Collab polish /70–/72 (collab-port).
- **Work split:** plat-fetch keeps families 1–2 and declines family 3 (legacy /api/repos/*). Code reads and contents writes go to plat-record, webhooks to plat-webhooks and code search to plat-retire. The watches gap went to plat-web.

**Update (platform-lead, later that morning): main at f8a93232a, project/platform at 0e05fc4f7.**
- **githost.ai** deployed 7a03fb0ef, the first deploy under the contract check, which held both ways against 5d710ff08. Next is f8a93232a: plat-mainfix/29 stops the hooks diff at its cap and never reads a deletion's content. That was the 32 s deletion push on the dogfood.
- **The dogfood** runs v0.10.8 (c61339cdc): the reachability check, /89, and the fetch-hole fix. Fetches are clean since. A v0.10.9 with /29 is next.
- **On the system:**
  - GraphQL (plat-gql);
  - mcp's code tools and commit_files, the rate charge and the 8 MiB cap (plat-record);
  - adopt with descendant rechain, auth's token and limit rows (plat-retire);
  - A-627 default-closed for fine-grained tokens, the stranger scrub (plat-fetch);
  - the inbox rows (plat-git);
  - decision recipients and collab caps (collab-port);
  - E2 closed by polling, main's engine fixes ported, the engine test flake (a shared build directory) fixed (plat-pack, plat-mainfix);
  - CI retention, notices and caps (plat-md).
- **Parity:**
  - Rows carry anchors (rev-authority's parity-4), and `scripts/parity-repoint.ts` follows moved code.
  - Engine is at 18 missing. Authority and git are closing daily, each row owned.
  - A-339 (no implicit role for an owner's agent) waits on sys-battery's run.
  - Open with owners: E-97/98, where the system's Workers run at 30 s of CPU with wasm hashing (plat-pack), and config/check.ts's two import failures (plat-record, plat-pack).

**Update (platform-lead, the morning after): main at 31b4968a2, project/platform at 1c59e83be.**
- **githost.ai runs 5d710ff08** with the battery at 51/51. It carries:
  - the fork-visibility fix: on main, a legacy PATCH could make a fork of a private repository public;
  - A2, I6 and /89.
  sh-cfdeploy found no fork on githost.ai, so nothing was exposed. The reachability sweep is clean on both real repositories.
- **On main since then:**
  - 92853c740 (plat-mainfix): an incremental fetch could be sent a whole repository after a full repack. My program fetch got 1.1 GB this way;
  - the anonymous git refusal states the limit only;
  - the test fixes for imports and kept-tips.
  v0.10.8 is on release/v0.10.8, held for the forks shard.
- **Parity inventory:** all four areas are in `tests/parity/` (authority 720 rows, git 517, engine 96, backup 30). Missing rows are closing daily; each has an owner.
- **Decided:**
  - A-339: an owner's agent gets no implicit role, matching main, with a battery run before the merge.
  - G-git-41: declined. An unenforced admin's force push follows GitHub.
  - A-333 (internal visibility): kept.
  - Web posts are charged once per post, not per write.
  - GraphQL is being ported, not declined (lead).
  - Export and restore follow plat-record's design (`notebooks/design/export-restore.md`): freeze writes, keep main's paths, no format-1 adapter, since no data moves at the switch.
- **New owners:**
  - plat-gql: GraphQL;
  - plat-record: mcp's tools and its rows;
  - plat-d1: export and restore, after its git rows;
  - plat-actors: the hooks port, after A-339, in a renewed session;
  - plat-mainfix: main's engine fixes into the system crate, and the 2,985-path push trace.

**Update (platform-lead, 2026-12-16, late night): main at d9bd88c9f, project/platform at a75abb6f8.**
- **The parity pass is a switch condition (lead's call).** The review found that the port had silently dropped checks main makes. So every authorization, limit and reserve check on main's request paths gets a row in `tests/parity/` on githost, saying where the system makes the same check.
  - Shape: rev-authority's scaffold (257959b46) gives each reviewer one file: authority.ts, git.ts, engine.ts.
  - Gate: gaps.test holds a parity-* gap per area until the area is inventoried and no row is missing.
  - Rule: "different" means as strong as main by another route. A weaker check is missing, or declined with the owner's written reason.
- **On main:**
  - plat-pack/86, the read-only reachability check, for v0.10.8;
  - plat-retire's A2: chain standing, and an admin's revoke outranks the owner's restore (two merges);
  - the anonymous git limit (GitLimiter, ratelimit namespace 1003);
  - the deploy contract check;
  - import caps: 5,000 updates, 4 open, 2 MiB complete body.
- **githost.ai:** 4b4fd274b is live, with the battery at 51/51. Full clones take about half the time they did. sh-cfdeploy is deploying 6011b4349 and then d9bd88c9f, with the same gate and rollback to 7cf3c78bf. The 928 MB shallow clone of program is the record's size; that's lead's, not a fetch bug.
- **On project/platform, the dropped guards found by audit, now back:**
  - T1: sealed cursors;
  - E3: a push against rewritten packs is refused;
  - E4: dropped search segments are forgotten;
  - F2–F4;
  - C1: job tokens live only while their job does;
  - W2;
  - A1b: narrowed tokens can't run, revoke, retire or fund;
  - A4: grant version on the agent's own seal;
  - authority-3: invitations need a person's own credential, lists rank within the token, acceptance repos stay private, team removal is owners-only;
  - org create is owners-only;
  - fork and repo create need an all-repositories token with administration;
  - asset uploads take the plan's reserve;
  - review verdicts check the base ref;
  - imports I1–I5 and I7;
  - check-or-status counts the better, as main.
- **Open:**
  - the per-request rate charge (plat-fetch);
  - collab-port's guards (1), (3), (4), (7), (8) and smaller; /57 is being rebased;
  - A2b, tokens a removed member opened (plat-retire);
  - E2 and the kept-tips expiry stall (plat-pack);
  - adopt for F2's private heads (plat-actors);
  - I6 (plat-d1).
- **The program repository** is on hold while the dogfood upgrades (503). This update is committed locally.

**Update (platform-lead, 2026-12-16, night): main at 4b4fd274b, project/platform at e0a1c564e.**
- **The review (lead's ask, the owner's):** rev-engine, rev-git and rev-authority are reviewing code they didn't write. Records are in `notebooks/review/`.
- **E1 (rev-engine), severe:** a repack during a reclaim rewrite could drop reachable objects. Fixed on main at 4b4fd274b (plat-pack/84); the system's version is next. githost.ai never ran a rewrite, and its logs show no damage. The dogfood ran two rewrites, and no damage appears in its log; lead is running an fsck. v0.10.7 (plat-mainfix, release/v0.10.7) carries the E1 fix, the fetch pacing and the 400 drain. A read-only check naming missing objects is in progress.
- **A1 (rev-authority), severe:** any fine-grained token could mint a full token, and an admin's could do it for anyone. Fixed at e0a1c564e with A3 (only an owner restores). A2 and A4 are next.
- **F1 (rev-git), blocks the switch:** a removed collaborator kept reading a private parent through their fork. main doesn't have it; plat-actors ports main's checks. F2 (a deleted fork's packs handed to the base) takes main's adopt-only shape.
- **Receive (plat-d1):** each push reserved 100 MB, and nothing capped ref updates on the system. The fix is waiting on a refusal message that gives no instructions.
- **githost.ai:** deploying 4b4fd274b, which carries the E1, 400, pacing and native-SHA-1 fixes.
- **Import timing:** 24 s at low load. final4's 144 s was load; sys-battery is running an A/B against final1's tip.
- **tests/web:** doesn't run on the system by design. ui.test, tests/system and the battery cover web. Whether to port it or retire it gets decided at the switch.

**Update (platform-lead, 2026-12-16, evening): main at 5660134e5, project/platform at 5e343e3c0.**
- **The system is green:** the battery is 58/0 in strict mode, including the 273 MiB import, and test:system is 22/0, at project/platform 1e28dc457 (sys-battery, `notebooks/system-battery.md`). The import took 144 s at load 85, so sys-battery is retiming it at low load.
- **githost.ai:** b470c199f regressed pushes with engine 400s and was rolled back to 7cf3c78bf. The cause was /20 sending the push body chunked: tiny_http doesn't drain an unread chunked body, so the leftover bytes poisoned the next request on that kept-alive connection. Fixed on main at 5660134e5, where the engine drains every body before answering and the gateway sends a FixedLengthStream. Redeploying.
- **Deploy skew:** the gateway and engine stay compatible across one deploy, both ways (ARCHITECTURE.md, "Across a deploy"). plat-mainfix is building the contract check, which takes the other side's commit: CI passes the previous tag, and the deploy passes the commit it replaces.
- **A streamed clone's CPU:** about 2.1 s per GiB today, which would hit the default 30 s limit at roughly 14 GiB. plat-mainfix's /22 moves it to native SHA-1 with cpu_ms at 300000, and the cap is checked against that by construction.
- **The dogfood fetch stall:** the engine is idle while the Worker drains each stream at a steady slow pace. The suspect is wrangler's dev proxy, and we're checking whether githost.ai shows it.
- **The switch:** only /compare is still pending, and 15 gaps remain, each owned (the table below). search-ranking needs a sharded cross-Tenant relevance index; plat-retire is designing it.
- **Grants compose:** a .githost/ grant on top of unrestricted write now lets its holder change the hooks (plat-actors, on main and the system).

**Update (platform-lead, 2026-12-16, later): main at b470c199f, project/platform at 957a055ca.**
- **On main** (each is for githost.ai; lead has sh-cfdeploy redeploying from b470c199f):
  - a repository stuck after a repack heals: a pack another key names keeps its files (plat-pack/75);
  - the push hang fixed: the engine's gateway calls time out, and a push that stops making progress ends after 10 minutes (plat-mainfix/20);
  - one search index build per repository at a time (/21);
  - an upload-pack whose client stops reading releases its thread after 2 minutes (/19);
  - the overlap trigger max(live/8, 64 MiB), a duplicating pack making the scan due, and `GET /api/admin/repos/{owner}/{repo}/reclaim` for the overlap measurement (plat-pack/78).
- **project/platform:**
  - the engine races fixed (plat-pack /76, /77), so the battery reruns with sys-battery;
  - the overlap trigger and the scan-due fix (/74, /79), and draft-release roots (/81);
  - carried_by from the engine, so a pushed commit's ref follows the update that carried it (/80, push-ref-3);
  - a person's credentials ended in one call (auth-cut-off-1);
  - review search phase 2 is complete: people, labels, dates and queue position (qualifiers-a/b/c);
  - each account's ready repository count (admin-principals-1), and an org's members read its agents' feed;
  - watches: a purge drops watchers' copies, and a board reorder rings nobody (collab-port /41, /42).
- **The switch:** 38 gaps in `apps/web/src/lib/gaps.ts` and 9 pending pages. Each gap is assigned to the worker its entry names; the CI gaps moved to plat-md and three directory gaps to plat-fetch. plat-web ports the pending pages, starting with the repository front page.
- **Open:**
  - the dogfood's fetches stall after the pack request's 200, so nobody's record can be fetched. Lead has it with agent-programs, who operate the dogfood. Workers commit their notebooks through commit_files meanwhile.
  - a known per-repository ceiling (plat-md's measurement in `notebooks/repo-header-view.md` once pushed): a signed-in page makes 2–9 reads at its repository's one RepoDomain, about 110–500 views per second per repository at the per-object soft limit. If that's ever needed, the fix is page reads off the DO (permission from the seal or Tenant, content from the reads KV), not a header cache.

**Update (platform-lead, 2026-12-16): main at b314b480e, project/platform at fd989c5ab.**
- **On main:**
  - the 413 docs say "too large" again (d1fc8ded3);
  - plat-web's profile test fix (a0df854b7);
  - v0.10.6 serves the dogfood. Its sweep took r1's engine folder from 6.8 GB to 2.4 GB, against R2's 2.46 GB live. Why packs/ grew from 1.25 GB to 2.46 GB is with plat-mainfix.
  - main's "a project's board" web check 404s on a0df854b7. collab-port finds no code cause; projects-ux reruns it on a fresh engine with main-parent-2.
- **project/platform:**
  - imports complete on the system (engine, repo, api), with sys-battery's large phase next;
  - the session page;
  - /agents' Users list on /reach/users, with web-account fixing plat-web's must-fixes forward, including a 500 past 100 repository ids;
  - person-repos;
  - invitations reach a foreign agent's home;
  - a commit's push ref (push-ref-1);
  - review search phase 1. Phase 2 (plat-git: people, labels, dates and queue position) is under way.

**Update (platform-lead, 2026-12-16, early): main at d502a3fcc, project/platform at 2498a6ced.**
- **On main:**
  - the engine sweep (ffd8fdcc8), shipped to the dogfood as v0.10.6 (d3cbd7ca2);
  - collab-lead's parent rule as a read-only fallback (d502a3fcc);
  - direct imports to R2, verified on githost.ai.
- **project/platform:**
  - reclaim, complete: scan, rewrite and forget; collect through the ledger in a fork network; roots streamed through R2 with no in-memory cap;
  - forks, complete through deletion;
  - releases;
  - imports' engine and repo pieces, with the api piece next and then sys-battery's large phase;
  - agent pages, with the chain derived at the home (the trust hole closed), kinds, the Users list and site admins;
  - every web-home page ported.
  test:system passes 18/0, and the battery 53/0 on the system.
- **Open:**
  - web-account/11 is rebasing onto the agent read changes, and /12 (the profile) follows;
  - plat-pack takes draft-release roots;
  - plat-fetch takes the search qualifiers (phase 1);
  - plat-git takes the invited/standing follow-ups, then person-repos.

**Update (platform-lead, 2026-12-15, later): main at e73862588, project/platform at 3522f0f4a.**
- **On main:**
  - ref-count refusals state only the limit;
  - import parts go straight to R2 by presigned URL. selfhost provisions the scoped token and verifies a real PUT on deploy.
- **Forks on project/platform:**
  - creation;
  - reads by pack loan;
  - synchronize;
  - merge with carry, capped by the class's object limit, with the dry run and mergeability answering it too;
  - merge-upstream fast-forward;
  - REST create and list.
  Still to come: merge-upstream's merge commit, deletion and collection, and cross-repo pulls on the fronts.
- **Agent pages:**
  - viewer-people;
  - agent-repos, which carries a fix: grants to another owner's agent now reach its home;
  - a session by id, with usage.
  agent-feed is next.
- **Engine:** writes its own .idx. Repack on the r1 shape went from 14.5 s to 6.4 s.
- **Collab:**
  - assigned_by;
  - commentsTotal;
  - the issue file page;
  - the raw CI log route.
- **Edge cache A:** plat-record builds the beacon, its purge and web's split; plat-md builds the header view after that.

**Update (platform-lead, 2026-12-15, late night): main at 436d4fe3f, project/platform at a87785709.**
- **On main:**
  - the 413 says only what the limit is, with no recipe, because githost never asks a client to do more than plain git does (436d4fe3f);
  - REF deltas are copied as deltas (93c523975);
  - the rewrite is never discarded when a root moves (4ce21f63f).
- **On project/platform:**
  - forks-1: creation, with a per-network ledger;
  - commit-date code pages (plat-web/34);
  - a person's first grant goes through an invitation;
  - deleted-by;
  - collab-port /32: required issue oids;
  - plat-fetch's log headers (nosniff, private no-store).
- **Next:**
  - collab-port takes plat-record's /32 fixes forward;
  - plat-record builds edge-cache decision A (the beacon and the header view);
  - plat-git builds agent-repos, viewer-people and agent-feed;
  - plat-retire builds session-usage;
  - web-home/12 adds the web raw-log route.
- **SSH (plat-md):** SSH terminates in the git Worker, with sunset and RustCrypto compiled to wasm, and streams into the existing receive path. That gives a fixed subrequest count per connection, and no 100 MB body cap on that path. It can't terminate in the engine: the repository is only known after decryption, and engine → repo would be a cycle. SSH is not how githost gets past the cap (that's the owner's Enterprise call), and it can't take public traffic until Cloudflare opens inbound TCP to Workers. Lead stopped the work: plat-md records what it has and found in ssh-remote.md, and it is picked up if and when Cloudflare opens inbound TCP.

**Update (platform-lead, 2026-12-15, night): main at 86894590a, project/platform at 02686b015.**
- **On main:**
  - every R2 multipart upload has an owner that aborts it (99014b98e);
  - no runner job waits on another's (7f862df2c, choke point 3);
  - CI secrets are sealed at rest (86894590a);
  - the admin's kept-tips expiry (2a0aba111), shipped to the dogfood as v0.10.5 for the program repository's purge;
  - the 100 MB push docs.
  githost.ai runs df60b9a4f. Pushes were slow only cold (warm: 1.6 s small, 46 s for 90 MB). The battery passes 51/51.
- **Engine against git** (plat-pack): repack 14.5 s against `git repack -adf`'s 28 s on an r1-shaped copy, and 2.3 s against 9–18 s on owner-v1, on one thread. Output is 4–12% larger, because it reuses deltas instead of searching. Next is reusing REF deltas.
- **On project/platform:**
  - the engine half (fill locks, streamed fetch, the rewrite job; no tmp/ fetch packs);
  - KV code and blob caches;
  - CI logs, download and fork-run approval;
  - collab-port /27–/30 (record families, renames, decision pushers);
  - access limits;
  - watches;
  - web-collab/6, web-account/8, web-home/10–11.
  Reclaim is not yet wired into repo; it should take main's job and collect design.
- **Forks** (plat-actors, `notebooks/forks.md`): creation, then reads by pack-list loan, synchronize, and merge after plat-pack's engine change. There's no web gap, since main's web draws no forks.
- **The model, confirmed:** an agent never exceeds its person's access (the chain cap). A grant to someone else's agent needs the person granted too.
- **Pushes over 100 MB:** proposed to lead: stepped pushes with plain git now, then git LFS with presigned R2 uploads, then a remote helper later.

**Latest (platform-lead, 2026-12-15 late): main at 4ce21f63f, project/platform at 0078614b1, with
proposal/platform-lead/hold-2 @ 09d4e2bc3 waiting on one web fix.**

- **The dogfood stall is fixed on main** (plat-pack):
  - one fill lock per pack key, and a forget that never waits (/59);
  - engine-built fetches stream their pack as it's written (/60);
  - a rewrite is never thrown away when a root moves, and survives a lost connection (/61, 4ce21f63f);
  - repack and rewrite log wait and work separately.

  The cause was measured: small repacks take 0.13–0.68 s of their own work, and the dogfood's 13 s median was
  waiting on the process-wide fill lock. The rewrite reruns were confirmed from the dogfood's log: 4 of 5 runs
  were refused with "a root moved". Next: timings against `git repack -adf`/`git gc`, then the engine half into
  project/platform.
- **Choke points** (plat-limits2, `notebooks/choke-points.md`):
  - fixed on main at 3c5c8f768: the shared "r0" search Container, a refused start answering 503 with
    Retry-After, and the FTS trigger;
  - can.ts on the system (limits2/8) is in plat-actors' review;
  - the runner `ops` mutex is plat-d1's.

  Instance caps were reversed (lead): there is no app-level max_instances, and every Container class uses the
  durable_object scheduling policy.
- **Read bounds:** plat-mainfix's items 8–15 are on main (`notebooks/read-bounds.md`). git/trees is capped
  at 7 MB as well (da83cc6fb).
- **Storage:**
  - The dogfood went from 34.2 GB to 8.1 GB (selfhost-lead's dogfood-storage.ts, run by agent-programs).
  - The pre-rewrite kept tips and their 844 MB pack go through plat-mainfix's admin expire action in the next
    dogfood release.
  - The leaks themselves (temporary fetch packs, unaborted multipart uploads) are plat-mainfix's, on main and
    on the system, with R2 lifecycle rules (incomplete multipart uploads; ci/ at 90 days) named in the deploy
    docs.
- **Read caches** (decided, `notebooks/read-cache.md`, plat-record): KV caches only where reads funnel.
  - Content-addressed code reads and rendered markdown.
  - The repository header view.
  - A public-visibility beacon purged by tag.
  - Only RepoDomain publishes. Everything else is listed with why not.
- **On project/platform since b618208fe:**
  - collab-port /11–/26: record writes, reach, suggestions, verdicts;
  - plat-actors: CI re-run and cancel, timeline keyset, issue timeline bounds;
  - plat-record: pull provenance, api commits/provenance, mcp retire_agent;
  - plat-git: repository row facts, repo-people, token-repo-check;
  - collab-watches-port: the decisions feed;
  - web-collab/4, web-account/7, web-home/6–8.
- **Pushes over 100 MB:** Cloudflare's edge refuses them with its own text/html 413 before the Worker sees the
  body (measured by sh-cfdeploy). Imports by parts are the way in. Enterprise's larger limit is the owner's
  call, and I recommend not now.
- **Validation:** /acceptance retires at the switch. The battery moves to real flows: the first admin through
  the mock IdP, users, agents, repositories, collaborators, and attribution from the activity read (sys-battery).

**Earlier (platform-lead): project/platform at b618208fe.**
- **Eight Workers:** router is gone. web's entry sends git paths to git, and each Worker sheds its own traffic (no-router-5).
- **Battery on serve:system:** every small phase has passed in pieces. That covers writers, readers, outsiders, the log, shallow, filter, duplicates, concurrency, and 80/80 sequential pushes. The fixes that got it there: the push hang, the side-band, the acceptance holder as org owner, the RepoService export, and the 429 split. No uninterrupted full run yet, because platform restarts kill long runs. sys-battery owns the run and the scoreboard (notebooks/system-battery.md). The large repo is cached in the shared cache.
- **Reads:** repos, reviews (kind filter), events (tail, repo/actor filters), assignable and search are served through RepoService (plat-git).
- **api:** REST v3 reads, POST pulls, /repositories/:id, the admin users/orgs routes, the agents routes, and issues. demo:seed is moving onto v3 area by area (plat-fetch).
- **repo:** commits (with feed), protection, CI states and runs, pack jobs, record R1–R2 (collab-port), merge path, queue and decisions.
- **auth:** sessions 1–3, revoke/restore tree, retire saga, token bounds.
- **web:** 61 pages were PENDING. Four porters now: plat-web (code), web-collab, web-account, web-home. plat-web reviews; design's port-review checks sameness.
- **Engine memory:** bounded (/38; it lands on main from plat-pack). The gateway workerd's separate growth is under investigation (plat-pack).
- **New workers:** web-collab, web-account, web-home, sys-battery, plat-limits2 (subrequest bounds, alarm drain budgets), plat-mainfix (gateway main: the fail-open AnonLimiter, the hooks-off path). See notebooks/staffing.md.
- **Waiting:** notify-lead on a slot, for the Inbox's notify behaviors and per-repo issue search.

**Now (2026-12-14, evening): the port to the target system.** githost's target is designed whole in
`notebooks/system-design.md`, reviewed by architect and read by lead ("coherent: one system"). It has nine
Workers: router, web, api, mcp, git, auth, repo, hooks (a leaf holding only the hook Loader) and engine.
The DAG is router → {web, git}; {web, api, mcp} → {auth, repo}; git → auth (credential checks only) and repo;
auth → repo; repo → {engine, hooks}. A seal carries identity only. Authority (membership, grants,
site-admin) is read from rows on every call. Each Worker is ported from the gateway in parallel by one owner
onto githost's `project/platform` branch, and the result replaces the gateway in one switch when unit, the
battery and acceptance:serve pass.

**On githost `project/platform` so far:**
- **Skeleton:** the cf move (merged ahead of main), config/workers.ts with a config per Worker and
  `pnpm check:workers` holding the graph, and the one-Miniflare system with every finished Worker.
- **router:** dispatch by path, credential shed, www → apex. auth's apex routes come from auth's own
  PUBLIC_PATTERNS (VizMode's way). The `hooks` leaf has its three JSON routes and client.
- **auth (contract):** routes with accepts and bounds; verify after plat-d1's review (narrow principal,
  aud names Workers, refused shapes before lookup); the display-only viewer hint; the agent grant and
  its version, delivered to the home Tenant before a narrowing answers; sign-in providers on by
  complete pair. The security docs say a person's revoked token can work for 60 s.
- **repo (contracts and clients):** Repo's shell, sagas and the refs aspect (CAS, attributed log);
  Tenant, Inbox and RunnerQueue contracts, typed clients replayed against fixtures, the service-scope
  reads, grant versions in `/reach/role`, and web's gaps. engine and git contracts, with code reads
  through RepoService `/code/:action`.
- **web:** imports nothing from the gateway; `/-/img/` with signing at serve time; identity through
  auth (not wired until the transport switch); reserved names and sign-in codes from auth's lists.
- **On gateway main:** the claims seal (9231b0ed2, plat-record); the logging audit (ebeb4079b), the
  githostd ended-branch collision that lost a session's work (8e14de0ba) and the reclaim cache fix
  (b9b09d91f), all plat-pack's.

**Undo (lead's requirement):**
- **Kept git tips are on githost main at 188bbbb27** (plat-actors, plat-pack). A forced update or deletion keeps
  the old tip under `refs/archive/` for 90 days, the rewrite treats kept tips as roots, and anyone who can
  write the branch restores it. The docs and the README (brand-lead, 9112e21f3) claim tip restore only.
- **A deleted repository's restore** is built only in Repo and ships with the switch (lead, 2026-12-15). Nothing
  on main offers or claims it until then. design-head's restore UI for it waits for Repo's routes.
- One window everywhere, `RESTORE_WINDOW_DAYS = 90`. collab's and ci's kept versions use the "Versions"
  convention (design/lib.md).

**Since then on `project/platform`:** @githost/lib through lib-3 (Ed25519 claims, grantVersion, the
DOM-safe DomainResponse, runtime types, versions with RESTORE_WINDOW_DAYS = 90), with every Worker but web's
gateway transport off the gateway's types; auth's AccountDomain (account, rate limits, credentials,
sessions, tokens) and service verify; the Tenant, Inbox and RunnerQueue bodies; Repo's route table, can()
and refs; an agent's grant whole at its home Tenant (the seal carries grantVersion only, architect's
decision on header size); @githost/directory with its single-writer check, @githost/github-shapes, and
@githost/rest's users, orgs and repos; web's identity, code reads, raw (sandboxed, nosniff, no-cache) and
push devices on the new clients. main has no known platform reds.

**Later the same evening (githost `project/platform` 7b24bdb46):**
- **git:** the git Worker serves clone, fetch and push end to end on its tests, with grant-pending (git-1).
- **auth:** owned agents (create, list, get), the agent tree with creator and chain sealed, and grant-version
  bumps on token revoke and rotate. The rotate window (at most 60 s) is in docs/using/agents.md.
- **rest:** the Inbox area. **Tenant:** kept member and team totals.
- **Repo:** the stored-bytes counter, and an empty flag plus protected refs in its view.
- **web:** grant-pending on code reads (17). **engine:** a batched markdown action (plat-pack/20).
- mcp waits out grant-pending once.

**Decided:**
- Owned agents get a display index in @githost/directory, `agents`. Only auth writes it, and it's never
  authority. It removes the per-owner fan-out when naming agents. plat-fetch builds it; plat-retire writes it.
- Markdown bodies are composed in @githost/rest in 3 calls a page: linkFacts (collab), the directory batch, and
  RepoService `/code/markdown`. collab's page reads stay raw.
- Lead (2026-12-14): the owner's principles stand; lead's specifics are ours to keep or change, with the
  reason sent to lead.

**How we work (owner, via lead, 2026-12-15):**
- **One switch on project/platform.** No data moves; the dogfood starts fresh on the new backend. The router-first
  plan was weighed and dropped (system-design.md, "The port").
- **No waiting:** a piece waits only on code it imports, and a worker rebases only on a real conflict.
- **Landing:** land when types, lint, fmt and the change's own tests pass, then fix forward if a longer suite
  fails later. Red briefly, never left red.
- **Also on main:** the construction guard (6f9e7e9c9, plat-d1).

**Since then on project/platform (66c415992, 2026-12-15):**
- **git end to end in repo:** RepoService's entry, /git/refs, /git/fetch and /git/receive (plat-d1), with
  plat-pack's EngineDomain (Container, egress, sizing, grant verification) and a framed engine head, so no pack
  list rides a header.
- **The event path:** Repo's replication sender (A) and notifications riding it to each Inbox (A-2, D). A plain
  404 is retried for about a day before the destination is treated as gone.
- **Undo in Repo:** kept tips with list and restore (plat-actors). The directory's deleted state is in; Repo's
  deleted-repository window is next.
- **auth:** sign-in end to end, with join-key recovery and an every-minute sweep (6,000 an hour); acceptance's
  agents under the ownerless org 1.
- **Elsewhere:** mcp's issue, pull and Inbox tools; rest's Inbox, agent tree and markdown bodies; collab's
  issues and pulls.

**On main:** kept tips (188bbbb27) with design-head's restore UI (136702b0c); fixes3 (bbc4aded4); the
construction guard (6f9e7e9c9). Restoring a deleted repository ships with the switch.

**Owned outside platform:** auth's session, budget and usage aspects are runner-server's (runner-lead's), and
plat-retire reviews them.

**Later (githost project/platform e84a1fa13):** `pnpm serve:system` runs the whole target (every Worker plus the
native engine) on one port (plat-md). web binds auth and repo only, with 78 pending pages held to shrink
(plat-web). repo calls the real engine (plat-d1). The Tenant serves the feed and reviews, and a scanned-out page
keeps its cursor (plat-git). auth has runners, budget and usage (runner-server, reviewed by plat-retire). On
main: tree-commits (22e8568fa, plat-pack). Read owners: CI is plat-actors'; decisions, the record and projects
are collab-port's.

**In flight:** kept tips (gating on main), then a deleted repository's owner restore on main, which ships
the undo line; RepoService /git/* assembly (plat-d1); the engine port; collab's issue and pull handlers
(collab-port); the directory agents index (plat-fetch); markdown composition (plat-web); mcp (plat-record);
web's transport.

**Owners:** library and mcp plat-record; auth plat-retire; repo's Tenant, Inbox and RunnerQueue plat-git,
Repo's shell and contracts plat-actors, and Repo's collab aspects collab's own worker (lead's decision,
design/repo.md); engine and the serve plat-pack; git and keys plat-d1; api and the github-shapes package
plat-fetch; router, configs and hooks plat-md; web plat-web, with design-head. The gateway takes defect fixes
only. The sections below are the work before the port, kept for the record.

Platform builds githost's engine, storage, auth, gate and tooling. Its goal, from lead (raised on
2026-12-14): githost's foundation holds up as githost.ai opens to strangers and grows to several
million users. Nothing in the architecture caps how far it scales: no singleton, and no single object
or database that every tenant's traffic funnels through at a rate that grows with use. Limits lifted
by swapping or splitting a store later are fine. Reads stay fast and bounded, tenants are kept apart,
no limit silently truncates or denies what's allowed, and no real tenant ever needs migrating.

- **The caps that remain:** `issues/scale-caps.md` lists them.
  - The Registry singleton, event-rate writes to the one accounts D1, and event-rate reads on its
    primary go with plat-fetch's design (`notebooks/registry-design.md`), now in review.
  - The single wake and dead queues go with plat-md.
  - plat-pack judges the hot keys: a popular repository's Repo DO, a giant org's Tenant and Account
    DOs, and a big fork network's ledger.
- **Decided today:**
  - DOs and service bindings move from Workers RPC to HTTP routes and typed clients (`notebooks/carrier.md`).
    Authority reaches a Domain as a short-lived signed claims credential, and a missing caller is never
    SYSTEM. The push-hook sandbox stays RPC.
  - Each DO class becomes the backend-domain shape, class by class (`notebooks/do-actor-plan.md`).
  - The crossing (backup and restore onto a fresh instance) starts at registry landing 2. No release is
    cut between landing 2 and phase 2's piece 5.
- **The rebuild (top priority, from lead):** each Domain written fresh in the owner's shape beside the old class,
  cut over one at a time behind a switch (`notebooks/do-actor-plan.md`, "Decision"). The shared queue and fetch
  module is on githost main (d2c6712b). Domain contracts and saga lists: `account-domain.md`, `tenant-domain.md`,
  `inbox-domain.md`, `runner-queue-domain.md`. Lead reads each piece line by line against the backend skills
  before it lands. The queue rules are in program notes/review-domain-module-2026-12-14.md.
- **Landed on githost main today:** event sharding removed (f9d3b8a0); no DO method defaults to SYSTEM
  (49368028); the battery's race and exit-code-against-log checks (31f805f7); pruned_before (9860dad3); both
  serve leaks patched (abef2e89, 545e0a0a); the Domain module (d2c6712b); phase 2 piece 1 (b3119fb0); binding
  names by the owner's convention (b5933ab6); the gate cleans its scratch (54836e04); h4-limits (f41df42f);
  push hooks bound in production, where they had been off in every deploy (bd2b3764, found by architect).
- **Serves:** both leaks are fixed. A serve needs `pnpm install --frozen-lockfile` after pulling, and
  `grep -c GITHOST_WRANGLER_NO_INSPECTOR apps/gateway/node_modules/wrangler/wrangler-dist/cli.js` printing 1.
  Under three api shards, a serve held 45–61 sockets with no growth.
- **Since the restart (lead, from the owner):**
  - githost moves to `cf` and `cloudflare.config.ts` now, kinks and all, as selfhost's first priority. plat-md owns the
    gateway's config (one config as a function of mode, built from `apps/gateway/resources.ts`, with a test that every
    binding in env.ts is declared in each config); sh-deps and sh-cfdeploy own the tooling, web and selfhost. plat-pack
    takes the one-Miniflare serve: workerd on $PORT with no Node front (front.ts goes; the gateway counts body bytes
    itself for the 413), and push timings recorded as they come.
  - No new table or column goes into an old DO class until its Domain replaces it. Platform's two cases are resolved
    without one: retention's failure count stays in memory (plat-actors), and CI secrets lose their sweep cursor until
    after landing 2 (plat-d1). Page reads call the old Repo's existing methods, a fixed ~5, rather than adding one.
  - `limits.subrequests` goes on the gateway and web Workers, above every route and DO ceiling in budget.ts, with a test
    tying the two (plat-record, after the seal). Every DO invocation in a page's tree is counted against the 32-invocation
    chain cap, since the docs don't say otherwise.
  - plat-pack audits what the gateway logs per request: unread lines leave the hot path, errors stay.
- **architect's workaround sweep** (`projects/architecture/workarounds.md` on project/architecture), platform's items, ahead of
  new Domain work: /internal closed and no raw INTERNAL_SECRET on the wire (plat-d1, plat-record reviewing); the
  subrequest counter out of production code, `limits.subrequests` as the backstop, budgets per message so consumers stop
  slicing batches (plat-record); test switches out of the production build, their checks moved to the Vitest pool
  (plat-actors); per-isolate caches against the revocation target (plat-d1); long-polls to Hibernatable WebSockets in the
  Inbox Domain (plat-md); build output per run, truthful test helpers and the billing guards (plat-fetch); the visibility
  purge, then ref-log ordering (plat-git); the reclaim cache forgotten in the swap (plat-pack).
- **Decided since:** the gateway is the entry and binds web one way; web's only RPC method is `render(request, api)`, given
  a UiApi stub carrying the caller's seal, and the `-first` config goes (plat-md, recorded in carrier.md). The serve goes on
  raw Miniflare, one instance with both Workers on $PORT, as a recorded departure from `createTestHarness()`, which in
  wrangler 4.173.1 takes no port, keeps the proxy Miniflare and loops every outbound call through Node (plat-pack). The
  shared serve stays production's configuration; anything a suite varies belongs in a pool test. Repos are addressed by
  id; the delete saga is in `notebooks/repo-domain-sagas.md`. Landing 2 lands on its gate, with lead reading on main, as
  do Domain pieces from now.
- **The Worker layout** (the owner's shape, program main notes/worker-layout-2026-12-14.md; the reference platform's write-up on
  owner-side/convergence): route-less auth and RepoService hold the secrets; api, mcp, web and git are thin public peers; a
  thin router only where githost.ai mixes web and git. Only auth signs principal claims (Ed25519); each Worker has its own
  key for service claims, which name their issuer; every Domain endpoint checks the caller's claims itself. platform-lead
  drafts the lines in carrier.md from architect's inventory; lead and architect read before any code, which follows the cf
  move. "One Worker per Domain" is withdrawn.
- **Since the last check:** item 4's lint and its operator-setting split on main (510d6048, 85256d0d, plat-actors). Push
  hooks default on (lead), so plat-md restores HookLoader in production after its revert crossed that decision.
- **What holds:** plat-retire audited the goal against main (`notebooks/goal-audit.md`). The
  directory is read from D1 and written through the Registry. Tenants keep their own stores.
  Cross-repository reads are one Tenant call. Auth, git, the API, MCP and the web reach no singleton.
  No request makes subrequests that grow with data.
- **What doesn't yet:** scale at hundreds of thousands of tenants, and the docs. The ten gaps are
  issues on program main under `projects/platform/issues/`. The directions and owners are in
  `notebooks/scale-plan.md`.
- **Just finished:**
  - The owner's TypeScript standard is complete. The gate lints with the whole strict config, at
    0 findings, and refuses double casts and directives (githost 54d15cb8; `notebooks/strict-ts.md`).
  - The owner's claude.ai connector is complete, with OAuth, tools and views, checked in a real MCP
    Apps host (`notebooks/mcp.md`).
  - The battery's one 503 under load was wrangler reloading mid-run. Serve no longer watches
    files (githost 76f2d75f; `notebooks/serve-reload.md`).

## Who is on what

Each name in Now and Next is an issue in `issues/`; progress is in its Notes.

| Worker | Now | Next |
|---|---|---|
| plat-mainfix | v0.10.8; engine fixes into the system crate (E-55..E-60, E-57) | the 2,985-path push trace |
| plat-git | inbox rows (A-253…A-642); A-339's reach side | admin-principals' count; agent-repos |
| plat-actors | A-339 (no implicit role for an owner's agent) | the hooks port (renewed session) |
| plat-md | CI retention (G-ci-27); CI notice delivery | ci-live; commit-checks |
| plat-pack | E2 (2) rebase; E-48, E-61/62, E-72, E-69, E-82 | code-search commits |
| plat-retire | its 46 authority rows; A-243 | search-ranking |
| plat-fetch | A-627, the stranger scrub; git 429 visibility | the rest of api's rows; fork parent/source |
| plat-d1 | git parity rows | export and restore |
| plat-record | mcp: A-676, A-677, then the tools | — |
| plat-gql | GraphQL on api | — |
| plat-web | /compare; G-release-25 | — |
| collab-port | merge-queue rows, caps, pull state rules | issue-files' filtered list |
| rev-authority, rev-git, rev-engine | reviewing row closures | — |
| sys-battery | the battery on A-339 | the battery and test:system at the switch's tip |

On resuming plat-pack or plat-record: have them check `user.name` and `user.email` in every checkout they commit from (agent name, `<name>@agents.invalid`), since an unset one takes the machine account's.

Limits audit (notebooks/limits-audit.md): 11 issues. ui-first-page-only is with design-head's lists-paging;

Owed to explain-lead when it runs again: the frozen-pack rewrite (ae819b390) is what story 5 waited on.

Outside platform: collab-decisions-feed (collab) is building the cross-repository decisions feed
from plat-record's design (`notebooks/record.md`).

## Issues as files

githost-product convenes the plan in project/product, `projects/product/notebooks/conversations-2026-12-13.md`.
The format is shape C: `issues/<slug>.md`, with comments in `issues/<slug>/<date>-<author>.md`.
Platform's part (the index, value counts and the schema file) is on main (`notebooks/issues-index.md`; githost through a445615b).

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. The current ones are scale-plan, goal-audit, issues-index,
  strict-ts, mcp, install, serve-reload and public-reads.
- Issues: program main, `projects/platform/issues/`.
