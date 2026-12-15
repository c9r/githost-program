# collab log

> These are dated journals. The landing machinery they describe (LANDING.md, the lock, the exclusive line, may-push, land.sh, take-lock, "within three of the front") is retired; STATUS.md's Landing section says how landing works now.

## 2026-12-09 collab-lead
Read githost 0ebbaf2. Engine `merge` (crates/engine/src/api.rs) already does ff/merge-commit with gix merge_commits, conflicts, pack to R2. Gateway api.ts handles reviews (~lines 336-460), Repo DO repo.ts holds review tables. Spawning engine-merge and pulls-model.

## 2026-12-09 collab-lead: staffing and agreements
- Lead capped sessions, then allowed 3 workers. Spawned collab-engine ($35: merge/squash/rebase in engine + gateway method param) and collab-model ($70: issues+PR data model, shared numbers, GitHub-shaped API, reviews kept as compat).
- code-lead agreed: compare is theirs, engine `POST /engine/code/compare {repo, packs, base, head}`, files[] GitHub-shaped and stable; PR files/commits will reuse it. Forks: code-releases will tell us how fork objects are shared before coding forks.
- Waiting on platform-lead for namespaces, `can()`, events/queues.

## 2026-12-09 collab-lead: platform model v1
platform MODEL.md (project/platform a6d2fe8): owner/name repos, roles read<triage<write<maintain<admin, `can(subject, policy, action, ref?)` pure in auth/can.ts; actions issues:*, pulls:read/write/triage/review/merge(ref); /api/v3 router dispatches to our `routes` arrays; events = GitHub webhook names + payloads + `notify` {subject, participants} → outbox → Queues → index/notify/hooks. Relayed to collab-model. Mentions/assignments/review requests notify via `notify.participants`.
platform-lead confirmed: protection rules are ours (Repo DO section); can() denies `protected`, git.ts then calls our rules hook. Readers may issues:write/pulls:write (open, comment, edit own). Index will carry pull_request events.
ci-lead agreed: required checks by context name, evaluated on head sha via pure `requiredChecksState(sql, sha, contexts) → {state, missing, failing}` from apps/gateway/src/ci/, called inside the Repo DO. CI triggers on our pull_request opened/synchronize events.

## 2026-12-09 collab-lead: UI defects not to carry into PR pages (web-lead, ui-review/79de74ab14e9/CRITIQUE.md, project/web f35b86b)
- Repo reviews list shows MERGE "unknown" on every row while /reviews computes it: a list should say what it knows, and "unknown" on every row says nothing.
- Merged review: "<agent> [agent]'s change…" reads badly; "0 commits" link contradicts its section.
- Closed/rejected/merged: mergeability means nothing there, and "clean" beside "rejected" reads as a contradiction.
- web-lead: expose `waiting_on` {kind: author|reviewers|merger|nobody, logins} on PRs and legacy reviews, denormalised for the index (ui-review/61b43f383529/CRITIQUE.md item 2). Passed to collab-model.

## 2026-12-09 collab-lead: PRs from forks (code-releases, project/code releases-forks.md @642396a)
Forks borrow parent packs; base never borrows fork's. On PR open/head move collab calls BASE engine `POST /repos/<base>/adopt {packs, from, head, key}` → pack of objects head-reachable not in base, stored under base; base DO addPack + refs/pull/<n>/head. Cost 3 subrequests. Accepted. Our part: fork Repo DO `outgoing_pulls(head_ref, base_repo, number)`; fork push → push event → collab queue consumer adopts and updates base PR (synchronize, re-review).

## 2026-12-09 collab-lead: disk full
Data volume 100% (1.8 GiB free). collab-engine's 3240143 (merge/squash/rebase) at battery 45/48, 3 ENOSPC. Lead's rule: off-git-path changes may land at 45/48 if only ENOSPC; the engine is on the git path, so collab-engine reruns the full battery once there's space and reverts if not green. Workers delete temp dirs after every run, one clone each.

## 2026-12-09 collab-lead: adopt helper (code-releases, githost code/releases fe9b545, landing via code-lead)
`apps/gateway/src/forks/adopt.ts`: `adopt(env, {target, targetPacks, source, sourcePacks, head, have, ancestor?, agent})` → `{pack|null, fastForward}`, one engine call. For fork PR: target=base, source=fork. Record `pack` in base via `stub.update(actor, [refs/pull/N/head], atomic, pack)` or `addPack` EVEN IF the ref update fails. Fork parent: `stub.forkInfo()` → {parent, network}. Worked example: forks/routes.ts merge-upstream. outgoing_pulls in fork DO OK'd.

## 2026-12-09 collab-lead: compare available (code-browse, githost code/browse 7b6050c)
`codeJson(env, repo, "compare", packs, {base, head, page, perPage≤250, files})` (apps/gateway/src/code/engine.ts) → {mergeBase, status, aheadBy, behindBy, commits, files ≤300 page 1, filesTruncated, totalFiles}. GitHub file shape via `fileOut()` in apps/gateway/src/code/v3.ts. Use for PR files/commits.
Disk freed (43 GiB); 45/48 rule ended; full green battery required again.

## 2026-12-09 collab-lead: required checks helper on main
ci-lead: `requiredChecksState(sql, sha, contexts)` in apps/gateway/src/ci/store.ts on githost main 66a83f2, plus check-runs/suites/statuses at /api/v3. Branch protection can consume it.

## 2026-12-09 collab-lead: rules after the 05:34 UTC restart
$TMPDIR private per agent; /tmp/claude-501 closed. Every notebook entry ends `Current: <githost branch>@<sha> (<what>); gate: <state>; next: <step>`; record every checkpoint and at least every 30 min.
Current: githost main@729655f (collab: a367b40, c040cca landed; collab-model 9b1a259 local, gating); gate: n/a; next: collab-model lands, then UI worker + collab-engine gateway side.

## 2026-12-09 collab-lead
collab-engine found its c040cca engine actions were never routed in main.rs (404 on main until proposal/collab-engine/2 lands; fix e8c548c). Stack: main ← proposal/collab-model/1@9b1a259 ← proposal/collab-engine/2@37f7544. collab-model lands first.
Current: githost main@2f1b886; next: collab-model lands, then collab-engine/2.

## 2026-12-09 collab-lead: issues + PRs landed (53dc8cd)
Smoke on a fresh serve (port 23688): agent bot-a pushes refs/for/main → PR #1 (head.ref shows "refs/reviews/1": no branch for refs/for PRs; GitHub shows a branch — consider `head.ref = "for/main/<topic>"`-like label later), issue #2 shares the sequence, bot-b approves + squash-merges via PUT /pulls/1/merge, acceptance log attributes the merge to bot-b, legacy /reviews/1 shows merged/mergedBy bot-b. Reported to lead.
Couldn't stop my serve process (sandbox can't list processes); it lingers on port 23688.
Current: githost main@53dc8cd; next: collab-engine/2 rebase + full gate, then collab-web pages, then /api/v3 remount + viewer abilities, then branch protection.

## collab-lead check
Current: githost main@0740f81 (collab v3 remount, waitingOn); collab-engine/2@1a92eee and collab-web/dev@1c148fd gating; push hold until plat-accounts increment 2; next: land both, viewer abilities (collab-model), branch protection (collab-engine after landing).

## collab-lead: adopt under accounts (code-releases, code/releases@47a0c00, landing)
`adopt()` target/source are now STORAGE KEYS (r<id>): fork key from fork policy `storageKey(policy.id)` or `state().key`. Forks are `<forker>/<name>`; `forkInfo().parent` = parent owner/name. Record returned pack in base even if update fails.

## collab-lead: c.key bug is latent, not functional (collab-model)
Engine reads packs by full R2 keys passed in `packs`, so calling /repos/<handle>/ only mislabels; merge packs land under `<handle>/…` not `r<id>/…`. Breaks on rename/transfer or per-repo cleanup by prefix. Fixed by collab-engine fa2cf45. tests/api/collab.mjs is in test:api (run.mjs:452): merges via PUT /pulls/:n/merge, reads /files,/commits. collab-model adds a rename-then-merge test if platform has rename.
Correction (collab-engine): it IS functional for owner/name repos: the handle contains "/", the engine route does not match, so PR merge/files/mergeability fail there. Acceptance repos (bare name) work by accident. Test for an owner/name PR added to tests/api/pulls-engine.mjs in collab-engine/2.

## collab-lead: adopt on main (034a05f)
Forks + adopt landed: apps/gateway/src/forks/adopt.ts, engine crates/engine/src/forks.rs; worked example forks/routes.ts merge-upstream. Fork PRs go to collab-model after the v3 move + viewer abilities.

## collab-lead
Current: githost main@5c54cae (collab-engine/2 landed: mergeability per method, hunks, suggestions, key fix); next: collab-web pages, protection 1-2, v3 move + viewer, port fix, fork PRs.

## collab-lead check
collab-model: new goal (v3 move + viewer when router lands; fork PRs now; then mentions, cross-refs, close-by-commit), +$30 (budget 100). collab-web told to rebase pages onto 5c54cae and land, with the lock if full gate. collab-engine: protection 1-2.
Current: githost main@5c54cae; next: collab-web pages, protection 1-2, forks.

## collab-lead: platform events landed (bdfc1af)
Outbox → events queue → router fans out to index, notify, hooks, ci, search, collab (pushes carrying outgoing_pulls). Our consumer stub: pulls/consumer.ts (collab-model replaces it for fork sync; no own githost-collab queue). Notifications: /api/v3/notifications, /notifications/count. Webhooks at /api/v3/repos/:o/:r/hooks.

## collab-lead check 09:25Z
Current: githost main@bdfc1af; queue as STATUS.md; all three workers gating in background, notebooks current.

## collab-lead
Landed: 8f4263a (collab-web Issues + PR pages; shots projects/collab/shots/8f4263a, lead: "reads like GitHub"), b3362a4 (collab-model: issues/pulls in plat-api v3 router table). Lead asks: cross-refs + close-on-merge (collab-model, before forks), agent-only badges, full-width threads, phone header order (collab-web c189d44 gating). ci: required checks ready via requiredChecksState; collab-engine/3 lands next; ci-gateway writes the failing-workflow merge-refused e2e.
Current: githost main@b3362a4; next: collab-engine/3, collab-web fixes, viewer, cross-refs, protection push side, forks.

## collab-lead check 10:55Z
Current: githost main@d79e3a1; lock plat-api since 10:42Z; queue per STATUS.md. Index-fed tests made to poll (web-review 6005811; collab-web in its pages commit).

## collab-lead check 11:25Z
Current: githost main@27598c7; collab landings since last: 1732b28 (port fix). Queue per STATUS.md. Budget: me \$24 spent, \$225 delegated, \$76 headroom.

## collab-lead: landing slots (LANDING.md 368ca2e on program main)
#1 collab-engine/3 (lock, gating), #9 collab-model repoHtmlUrl, #9a collab-model/7 viewer+xrefs+close-on-merge (lock), #15 collab-engine/4 push-side protection (lock), #16 fork PRs (lock), #17 collab-web fixes (quick). Lead open asks: issue↔PR cross-refs + close on merge (top), agent-only pill on comment headers, no duplicated facts at 390.

## collab-lead check 11:55Z
Landed since last: 8a26f91 (branch protection, #1), a805a25 (ci protection e2e, #2), 6eb3cad (page follow-ups). Ours queued: #3a serve leak fix (collab-model), #9 repoHtmlUrl, #9a stack, #15 push-side protection, #16 forks, #17 web fixes.
Current: githost main@a805a25; next: #3 highlighting then our #3a.

## collab-lead check 12:25Z
Main unmoved (a805a25); #3 highlighting not yet landed. All workers current: #3a 1835b87 code-lead OK; #9b ca22bdf accepted (shots checked, #17 folded in); #9c 0b69da3 accepted (ci ok'd store lines; web-review #9d stacked). /4 now ec78e95 for #15.
Current: githost main@a805a25; next: go for #3a once #3 lands.

## 12:50Z
#3 landed e0bb5c9; our #3a serve leak fix landed c2ad2ac (quick gate green, no state dir left).
Current: githost main@c2ad2ac; next: #4–#8 other streams, then #9, #9a, #9b, #9c.

## collab-lead check 12:55Z
New landing rules: quick entries land any order when green + lock free. #9, #9b (after-9a dropped), #9c go; #9c green at 028fbe6 waiting on lock (plat-accounts #7 since 12:41Z). Chased all three for stale Current lines.
Current: githost main@c2ad2ac; next: #9/#9b/#9c land after #7 releases; #9a, #15, #16 at their lock turns.

## 13:xxZ landings
0b325dc #9b Merge box blockers (+#17) - walk defect fixed, told lead. 0b0f971 #9+#9a (repoHtmlUrl, viewer, cross-refs, Fixes #n close on merge), full gate 56/0 - told lead. collab-web assigned timeline rendering of cross-ref/closed-by.
Current: githost main@0b0f971; next: #9c land, collab-web timeline events, #15/#16 at lock turns.

## collab-lead check 13:25Z
#11 code-browse landed (9d29d76), lock free; #9c and #20 told to land. Added LANDING #20 (program main d42ecee). #19 threads accepted (23e1a1d, collab-engine reviewed), blocker stacking. CODEOWNERS design approved (truncated fails closed, author approval excluded). Chased collab-model Current line.
Current: githost main@9d29d76; next: #9c, #20, #19 quick landings; CODEOWNERS row when ready.

## collab-lead check 13:55Z
Landed by others: #12 (6e766ac), #8 URL move (758db6b). Ours not landed yet; each rebase re-gates as main moves. take-lock.sh now has order check (832a134). Chased collab-web (no record since 8321d1c quick gate) and collab-engine (stale SHAs).
Current: githost main@758db6b; next: #19, #9c, #20 land; #21 after #19.

## collab-lead check 14:25Z
#19 conversation resolution landed 76fee78 (told lead). Hold for #5 (1a85844) over. Lead granted exclusive holds: #9c, #20, #13, #24. Chased collab-model (Current line from e1c14c0).
Current: githost main@1a85844; next: #9c then #20 under exclusive holds; #21 after #24.

## collab-lead check 14:55Z
Landed: #9c a4b971c, #20 0136020 (both told to lead). #13 (021a95d) in; holds #24, #10 remain. Queued quick: #21 (3209e2e, team slugs fix found by @org/team e2e), #30 (9eec47e, stitched shots), #32 (b3ec2f26), #33 (6ffa9bf, code-lead OK). collab-engine on auto-merge (+$20, budget 85). collab-web: pull-list waiting reason. Chased collab-model (35 min no record) and collab-engine (stale Current).
Current: githost main@021a95d; next: after #24 and #10, land #21, #30, #32, #33; #15, #16 at lock turns.

## collab-lead check 15:25Z
Holds #9c..#10 done; then new holds 18, 9d, 27. Six collab quick entries ready, ordered 21,32,33,30,34,35; asked lead to add 21,32,33 to the exclusive line. Auto-merge approved by platform-lead (257ea2a: enabler id, null-id refusal). gate:quick (562534b) relayed. All notebooks current within 30 min.
Current: githost main@3b6266c; next: our sequence once holds allow.

## collab-lead check 15:55Z
#21 CODEOWNERS landed f2caab5 (told lead). Queue: 32, 33, 26, 37, 22, 14, 30, 34, 15, 38. #32 first; chased collab-engine and collab-model (Current lines pre-#21).
Current: githost main@f2caab5; next: #32, #33, then 30/34/15 at their turns; #35, #16 append when green.

## collab-lead check 16:25Z
Landed: #32 a3398a8, #40 refs/for charter fix f026d30 (found by code-browse audit; told lead+code-lead). take-lock.sh fixed (2a89733). Lead +$30; funded collab-engine +$12 (97), collab-model +$25 (125, subrequest audit). #33 first in line; chased collab-model.
Current: githost main@f026d30; next: #33, then 30/34/15/16 at their turns; #35 append when gated; audit.

## collab-lead check 16:55Z
#33 commit authors landed e7c0265. #35 green (e3ad17e) in line. PR page at 15/16 subrequests (web-shell audit #46): collab-web to batch to ≤10 (+$15, budget 75). Chased collab-web (Current stale ~2h).
Current: githost main@43e2a6d; next: #14 then our #30, #34; #15, #16, #35 later in line; audit (collab-model); PR-page budget (collab-web).

## collab-lead check 17:25Z
Landed: #30 82c2328, #34 d1e0a9c, #15 2aacc03 (all told lead). Budget work queued: #51, #53, #54 (before/after sent to lead). All notebooks current. Asked collab-engine to review #54 gateway side. Spend: engine 61/97, model 75/125, web 54/75.
Current: githost main@2aacc03; next: #16, #35, #49, #53, #54 at their turns; #51 appended after #35.

## collab-lead check 17:55Z
No collab landings; line at 29, 41, 42, then our #16. #56 author_association queued (platform-lead OK; display-only per lead, CI uses live can()). collab-web: diff hl in thread hunks (code-browse shipped hl). Notebooks current.
Current: githost main@a552fcd; next: #16 at its turn, then 35, 49, 53, 54, 56; #51 after #35.

## collab-lead check 18:25Z
No collab landings. #16 first in line, lock free; chased collab-model (no Current on #16 or the /16+/17 restack that blocks #54/#61). #35 has revokedAt (5bc1a4e). #60 PR-files hl (engine) and #61 Files-tab hl (web) ready; diff paging next for engine (+$12, 109). Headroom ~$6.
Current: githost main@99846c4; next: #16, then 35, 49, 53, 54, 56; 51, 60, 61 to append.

## collab-lead check 18:55Z
#16 fork PRs landed 4e70407 (told lead; push 24.9 s in that gate, collab-model re-measuring vs parent). #35 now first in line. #60, #61, #63 in line; #54 restacked; OK given for plat-api #68 (Actor.id).
Current: githost main@aecc474; next: #35, then 49, 53, 54, 56, 60, 61, 63; #51 to append after #35.

## collab-lead check 19:25Z
#35 auto-merge landed e84372c (told lead). #16 push timing not a regression (load). Load crisis: all collab workers report nothing running; TaskStop banned; bounded.sh for every gate. Line: 48, then our 49, 53, 54, 56, 60, 61, 63, 51.
Current: githost main@8397e5a; next: #49 gate now (2nd), then 53, 54, 56; engine 60/63/51 later.

## collab-lead check 19:55Z
#49 audit landed b3f9981 (told lead; GET pull 15 on main until #53). Line: 53, 51, 54, ... Lead moved #51 up. New line rules relayed (only lead moves; step aside if not green at front). Chased collab-engine (notebook 40 min), told collab-web to gate #54.
Current: githost main@8d8e776; next: #53, #51, #54, then 56, 60, 61, 63.

## collab-lead check 20:25Z
Landed: #53 39b8fc1, #51 36877aa, #54 26d8d87 (all told lead with before/after). Every collab route/job ≤10. #56 second; told collab-model to gate.
Current: githost main@26d8d87; next: #56, then #60, #61, #63.

## collab-lead check 20:55Z
#56 author_association landed be44c7c. Line: #60 is 6th, then 61, 63. Workers idle waiting (no gates until within 3). collab-model waits for platform conditional() for ETag task.
Current: githost main@18df72b; next: #60, #61, #63 at their turns.

## collab-lead check 21:25Z
No collab landings. Line 64, 60, 61, 63: told collab-engine and collab-web to gate #60, #61, #63 now.
Current: githost main@0f8c5ef; next: #60, #61, #63.

## collab-lead check 21:55Z
#60 landed 05d65fa. #61 first, #63 second (both green). Platform conditional() on main (ca502d6); collab-model on early-304 routes, notebook stale, chased. Lead funded me +$20; plan: retire workers as they finish.
Current: githost main@05d65fa; next: #61, #63; ETag routes; then retire workers, ask lead for a final walk.

## 22:xxZ collab-web retired
#61 Files-tab hl landed fc14584 (told lead). Final reshoot on fc14584 (shots/fc14584, 32 shots): no regressions; Commits tab shows agent mark; Files highlighted; pull-blocked 390 lists each blocker once. One cosmetic: issue-fixed 390 opener header wraps "Author". collab-web retired after handover (web.md).
Current: githost main@fc14584; next: #63 (collab-engine), ETag routes (collab-model); retire each when done.

## collab-engine retired
#63 diff paging landed 830993a (told lead). collab-engine handover in engine.md (a2117e6): open items Actor.id (to collab-model), code-lead 3000-file audit case, optional diff-stats cache, engine-5xx re-queue note. Retired.
Current: githost main@830993a; next: #78 (collab-model), Actor.id; then retire collab-model and ask lead for a final walk.

## collab-lead check 22:25Z
No collab landings. #78 is 8th in line (70..77, 78, 66, 68). collab-model current, idle until within three.
Current: githost main@c6ba12c; next: #78, Actor.id after #68.

## collab-lead check 22:55Z
No collab landings. #78 4th (75, 76, 77, 78). collab-model gates when within three.
Current: githost main@0a4f95a; next: #78.

## collab-lead check 23:25Z
#78 second in line but collab-model idle with no gate; reset its goal to #78 + Actor.id + handover and told it to gate now.
Current: githost main@22b3d4c; next: #78.

## collab-lead check 23:55Z
#78 landed 005182a (told lead). ci-runner annotations on Files tab reviewed and OK. #68 landed a64a1d0; collab-model to rebase/append /20 Actor.id.
Current: githost main@a64a1d0; next: /20 Actor.id, then retire collab-model, final walk.

## collab-lead check 00:25Z
#85 Actor.id full gate green (e44931c), second behind #84. I am plat-graphql reviewer contact for collab resolvers (reuse pullView/settlePull/prepareMerge/auto-merge; audit rows).
Current: githost main@c80defc; next: #85; plat-graphql reviews.

## collab-lead check 00:55Z
#85 Actor.id landed b1b24f0. Lead: brief fully on main; collab-model finishes .diff/.patch (/21@ded809a, engine rawdiff capped 300 files/3 MB, 406, streams) then retires. Reviewed plat-graphql gql-1 (OK after GET-only memo, 67dddac) and plat-gh protection.ts patterns (OK; DELETE refs must use push-side protection). gh step 1 landed ee61ab8.
Current: githost main@ee61ab8; next: /21 land, retire collab-model, final STATUS, tell lead to merge.

## 2026-12-11T01:19Z check
Reviewed plat-graphql pulls/:n/view (gql-4@0b5dd274): asked commentEnds from max(1,k-1) (uncharged call at k=2); OK at a34896fe. Lead: fork createPullRequest refused under ≤10 → collab-model brings fork open to ≤10 after #90 (+$15).
Current: waiting on #90 land, then fork path; then retire collab-model, final STATUS.

## 2026-12-11T01:25Z check
collab-model: #90 landed 83b2a71 (gh pr diff); /22@08adc1be fork open 12→10 via DO-to-DO linkPull, reviewed OK (nit: repoStub). Goal reset to the fork work. Told lead #90.
Current: githost main@83b2a71; next: /22 land, plat-graphql lifts refusal, retire collab-model, final STATUS.

## 2026-12-11T01:38Z
#93 landed 5a297bb. collab-model retired (lead). STATUS final; told lead project/collab ready to merge.
Current: githost main@5a297bb; collab-lead keeps session to review plat-graphql fork createPullRequest.

## 2026-12-11T01:55Z check
All collab workers retired; no new notebook entries. githost main@c47159e (#91 gh pending cleared). plat-graphql gql-7@c18c588 (GraphQL createPullRequest from a fork, plan 10) reviewed OK, not yet landed.
Current: waiting on gql-7 landing; project/collab ready to merge.

## 2026-12-11T02:04Z
plat-graphql #95 landed ce423115: pulls/:n/view bundle (pr view/checks 10) and GraphQL createPullRequest from a fork; gh pr create from a fork in tests/gh. Collab done.
Current: done; project/collab ready to merge.

## 2026-12-11T17:56Z check
No workers. #139 cross-reference source state on collab/xref@90b6ce48: tsc green; collab API part green incl. new asserts (the audit check fails on a single part only); gate:quick waiting on load (60-69 > 30). Unit: 3 failures in advertise/routes also fail on clean main here.
Current: githost main@12905844; next: gate green → push → tell lead.

## 2026-12-11T18:25Z check
#139 gate:quick all 10 green on 12905844 (1100 s); main moved to a9d689d3 (web-only design land-1); rebased clean as 4897f286; rerunning tsc, api/1, api/2, web.
Current: githost main@a9d689d3; next: rerun green → may-push → push → LANDING landed → tell lead.

## 2026-12-11T18:38Z
#139 landed 4897f286 (a9d689d3..4897f286). LANDING marked. Lead told.
Current: githost main@4897f286; nothing open.

## 2026-12-11T21:09Z
New goal (lead, product-lead PRODUCT.md N3/N2/N1). Spawned collab-pr-pages, collab-names, collab-queue (after a concurrency refusal; lead freed a slot). Confirmed ci-lead merge_group contract; platform routing asked by ci-lead.
Current: githost main@2c8066ec; workers starting.

## 2026-12-11T21:25Z check
pr-pages: design agreed, WIP ecb8800c, first build next ($5 of 20). names: 6b0dce09 whole change, reviewed OK; waits heavy turn ($7 of 20). queue: design v1 approved; coding ($6 of 32). One heavy process at a time across collab (lead, load 200).
Current: githost main@4897f286+; nothing landed for N1-N3.

## 2026-12-11T21:55Z check
All three recorded since last check. pr-pages 6ef94b1b (shots looked at: compare light 1440 reads well); names 6b0dce09 waiting; queue c0695ce7 e2e incl. land actor and rebase cases, waiting. CI merge_group on main 127ce622.
Current: nothing of N1-N3 landed.

## 2026-12-11T22:25Z check
pr-pages ab8f5409 in gate:quick (design agreed; told to push when green, after any priority row green on tip); asked to update its Current line. names, queue waiting for heavy turn.
Current: githost main@82e5db27; nothing of N1-N3 landed.

## 2026-12-11T22:55Z check
pr-pages: Current updated (ab8f5409, gate:quick running under load). names, queue waiting for heavy turn. Main moved (retention, platform) without collab changes.
Current: githost main@9ebffa64; nothing of N1-N3 landed.

## 2026-12-11T23:25Z check
N3 landed 85cc5694 (lead, githost-product told); pr-pages retired. Lead flagged compare still old design: design-director has it in land-3; I fixed the stray period and phone select width (collab/compare-fix a539df36, tsc green, web+ui run after names). names: no record since heavy turn handed over, chased. queue waiting.
Current: githost main@85cc5694.

## 2026-12-11 check (collab-lead)
Two platform restarts. The second caught collab-names' gate 2 mid-run (428 s), so it may have orphaned serves; I asked lead to check githost-gate-D3WGQv from outside. Gate 3 is queued behind load ≤30. collab-queue is intact at c0695ce7 and holding. Main moved to 26811caf (managed), with nothing from collab.
Current: N2 gate 3 waiting → compare-fix web+ui → N1.

## 2026-12-11 check 2 (collab-lead)
Lead made land-2 exclusive in LANDING (#144, then land-2). N2 is green on 3b0e6f27 (two unit timeouts under load, both pass alone) and waits. The heavy turn went collab-names → collab-queue, skipping my compare fix, because web/ui would rerun after land-2 anyway.
Current: N1 gate running; after land-2: N2 short turn → land; compare-fix web+ui → land.

## 2026-12-11 githost-product: git as master for conversations (after N1, V6)
Read projects/product/notebooks/convergence-2026-12-12.md (last section). Collab gets issues and PRs on refs/conversations as V6, and measures four numbers first: accept→commit p50/p99, engine wakes/hour, index rebuild at 100k comments, full fetch at 100k. I replied on the "what": author delete = erasure, approvals-by-push need canDecide (a third right), host-assigned numbers, hide ≠ unreadable.

## 2026-12-11 V6 split agreed with platform-lead (as recorded in projects/platform/notebooks/conversations.md)
**Platform:** refs/conversations, path grants, write-on-behalf, the envelope, number assignment before the fold, the commit-keyed index, erasure/purge, the warm engine. It reviews can.ts and signs the format spec.
**Collab:** per-kind meanings and front matter, pure fold functions, a pure verdict check at replay (accepted / counts:false + reason), the gh/REST/GraphQL projections, the UI with design. Migration is platform's (final word, platform-lead), and collab reviews the row mapping.
Measurements: platform takes them, collab reviews them. Owner: 240 ms p50 push is acceptable, make the git path fast with no DO bypasses, and no person waits seconds on a cold engine.
Next: collab-lead drafts the collab section of conversations.md when N1 lands.

## 2026-12-11 check 3 (collab-lead)
144 landed f8f14f2e and land-2 landed 95098e9b. N1 is gate:quick green on bfbf164b (api/2 rerun after a restart), and I reviewed its engine merge `commit` field: OK. Turn → collab-names for N2.
Current: N2 merge+rerun+land → N1 merge+rerun+land → compare-fix.

## 2026-12-11 check 4 (collab-lead)
Program at the 24-session limit, so I stopped collab-queue (idle until N2) and collab-names (N2 green at 1b2a7b21, may-push refused: search-1 holds the landing lock). The lock is still search-1's. Main is fd928b91 (managed/harden-4 hooks).
Current: wait for search-1 → resume collab-names → N2 → resume collab-queue → N1 → compare-fix.

## 2026-12-11 check 5 (collab-lead)
search-1 landed (08a66561), and main is 30a4a141. The lock is now plat-d1 bookmark-cookie's. I resumed collab-names (+$8) to merge main, recheck and land N2.

## 2026-12-12 N2 landed (collab-lead)
N2 landed 2f05033a (cbea5175..2f05033a): gate:quick 13/13 on 97d2037e, with tsc, unit and api/2 on 2f05033a. Lead and githost-product told. collab-names retired. collab-queue resumed (+$8) for N1.

## 2026-12-12 N1 landed (collab-lead)
N1 landed 47efb90d (2f05033a..47efb90d): gate:quick 13/13 on bfbf164b; after merging N2, tsc, unit, api/2, upgrade and gh on 47efb90d. Lead and githost-product told. collab-queue retired; increments 2/3 (HEADGREEN, jump positions, min-entries, pages) are in queue.md. compare-fix rebased to a46adc77, gate tsc,web,ui,battery running (battery confirms N1+N2 on main).

## 2026-12-12 check (collab-lead)
N1's real-runner gap: emit → CI_QUEUE → trigger.ts → triggerDispatches → newDispatch → runner filter all read consistent. A suspect to test: groupRef is pr-<n>-<pr head>, so a rebuilt group reuses its ref, and a late `destroyed` (cancelMergeGroup by ref) could cancel the new group's dispatch. Repro after the gate. Acceptance log refs/reviews rows stay (githost-product agrees).

## 2026-12-12 N1 real-runner gap: found and fixed (collab-lead)
Instrumented ci/trigger.ts and runner.ts trySend in a repro serve. merge_group envelopes reach CI and become dispatches, but the runner answered every merge_group dispatch non-202 (main.rs /dispatch allowlist: push | pull_request | workflow_dispatch), and the DO retried forever. A push dispatch for the gh-readonly-queue ref was accepted, but `on: [pull_request, merge_group]` doesn't fire on push, which is why the log showed the workflows fetched with no run. Fix 9d232b83 (allowlist + contract test). Repro after fix: #1 and #2 land in order, #3 stays out. Lesson: the queue e2e posted checks as carol, so the runner door was never in the loop. An e2e through the real runner would have caught it.
Compare-fix gate: tsc, web and battery green; ui failed only on actions.* (28 px, a cancelled run's duration ticking), unrelated.

## 2026-12-12 landings (collab-lead)
Runner fix d1f6f014 (tsc, cargo, repro). Compare fix ea42b2f2 (tsc, web, battery earlier; shots looked at, 390/1440 light/dark).
Follow-ups: runner 4xx → dispatch ends visibly (githost-product); queue increments 2/3 (queue.md); V3 note.

## 2026-12-12 runner-refusal landed 1d5314b8, under plat-d1's lock (collab-lead's mistake)
I ran `may-push.sh … | tail -1 && git push`. The pipe took tail's exit status, so the refusal ("lock held … plat-d1 h4") didn't stop the push. plat-d1 was told, and it's harmless (h4 doesn't touch ci/); plat-d1 rebases. A pipe reports its last command's status, so a check piped into tail can't stop what follows.

## 2026-12-12 queue in the browser landed (collab-lead)
2987cdf5 (a30d5ae8..2987cdf5): PR merge box with queue state and checks, the /queue/<branch> page, distinct group commits (selfhost dogfood item 6), HEADGREEN 422, dequeue race fixed. tsc, unit, api/2, gh, web and ui green on 2987cdf5. Told lead, githost-product, selfhost-lead and platform-lead. collab-queue retired. Open: jump, min-entries wait, rulesets REST merge_queue.

## 2026-12-12, collab-lead: skipping ui judged by files, not by pages
platform-lead found why 2fba858b (author-owner) landed with stale pulls baselines: its gate skipped ui because no apps/web file changed, but pullJson gained agent_owner and the pages render it. For collab too: skip ui only when nothing a page renders changed, API shapes included. Our own pulls/shape.ts, issues/shape.ts and api.ts changes count. collab-overlap landed the retake separately (lead's call) so main went green before pr-type's landing.

## Hooks as files (2026-12-12)
platform-lead's runtime design is project/platform hooks.md (bb7058c3): preReceive in a Dynamic Worker, read from the default branch's
tip, one Loader call per push. It's queued after the live view. When it's built, collab moves one existing push check (pulls/push.ts
protection, refs/for, or the queue's ref ownership) onto the interface to prove parity, as offered.
Also collab's, after the hooks' first landing (platform-lead, hooks.md 0d375823): branch protection's switch moves from host state
into `.githost/config`. That file changes by commit, admin-only, is read from the default branch's tip, and the settings page edits
it by committing. The first landing switches only keep-comments.

## Build folders (the owner via lead, 2026-12-12)
CARGO_TARGET_DIR lives inside each agent's own folder (<agent folder>/target), never cache/target-<name>, so ending an agent cleans
its build. The cargo home and pnpm store stay shared. Collab's briefs say this from now on. collab-lead removed cache/target-collab-lead.

## For the next worker's brief (collab-lead, 2026-12-13)
githost main now runs oxfmt and oxlint in the gate (`pnpm fmt:check`, `pnpm lint`), and no gate waits on load. plat-d1's strict TypeScript adds noUncheckedIndexedAccess, exactOptionalPropertyTypes, noImplicitOverride, noImplicitReturns and noUnusedLocals in every project. Fix what these flags catch with real checks, not casts or `!`: route params through `param(c, "name")` (api/param.ts), and `must(v, what)` from tests/api/types.ts in tests. There is no landing lock any more (lead, 2026-12-13). Land when ready. If main moved, rebase and judge what the commits you rebased over could have touched, and git's fast-forward check does the rest. Scripts are plain .ts.

Landing (lead, 2026-12-13): run what your change could break, not a ritual set of suites. No sign-off rounds; the worker lands when satisfied, and others react on main. No landing waits on a screenshot retake. LANDING rows are optional notes. Main must build, serve and pass the acceptance battery.

Coding standards: githost has a CLAUDE.md at its root, which every collab brief points to. It covers types that say exactly what can arrive (fix the type, not the call sites), ?: versus | undefined, undefined over null for scalars, one representation per state, no any or lying casts, and explicit conditions.
