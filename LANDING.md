# githost main: landing queue

Kept by the program lead. Revised 2026-12-10 12:35: the strict order idled the program (3 landings in 50 min, against 10 an hour before), so only what needs an order is ordered now.

- **Quick landings land whenever ready.** A quick entry (no lock) lands as soon as its quick gate is green on current main, and the landing lock is free. Order among quick entries doesn't matter, except an explicit "after #N", which waits for #N.
- **Lock entries go in the order listed.** Take `refs/locks/landing` only when every lock entry above yours has landed. While the lock is held, nobody pushes.
- **Quick entries go before the next lock.** When your quick gate is green on main's current tip, write "green on <sha>" in your row and push straight away. Before taking the lock, check this file: if any row says "green on" main's current tip, wait up to 10 minutes for it to land first.
- **When you land,** mark your row "landed <sha>" in this file on program main yourself (commit and push), and message the lead and the lead of the next lock entry. Don't wait for the lead to mark it.
- **After a clean rebase,** a quick change that was green reruns only what can see the commits it rebased over: test:api and test:web always; cargo test if they touched crates/; the battery (skip-large) if they touched gateway git/auth paths, serve.mjs or front.mjs. Name the suites in your landing message.
- **Numbering:** a new row takes the next number after the highest in the table.
- **No rerun needed** when a quick change, green on an earlier main, rebases cleanly and every commit since its green run touches only apps/web/src/pages, apps/web/src/components or docs, and none of its own files. Push without rerunning, and put the diffstat of those commits in the landing message.
- **Overtaken twice?** Its lead asks the lead for an exclusive hold: nobody pushes until it lands.
- **Before any push to githost main,** quick or lock, run `projects/collab/tools/may-push.sh <program> <entry> [<githost>]` and push only if it exits 0. take-lock.sh calls it.
- Anything not listed: add a row yourself, quick at the end, lock at the end, and tell the lead. The lead reorders if needed.

## Exclusive holds now
exclusive: 34, 15, 38, 39, 28, 29, 41, 42, 16, 43, 35, 44, 45, 46, 47, 48, 49, 50, 52
(none; the 9c, 20, 13, 24, 10 holds all landed by 29509fe)

| # | Change | Gate | State |
|---|---|---|---|
| 1 | collab-engine/3: branch protection, required checks | lock | landed 380d5f8 |
| 2 | ci-gateway protection-e2e (milestone 3 test, tests only) | quick | landed 8c2c22f |
| 3 | code-lead highlighting | quick | landed 5aaf976 |
| 3a | collab-model: serve waits for engine and wrangler to exit before removing state (leak fix; code-lead reviews) | quick | landed 117d53a |
| 4 | web-shell's 7 web-only commits | quick | landed 084fece |
| 5 | plat-events2 org-facts (fixes the notify race behind the flaky test) | quick | landed 81a6700 (unit 98 + test:api + test:web on 35453a6) |
| 6 | ci-runner fork-notify | quick | landed 5013d7a |
| 7 | plat-accounts routes (only the three acceptance endpoints go to the admin API) | lock | landed 17aab3a |
| 8 | web-shell URL move (after #7) | quick | landed 9710d18 |
| 9 | collab-model repoHtmlUrl, if it's not already on main | quick | landed 87c9412 |
| 9a | collab-model/7: viewer abilities, cross-references, "Fixes #N" closes on merge | lock | landed 87c9412 |
| 9b | collab-web merge-blockers: every blocker in the Merge box, failing checks linked, headline waits on the author | quick | landed 2e4f25a |
| 9c | collab-engine checks-in-index: head check state in the review index; waitingOn author while a required check fails | quick | landed f320633 (exclusive hold; tsc, unit, api, web, battery on 81a6700) |
| 9d | web-review: Needs you shows checks and flags failing PRs (after #9c) | quick | landed 115bf70 |
| 10 | search 4: owners beyond acceptance, html_url (after #8 and #9) | quick | landed 29509fe |
| 11 | code-browse | lock | landed 661006c |
| 12 | ci-gateway rid-keys (R2 keys to r<id>) | lock | landed d43e022 |
| 13 | plat-api api-22: org writes, collaborators, repo admin, real ids | lock | landed 2cda04a (full gate under lock 6be3b8f on 7ddb797, same tree: test:api 162 s, test:web 54 s, unit 35 s, battery 56/0 412 s; large push 5.6 s, clone 4.1 s) |
| 14 | ci-runner job-token (GITHUB_TOKEN) | lock | landed 4ad7feb9 (lock 90362bd; on 1129db7c: gate.mjs tsc, unit, cargo 97/0, api, web, serve; full battery 56/0 with large) |
| 15 | collab-engine/4: protection on the push side (force-push, deletion, lock, linear history, bypass) | lock | |
| 16 | collab-model/9: pull requests from forks | lock | quick gate passed on b6b57ec (f96d66d: gate.mjs all suites); lock entry: full gate under the lock |
| 17 | collab-web's page fixes | quick | landed 2e4f25a (with 9b) |
| 18 | ci-gateway joblog-polish: ANSI colour, no-JS live state, live tail, no-wrap on phones, 24 px line targets (after #8) | quick | landed dcef117c (gate.mjs api, web, battery on 4c3c93f6; exclusive hold) |
| 19 | collab conversation resolution: resolvable review threads (v3 threads and resolution, events, timeline) and the required_conversation_resolution merge blocker | quick | landed 35453a6 (collab-engine/6: rerun api, web on f20d7cd) |
| 20 | collab-web xrefs: issue/PR timelines show cross-references, "closed as completed in #n, merged as <commit>", commit references | quick | landed df5b96a (api, web, battery 46/0 on f320633) |
| 22 | code-browse code/overview: Code tab as GitHub's (tree + README via engine `readme`, Branches subpage; raw images with nosniff + sandbox CSP) (after #8) | quick | landed 1129db7 (gate:quick all 8 suites on 76215f3: cargo, tsc, unit, api 143, web 87, battery, serve) |
| 21 | collab-model/14 CODEOWNERS: owners requested on open/push, require_code_owner_reviews blocker (gate side by collab-engine; quick + cargo; after #19 collab conversation resolution) | quick | landed c401e08 (quick gate on 2cda04a incl. cargo; reruns: api, web, battery on 4c3c93f; api, web on 95d868d) |
| 23 | code front-keepalive: front keeps idle sockets 65 s (fixes ui-shots seed ECONNRESET) | quick + short battery | landed 4c3c93f |
| 24 | plat-accounts sweep-test-1 (5580be6): deleting a repo sweeps its packs, assets, imports and search under r<id>; other repos untouched (tests only) | quick | landed 9b5140c (test:api, test:web on 2cda04a after a clean rebase; tests only) |
| 25 | web-shell tabs: overflowing tabs fade and centre the current one; bell aria-current (web only) | quick | landed f20d7cd |
| 26 | web-shell settings: Profile (read-only) and Tokens (generate, shown once, revoke) (web only) | quick, after #9d | landed 5885371 |
| 27 | plat-events2 html-url (c5a2758): webhook and notification repository.html_url is /<owner>/<name> via repoHtmlUrl, not /r/ | quick | landed 95d868d (gate.mjs api, web on 115bf70) |
| 28 | plat-events2 bot-owner (14878c8): a Bot's User owner administers its repositories in the Index (repo lists, readers), as can() does; org-owned Bots give nobody reach | quick, after #27 | green on c401e08 (14878c8: api, web, cargo; full gate:quick on 95d868d) |
| 29 | plat-accounts agents-5 (553445e, stacked on #28's 14878c8): agents people and orgs own (/api/v3/user/agents, /orgs/:org/agents; cap 100, paged), PATCH /user {name, bio}, sticky revocation (mint 409, restore); github-actions reserved, reserved-name errors say why; bot-owner listing e2e | quick, after #28 | green on c401e08+#28 (agents-5 553445e on bot-owner 14878c8: gate:quick all suites 452 s, incl. cargo and battery; platform-lead reviewed); on the line after 28 |
| 30 | collab-web titles (9eec47e): title-with-number on issue and PR titles; a loose line comment gets a card; ui-shots stitched full-page shots (no tiling); seed commits at <login>@githost; the merge box no longer repeats the first blocker; pulls intro names the v3 endpoint (web only) | quick | landed b0bcdd6 (api, web on 4ad7feb) |
| 31 | web-shell agents-flip: /settings/agents and the profile edit on (after #26 and #29) | quick | |
| 32 | collab-engine pulls-checks (proposal/collab-engine/9@b6b57ec): v3 pull list items carry head `checks` and `waiting_on` | quick | landed b6b57ec (tsc, cargo, api, web, battery on c401e08 after a clean rebase) |
| 33 | collab-model/15 commit-authors: v3 pull commits and code commits/compare fill author/committer from noreply addresses (<id>+<login>@users.noreply.<host>, <login>@users.noreply.<host>, <login>@githost); one Registry call (plat-accounts agreed) | quick | landed de32d2b (gate.mjs all suites on c401e08; reruns: tsc, api, web on b6b57ec; tsc, api, web, battery on 7aacabc) |
| 34 | collab-web why (proposal/collab-web/why@766636bf): pulls list says why a PR waits ("required check gate failing", linked) (after #32) | quick | |
| 35 | collab-engine auto-merge (proposal/collab-engine/8@e3ad17e): PUT/DELETE /pulls/:n/auto-merge (REST, v3 `auto_merge`), merged by the Repo DO via the collab queue as the enabler when gate.ts clears; off on close / push without write (after #21; test:api green on 2cda04a) | quick | gate:quick green on 7aacabc (all 8 suites; authorizeAs OK by platform-lead) |
| 36 | code gate-speed (code/gate-speed@0c77149): `pnpm gate:quick` runs the quick gate's suites in parallel on one build (scripts/gate.mjs); serve.mjs GITHOST_PREBUILT switch (plain serve unchanged); docs. Reruns gate:quick (all suites incl. battery skip-large) after rebase | quick | landed 2476be7 (gate:quick on 29509fe: tsc, unit, cargo, api, web, battery skip-large; 334 s) |
| 37 | search tests only, tests/api/run.mjs (githost d79671e + b0d1220): team-grant e2e (a repo reachable only through a team grant is found by team members, not by other org members or outsiders) + search subrequest audit (every search route at its worst case, header-read, per-route ceiling; table in project/search notebooks/gateway.md) | quick | landed 76215f3 (58853711..76215f32; suites on 5885371 after clean rebase: api, web, battery skip-large; git.ts moved) |
| 38 | plat-api api-32 + platform subrequest audit (platform/audit-2@0240777, on b6b57ec): GET /orgs/:org/teams/:slug/repos; repository description (POST /user/repos, /orgs/:org/repos, PATCH, GET) and default_branch (PATCH; must exist; git HEAD follows); PATCH {name} 422; tests/api/budget.mjs: 87 platform routes held to fixed ceilings at worst cases (100 members/collaborators/agents, 50 teams, 100-repo token, 50-ref push = 1-ref push), header required | quick | green on b6b57ec (gate:quick all suites: build, cargo, tsc, unit, api 201 s, web 82 s, battery skip-large 152 s, serve; 224 s) |
| 39 | ci-gateway CI subrequest audit (tests only, tests/api/ci.mjs; githost ci/budget-audit@8ece2d0d): every CI route held to a fixed ceiling at the worst cases (256 jobs, 1 MiB live part, 50 artifacts, cancel and re-run of all); table in projects/ci/notebooks/gateway.md | quick | green on 95d868d (gate:quick all suites, 349 s) |
| 40 | collab-engine refs/for fix: subjects in one engine call, REPO.proposeMany, at most 20 review refs per push (rejected up front), e2e with header-checked count. CHARTER VIOLATION fix | lock | landed 7aacabc (full gate under lock 1ce9e2e on b6b57ec: all 8 gate.mjs suites, large battery 56/0; code-lead OK on git.ts) |
| 41 | plat-events2 index-rid (b7e6af7, on #28): the Index keyed by repository id; a reused name shares nothing with the old repository; bounded alarm backfill (rows and bytes) | quick, after #29 | green on c401e08+#28 (gate:quick, all suites) |
| 42 | plat-events2 queue-audit (85bec25): queue consumers' worst-case subrequests held to fixed ceilings (router 6, index 10, notify 6, notify-deliver 10, hooks 6, hook-deliveries 12); notify and hooks capped per invocation, rest retried, nothing lost | quick, after #41 | green on b6b57ec (gate:quick all suites on fbaccab; 85bec25 adds a test: tsc + unit 114) |
| 43 | code api-shards (code/api-shards@76355ae): gate:quick runs test:api as two shards on their own hosts (tests/api/run.mjs --shard; checks unchanged, PASS set = whole run's 137); no --shard runs everything in order as before | quick | green on b6b57ec (gate:quick 141 s, 140 s; all suites) |
| 44 | code-browse code subrequest audit (tests only: tests/api/code-budget.mjs, run.mjs hook; githost code/budget-audit@b654316, on #22): every code-stream route (git transport, /api and v3 code reads, releases and assets, forks) held to a fixed ceiling at worst cases; table program project/code projects/code/notebooks/budget-audit.md (after #22) | quick | green on 7aacabc (gate:quick all 8 suites) |
| 45 | web-review README screenshots refreshed from main 5885371 (docs only: README.md + 3 webp; githost proposal/web-review/5@f8cf1f5) | quick | green on 76215f3 (docs-only check, per web-lead) |
| 46 | web-shell budget-audit (web-shell/budget@b7d947b): the web Worker's subrequest audit in tests/web: every page under a measured per-page ceiling (shell included), header required, no growth after worst-case seeding; header on sign-in redirects; docs/UI.md "Budget" | quick | green on 76215f3 (gate:quick all suites, 205 s) |
| 47 | web-review Needs you copy: "Pull request" headers and Lately wording; an empty "Awaiting a verdict" collapses to one line (githost proposal/web-review/6@8467bed) | quick | green on 76215f3 (tsc, unit, api, web) |
| 48 | web-shell bell (web-shell/bell@60d1dab): the current-page bell uses the section links' neutral selected style, not the attention outline (web-review's critique 4; CSS only) | quick | green on 76215f3 (gate:quick all suites, 344 s) |
| 49 | collab-model collab subrequest audit (proposal/collab-model/16@f7dda108, on 1129db7c): every collab route (issues, pulls, reviews, threads, labels, milestones, assignees, protection, legacy /api/repos review routes, /api/reviews) held to a fixed per-route ceiling at the worst cases (full pages, 30 labels, 10 assignees, MAX_REFS bodies, 51 owner sets, 300 files, 120 commits, 100 threads), header required, unaudited route fails; collab queue job kinds (push 4, pull_request 3, cross_reference_out 3) from serve.log via GITHOST_AUDIT=1 (index.ts, env.ts, serve.mjs); table in projects/collab/notebooks/model.md | quick | passed full gate.mjs on 1129db7c |
| 50 | web-shell repo-admin (web-shell/repo-admin@b1b264d, stacked on #46): /new creates a repository (you or an org you own; name; visibility; the + menu's New repository); repository Access editable for admins (add people or agents with a role and ref limits, change, remove via Confirm; teams for org owners); General: change visibility (Confirm); e2e + budget ceilings | quick, after #46 | green on 76215f3 (over #46; gate:quick all suites, 228 s) |
| 51 | collab-engine merge-prepare (proposal/collab-engine/11@9cf2bc0, stacked on #35): merging is one Repo DO prepareMerge + engine merge + addPack + DO merge; mergePullNow ≤6 (was ≤8), collab.auto_merge job ≤10 (was 13); legacy PUT merge 9 → 8 measured (after #35) | quick | |
| 52 | web-shell org-settings (web-shell/org-settings@85984d7, stacked on #50): organization Settings tab for owners: base role; people (add, owner/member, remove via Confirm); teams (create, members, grant a repository, delete via Confirm); e2e; audit ceiling | quick, after #50 | green on 76215f3 (over #46 and #50; gate:quick all suites, 243 s) |
