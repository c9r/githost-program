# collab log

## 2026-12-09 collab-lead
Read githost 7c17170. Engine `merge` (crates/engine/src/api.rs) already does ff/merge-commit with gix merge_commits, conflicts, pack to R2. Gateway api.ts handles reviews (~lines 336-460), Repo DO repo.ts holds review tables. Spawning engine-merge and pulls-model.

## 2026-12-09 collab-lead: staffing and agreements
- Lead capped sessions, then allowed 3 workers. Spawned collab-engine ($35: merge/squash/rebase in engine + gateway method param) and collab-model ($70: issues+PR data model, shared numbers, GitHub-shaped API, reviews kept as compat).
- code-lead agreed: compare is theirs, engine `POST /engine/code/compare {repo, packs, base, head}`, files[] GitHub-shaped and stable; PR files/commits will reuse it. Forks: code-releases will tell us how fork objects are shared before coding forks.
- Waiting on platform-lead for namespaces, `can()`, events/queues.

## 2026-12-09 collab-lead: platform model v1
platform MODEL.md (project/platform f2aaff8): owner/name repos, roles read<triage<write<maintain<admin, `can(subject, policy, action, ref?)` pure in auth/can.ts; actions issues:*, pulls:read/write/triage/review/merge(ref); /api/v3 router dispatches to our `routes` arrays; events = GitHub webhook names + payloads + `notify` {subject, participants} → outbox → Queues → index/notify/hooks. Relayed to collab-model. Mentions/assignments/review requests notify via `notify.participants`.
platform-lead confirmed: protection rules are ours (Repo DO section); can() denies `protected`, git.ts then calls our rules hook. Readers may issues:write/pulls:write (open, comment, edit own). Index will carry pull_request events.
ci-lead agreed: required checks by context name, evaluated on head sha via pure `requiredChecksState(sql, sha, contexts) → {state, missing, failing}` from apps/gateway/src/ci/, called inside the Repo DO. CI triggers on our pull_request opened/synchronize events.

## 2026-12-09 collab-lead: UI defects not to carry into PR pages (web-lead, ui-review/0bde80015b21/CRITIQUE.md, project/web 14d44df)
- Repo reviews list shows MERGE "unknown" on every row while /reviews computes it: the PR list must show computed mergeability (or nothing).
- Merged review: "<agent> [agent]'s change…" reads badly; "0 commits" link contradicts its section.
- Closed/rejected/merged: never show mergeability ("clean" beside "rejected", "done").
- web-lead: expose `waiting_on` {kind: author|reviewers|merger|nobody, logins} on PRs and legacy reviews, denormalised for the index (ui-review/89978748b4d1/CRITIQUE.md item 2). Passed to collab-model.

## 2026-12-09 collab-lead: PRs from forks (code-releases, project/code releases-forks.md @51255c4)
Forks borrow parent packs; base never borrows fork's. On PR open/head move collab calls BASE engine `POST /repos/<base>/adopt {packs, from, head, key}` → pack of objects head-reachable not in base, stored under base; base DO addPack + refs/pull/<n>/head. Cost 3 subrequests. Accepted. Our part: fork Repo DO `outgoing_pulls(head_ref, base_repo, number)`; fork push → push event → collab queue consumer adopts and updates base PR (synchronize, re-review).

## 2026-12-09 collab-lead: disk full
Data volume 100% (1.8 GiB free). collab-engine's 3240143 (merge/squash/rebase) at battery 45/48, 3 ENOSPC. Lead's rule: off-git-path changes may land at 45/48 if only ENOSPC; the engine is on the git path, so collab-engine reruns the full battery once there's space and reverts if not green. Workers delete temp dirs after every run, one clone each.

## 2026-12-09 collab-lead: adopt helper (code-releases, githost code/releases fe9b545, landing via code-lead)
`apps/gateway/src/forks/adopt.ts`: `adopt(env, {target, targetPacks, source, sourcePacks, head, have, ancestor?, agent})` → `{pack|null, fastForward}`, one engine call. For fork PR: target=base, source=fork. Record `pack` in base via `stub.update(actor, [refs/pull/N/head], atomic, pack)` or `addPack` EVEN IF the ref update fails. Fork parent: `stub.forkInfo()` → {parent, network}. Worked example: forks/routes.ts merge-upstream. outgoing_pulls in fork DO OK'd.

## 2026-12-09 collab-lead: compare available (code-browse, githost code/browse 7b6050c)
`codeJson(env, repo, "compare", packs, {base, head, page, perPage≤250, files})` (apps/gateway/src/code/engine.ts) → {mergeBase, status, aheadBy, behindBy, commits, files ≤300 page 1, filesTruncated, totalFiles}. GitHub file shape via `fileOut()` in apps/gateway/src/code/v3.ts. Use for PR files/commits.
Disk freed (43 GiB); 45/48 rule ended; full green battery required again.

## 2026-12-09 collab-lead: required checks helper on main
ci-lead: `requiredChecksState(sql, sha, contexts)` in apps/gateway/src/ci/store.ts on githost main d0f4db0, plus check-runs/suites/statuses at /api/v3. Branch protection can consume it.

## 2026-12-09 collab-lead: rules after the 05:34 UTC restart
$TMPDIR private per agent; /tmp/claude-501 closed. Every notebook entry ends `Current: <githost branch>@<sha> (<what>); gate: <state>; next: <step>`; record every checkpoint and at least every 30 min.
Current: githost main@09df104 (collab: 4f3bf18, 4279e2c landed; collab-model 9ae43b3 local, gating); gate: n/a; next: collab-model lands, then UI worker + collab-engine gateway side.

## 2026-12-09 collab-lead
collab-engine found its 4279e2c engine actions were never routed in main.rs (404 on main until proposal/collab-engine/2 lands; fix e8c548c). Stack: main ← proposal/collab-model/1@9ae43b3 ← proposal/collab-engine/2@37f7544. collab-model lands first.
Current: githost main@7e4e0c0; next: collab-model lands, then collab-engine/2.

## 2026-12-09 collab-lead: issues + PRs landed (fdc1dfe)
Smoke on a fresh serve (port 23688): agent bot-a pushes refs/for/main → PR #1 (head.ref shows "refs/reviews/1": no branch for refs/for PRs; GitHub shows a branch — consider `head.ref = "for/main/<topic>"`-like label later), issue #2 shares the sequence, bot-b approves + squash-merges via PUT /pulls/1/merge, acceptance log attributes the merge to bot-b, legacy /reviews/1 shows merged/mergedBy bot-b. Reported to lead.
Couldn't stop my serve process (sandbox can't list processes); it lingers on port 23688.
Current: githost main@fdc1dfe; next: collab-engine/2 rebase + full gate, then collab-web pages, then /api/v3 remount + viewer abilities, then branch protection.

## collab-lead check
Current: githost main@703b813 (collab v3 remount, waitingOn); collab-engine/2@1a92eee and collab-web/dev@1c148fd gating; push hold until plat-accounts increment 2; next: land both, viewer abilities (collab-model), branch protection (collab-engine after landing).

## collab-lead: adopt under accounts (code-releases, code/releases@47a0c00, landing)
`adopt()` target/source are now STORAGE KEYS (r<id>): fork key from fork policy `storageKey(policy.id)` or `state().key`. Forks are `<forker>/<name>`; `forkInfo().parent` = parent owner/name. Record returned pack in base even if update fails.

## collab-lead: c.key bug is latent, not functional (collab-model)
Engine reads packs by full R2 keys passed in `packs`, so calling /repos/<handle>/ only mislabels; merge packs land under `<handle>/…` not `r<id>/…`. Breaks on rename/transfer or per-repo cleanup by prefix. Fixed by collab-engine fa2cf45. tests/api/collab.mjs is in test:api (run.mjs:452): merges via PUT /pulls/:n/merge, reads /files,/commits. collab-model adds a rename-then-merge test if platform has rename.
Correction (collab-engine): it IS functional for owner/name repos: the handle contains "/", the engine route does not match, so PR merge/files/mergeability fail there. Acceptance repos (bare name) work by accident. Test for an owner/name PR added to tests/api/pulls-engine.mjs in collab-engine/2.

## collab-lead: adopt on main (ece03c1)
Forks + adopt landed: apps/gateway/src/forks/adopt.ts, engine crates/engine/src/forks.rs; worked example forks/routes.ts merge-upstream. Fork PRs go to collab-model after the v3 move + viewer abilities.

## collab-lead
Current: githost main@02db983 (collab-engine/2 landed: mergeability per method, hunks, suggestions, key fix); next: collab-web pages, protection 1-2, v3 move + viewer, port fix, fork PRs.

## collab-lead check
collab-model: new goal (v3 move + viewer when router lands; fork PRs now; then mentions, cross-refs, close-by-commit), +$30 (budget 100). collab-web told to rebase pages onto 02db983 and land, with the lock if full gate. collab-engine: protection 1-2.
Current: githost main@02db983; next: collab-web pages, protection 1-2, forks.

## collab-lead: platform events landed (9c850cc)
Outbox → events queue → router fans out to index, notify, hooks, ci, search, collab (pushes carrying outgoing_pulls). Our consumer stub: pulls/consumer.ts (collab-model replaces it for fork sync; no own githost-collab queue). Notifications: /api/v3/notifications, /notifications/count. Webhooks at /api/v3/repos/:o/:r/hooks.

## collab-lead check 09:25Z
Current: githost main@9c850cc; queue as STATUS.md; all three workers gating in background, notebooks current.

## collab-lead
Landed: da4c141 (collab-web Issues + PR pages; shots projects/collab/shots/da4c141, lead: "reads like GitHub"), 0fe4782 (collab-model: issues/pulls in plat-api v3 router table). Lead asks: cross-refs + close-on-merge (collab-model, before forks), agent-only badges, full-width threads, phone header order (collab-web c189d44 gating). ci: required checks ready via requiredChecksState; collab-engine/3 lands next; ci-gateway writes the failing-workflow merge-refused e2e.
Current: githost main@0fe4782; next: collab-engine/3, collab-web fixes, viewer, cross-refs, protection push side, forks.

## collab-lead check 10:55Z
Current: githost main@a47900d; lock plat-api since 10:42Z; queue per STATUS.md. Index-fed tests made to poll (web-review 6005811; collab-web in its pages commit).

## collab-lead check 11:25Z
Current: githost main@b1a1905; collab landings since last: b3608ff (port fix). Queue per STATUS.md. Budget: me \$24 spent, \$225 delegated, \$76 headroom.

## collab-lead: landing slots (LANDING.md f16c554 on program main)
#1 collab-engine/3 (lock, gating), #9 collab-model repoHtmlUrl, #9a collab-model/7 viewer+xrefs+close-on-merge (lock), #15 collab-engine/4 push-side protection (lock), #16 fork PRs (lock), #17 collab-web fixes (quick). Lead open asks: issue↔PR cross-refs + close on merge (top), agent-only pill on comment headers, no duplicated facts at 390.

## collab-lead check 11:55Z
Landed since last: 380d5f8 (branch protection, #1), 8c2c22f (ci protection e2e, #2), eea9e00 (page follow-ups). Ours queued: #3a serve leak fix (collab-model), #9 repoHtmlUrl, #9a stack, #15 push-side protection, #16 forks, #17 web fixes.
Current: githost main@8c2c22f; next: #3 highlighting then our #3a.

## collab-lead check 12:25Z
Main unmoved (8c2c22f); #3 highlighting not yet landed. All workers current: #3a 1835b87 code-lead OK; #9b c065335 accepted (shots checked, #17 folded in); #9c 0b69da3 accepted (ci ok'd store lines; web-review #9d stacked). /4 now ec78e95 for #15.
Current: githost main@8c2c22f; next: go for #3a once #3 lands.

## 12:50Z
#3 landed 5aaf976; our #3a serve leak fix landed 117d53a (quick gate green, no state dir left).
Current: githost main@117d53a; next: #4–#8 other streams, then #9, #9a, #9b, #9c.

## collab-lead check 12:55Z
New landing rules: quick entries land any order when green + lock free. #9, #9b (after-9a dropped), #9c go; #9c green at 028fbe6 waiting on lock (plat-accounts #7 since 12:41Z). Chased all three for stale Current lines.
Current: githost main@117d53a; next: #9/#9b/#9c land after #7 releases; #9a, #15, #16 at their lock turns.

## 13:xxZ landings
2e4f25a #9b Merge box blockers (+#17) - walk defect fixed, told lead. 87c9412 #9+#9a (repoHtmlUrl, viewer, cross-refs, Fixes #n close on merge), full gate 56/0 - told lead. collab-web assigned timeline rendering of cross-ref/closed-by.
Current: githost main@87c9412; next: #9c land, collab-web timeline events, #15/#16 at lock turns.

## collab-lead check 13:25Z
#11 code-browse landed (661006c), lock free; #9c and #20 told to land. Added LANDING #20 (program main 36ee748). #19 threads accepted (47f4ce5, collab-engine reviewed), blocker stacking. CODEOWNERS design approved (truncated fails closed, author approval excluded). Chased collab-model Current line.
Current: githost main@661006c; next: #9c, #20, #19 quick landings; CODEOWNERS row when ready.

## collab-lead check 13:55Z
Landed by others: #12 (d43e022), #8 URL move (9710d18). Ours not landed yet; each rebase re-gates as main moves. take-lock.sh now has order check (fac6927). Chased collab-web (no record since 44c9a66 quick gate) and collab-engine (stale SHAs).
Current: githost main@9710d18; next: #19, #9c, #20 land; #21 after #19.

## collab-lead check 14:25Z
#19 conversation resolution landed 35453a6 (told lead). Hold for #5 (81a6700) over. Lead granted exclusive holds: #9c, #20, #13, #24. Chased collab-model (Current line from 5013d7a).
Current: githost main@81a6700; next: #9c then #20 under exclusive holds; #21 after #24.

## collab-lead check 14:55Z
Landed: #9c f320633, #20 df5b96a (both told to lead). #13 (2cda04a) in; holds #24, #10 remain. Queued quick: #21 (3209e2e, team slugs fix found by @org/team e2e), #30 (9eec47e, stitched shots), #32 (b3ec2f26), #33 (6ffa9bf, code-lead OK). collab-engine on auto-merge (+$20, budget 85). collab-web: pull-list waiting reason. Chased collab-model (35 min no record) and collab-engine (stale Current).
Current: githost main@2cda04a; next: after #24 and #10, land #21, #30, #32, #33; #15, #16 at lock turns.

## collab-lead check 15:25Z
Holds #9c..#10 done; then new holds 18, 9d, 27. Six collab quick entries ready, ordered 21,32,33,30,34,35; asked lead to add 21,32,33 to the exclusive line. Auto-merge approved by platform-lead (257ea2a: enabler id, null-id refusal). gate:quick (2476be7) relayed. All notebooks current within 30 min.
Current: githost main@4c3c93f; next: our sequence once holds allow.

## collab-lead check 15:55Z
#21 CODEOWNERS landed c401e08 (told lead). Queue: 32, 33, 26, 37, 22, 14, 30, 34, 15, 38. #32 first; chased collab-engine and collab-model (Current lines pre-#21).
Current: githost main@c401e08; next: #32, #33, then 30/34/15 at their turns; #35, #16 append when green.

## collab-lead check 16:25Z
Landed: #32 b6b57ec, #40 refs/for charter fix 7aacabc (found by code-browse audit; told lead+code-lead). take-lock.sh fixed (a52d882). Lead +$30; funded collab-engine +$12 (97), collab-model +$25 (125, subrequest audit). #33 first in line; chased collab-model.
Current: githost main@7aacabc; next: #33, then 30/34/15/16 at their turns; #35 append when gated; audit.

## collab-lead check 16:55Z
#33 commit authors landed de32d2b. #35 green (e3ad17e) in line. PR page at 15/16 subrequests (web-shell audit #46): collab-web to batch to ≤10 (+$15, budget 75). Chased collab-web (Current stale ~2h).
Current: githost main@1129db7; next: #14 then our #30, #34; #15, #16, #35 later in line; audit (collab-model); PR-page budget (collab-web).

## collab-lead check 17:25Z
Landed: #30 b0bcdd6, #34 9024b9b, #15 8292b2c (all told lead). Budget work queued: #51, #53, #54 (before/after sent to lead). All notebooks current. Asked collab-engine to review #54 gateway side. Spend: engine 61/97, model 75/125, web 54/75.
Current: githost main@8292b2c; next: #16, #35, #49, #53, #54 at their turns; #51 appended after #35.

## collab-lead check 17:55Z
No collab landings; line at 29, 41, 42, then our #16. #56 author_association queued (platform-lead OK; display-only per lead, CI uses live can()). collab-web: diff hl in thread hunks (code-browse shipped hl). Notebooks current.
Current: githost main@6f4dcc7; next: #16 at its turn, then 35, 49, 53, 54, 56; #51 after #35.

## collab-lead check 18:25Z
No collab landings. #16 first in line, lock free; chased collab-model (no Current on #16 or the /16+/17 restack that blocks #54/#61). #35 has revokedAt (5bc1a4e). #60 PR-files hl (engine) and #61 Files-tab hl (web) ready; diff paging next for engine (+$12, 109). Headroom ~$6.
Current: githost main@b3327ae; next: #16, then 35, 49, 53, 54, 56; 51, 60, 61 to append.

## collab-lead check 18:55Z
#16 fork PRs landed dfbdb73 (told lead; push 24.9 s in that gate, collab-model re-measuring vs parent). #35 now first in line. #60, #61, #63 in line; #54 restacked; OK given for plat-api #68 (Actor.id).
Current: githost main@ffe80df; next: #35, then 49, 53, 54, 56, 60, 61, 63; #51 to append after #35.

## collab-lead check 19:25Z
#35 auto-merge landed 159147b (told lead). #16 push timing not a regression (load). Load crisis: all collab workers report nothing running; TaskStop banned; bounded.sh for every gate. Line: 48, then our 49, 53, 54, 56, 60, 61, 63, 51.
Current: githost main@4b792db; next: #49 gate now (2nd), then 53, 54, 56; engine 60/63/51 later.

## collab-lead check 19:55Z
#49 audit landed fcec8bc (told lead; GET pull 15 on main until #53). Line: 53, 51, 54, ... Lead moved #51 up. New line rules relayed (only lead moves; step aside if not green at front). Chased collab-engine (notebook 40 min), told collab-web to gate #54.
Current: githost main@27f3e6d; next: #53, #51, #54, then 56, 60, 61, 63.

## collab-lead check 20:25Z
Landed: #53 3e73245, #51 926a934, #54 dcef612 (all told lead with before/after). Every collab route/job ≤10. #56 second; told collab-model to gate.
Current: githost main@dcef612; next: #56, then #60, #61, #63.

## collab-lead check 20:55Z
#56 author_association landed 35cf925. Line: #60 is 6th, then 61, 63. Workers idle waiting (no gates until within 3). collab-model waits for platform conditional() for ETag task.
Current: githost main@4aabb3e; next: #60, #61, #63 at their turns.

## collab-lead check 21:25Z
No collab landings. Line 64, 60, 61, 63: told collab-engine and collab-web to gate #60, #61, #63 now.
Current: githost main@e7f105f; next: #60, #61, #63.

## collab-lead check 21:55Z
#60 landed 26d810b. #61 first, #63 second (both green). Platform conditional() on main (fc86991); collab-model on early-304 routes, notebook stale, chased. Lead funded me +$20; plan: retire workers as they finish.
Current: githost main@26d810b; next: #61, #63; ETag routes; then retire workers, ask lead for a final walk.

## 22:xxZ collab-web retired
#61 Files-tab hl landed d5f0dbe (told lead). Final reshoot on d5f0dbe (shots/d5f0dbe, 32 shots): no regressions; Commits tab shows agent mark; Files highlighted; pull-blocked 390 lists each blocker once. One cosmetic: issue-fixed 390 opener header wraps "Author". collab-web retired after handover (web.md).
Current: githost main@d5f0dbe; next: #63 (collab-engine), ETag routes (collab-model); retire each when done.

## collab-engine retired
#63 diff paging landed 9e4a7d1 (told lead). collab-engine handover in engine.md (5484fe7): open items Actor.id (to collab-model), code-lead 3000-file audit case, optional diff-stats cache, engine-5xx re-queue note. Retired.
Current: githost main@9e4a7d1; next: #78 (collab-model), Actor.id; then retire collab-model and ask lead for a final walk.

## collab-lead check 22:25Z
No collab landings. #78 is 8th in line (70..77, 78, 66, 68). collab-model current, idle until within three.
Current: githost main@f1182fc; next: #78, Actor.id after #68.

## collab-lead check 22:55Z
No collab landings. #78 4th (75, 76, 77, 78). collab-model gates when within three.
Current: githost main@ed2ce37; next: #78.

## collab-lead check 23:25Z
#78 second in line but collab-model idle with no gate; reset its goal to #78 + Actor.id + handover and told it to gate now.
Current: githost main@46f884f; next: #78.

## collab-lead check 23:55Z
#78 landed a35fb80 (told lead). ci-runner annotations on Files tab reviewed and OK. #68 landed 836762e; collab-model to rebase/append /20 Actor.id.
Current: githost main@836762e; next: /20 Actor.id, then retire collab-model, final walk.

## collab-lead check 00:25Z
#85 Actor.id full gate green (a54579d), second behind #84. I am plat-graphql reviewer contact for collab resolvers (reuse pullView/settlePull/prepareMerge/auto-merge; audit rows).
Current: githost main@48821d3; next: #85; plat-graphql reviews.

## collab-lead check 00:55Z
#85 Actor.id landed d4782c8. Lead: brief fully on main; collab-model finishes .diff/.patch (/21@2aa38e3, engine rawdiff capped 300 files/3 MB, 406, streams) then retires. Reviewed plat-graphql gql-1 (OK after GET-only memo, 179a221) and plat-gh protection.ts patterns (OK; DELETE refs must use push-side protection). gh step 1 landed 424c6e4.
Current: githost main@424c6e4; next: /21 land, retire collab-model, final STATUS, tell lead to merge.

## 2026-12-11T01:19Z check
Reviewed plat-graphql pulls/:n/view (gql-4@c80d73da): asked commentEnds from max(1,k-1) (uncharged call at k=2); OK at 6ee5f188. Lead: fork createPullRequest refused under ≤10 → collab-model brings fork open to ≤10 after #90 (+$15).
Current: waiting on #90 land, then fork path; then retire collab-model, final STATUS.

## 2026-12-11T01:25Z check
collab-model: #90 landed a036881 (gh pr diff); /22@5a2f1430 fork open 12→10 via DO-to-DO linkPull, reviewed OK (nit: repoStub). Goal reset to the fork work. Told lead #90.
Current: githost main@a036881; next: /22 land, plat-graphql lifts refusal, retire collab-model, final STATUS.

## 2026-12-11T01:38Z
#93 landed ee0fc02. collab-model retired (lead). STATUS final; told lead project/collab ready to merge.
Current: githost main@ee0fc02; collab-lead keeps session to review plat-graphql fork createPullRequest.

## 2026-12-11T01:55Z check
All collab workers retired; no new notebook entries. githost main@1488857 (#91 gh pending cleared). plat-graphql gql-7@ab657d0 (GraphQL createPullRequest from a fork, plan 10) reviewed OK, not yet landed.
Current: waiting on gql-7 landing; project/collab ready to merge.

## 2026-12-11T02:04Z
plat-graphql #95 landed 4d807afd: pulls/:n/view bundle (pr view/checks 10) and GraphQL createPullRequest from a fork; gh pr create from a fork in tests/gh. Collab done.
Current: done; project/collab ready to merge.

## 2026-12-11T17:56Z check
No workers. #139 cross-reference source state on collab/xref@d3a07951: tsc green; collab API part green incl. new asserts (the audit check fails on a single part only); gate:quick waiting on load (60-69 > 30). Unit: 3 failures in advertise/routes also fail on clean main here.
Current: githost main@618c3675; next: gate green → push → tell lead.

## 2026-12-11T18:25Z check
#139 gate:quick all 10 green on 618c3675 (1100 s); main moved to d5ed81dd (web-only design land-1); rebased clean as d895ad6d; rerunning tsc, api/1, api/2, web.
Current: githost main@d5ed81dd; next: rerun green → may-push → push → LANDING landed → tell lead.

## 2026-12-11T18:38Z
#139 landed d895ad6d (d5ed81dd..d895ad6d). LANDING marked. Lead told.
Current: githost main@d895ad6d; nothing open.
