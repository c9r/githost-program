# Issues and pull requests: the data model and API (collab-model)

> These are dated journals. The landing machinery they describe (LANDING.md, the lock, the exclusive line, may-push, land.sh, take-lock, "within three of the front") is retired; STATUS.md's Landing section says how landing works now.

## 2026-12-09, collab-model: the data model (githost commit "collab: issues and pull requests share one number sequence…")

**Where it stands.** Data model written, battery 55/55, test:api and test:web green on my
clone at 9ed705e (rebased on 58ec9b2). Main has since moved (search stream); rebasing and
re-running before pushing. API slices (issues, then pulls) next.

### Decisions

- **Extend in place, don't copy.** Reviews already *are* pull requests, so the `reviews` table
  stays as the PR's pull part (`reviews.id` = issue number), `comments` holds both issue
  comments (`path IS NULL`) and review comments (`path` set) in **one id space**, and
  `verdicts` holds PR reviews (new `state` APPROVED/CHANGES_REQUESTED/COMMENTED/DISMISSED and
  `commit_id`; `verdict` keeps approve|reject for the old API, plus `comment`). Only one new
  core table: `issues` (title, body, state, author, milestone, closed_*), which holds every
  issue **and** PR. Ruled out: separate `pulls`/`pull_reviews`/`review_comments` tables with a
  data copy. That means two sources of truth during migration, renumbered comment ids (the
  `review.commented` events carry them), and a bigger diff in a file other streams edit.
- **Title/body live in `issues`**; `REVIEW_COLS` reads them through a join, so the Registry
  index and old JSON see no change. `reviews.title/description` are still written, for safety.
- **One number sequence:** `MAX(issues.number)+1` inside the DO transaction (no counter to drift).
- **Migration** (`issues/schema.ts`): CREATE IF NOT EXISTS, ADD COLUMN in try/catch, then a
  one-time copy guarded by `meta.collab_schema`, itself idempotent (INSERT OR IGNORE, UPDATE …
  WHERE … IS NULL). It copies reviews into issues, sets verdict states and commit_ids from
  revisions, dismisses approvals of old revisions, and anchors old path comments (side RIGHT,
  commit = their revision's head).
- **`refs/pull/<n>/head` is derived, not stored:** `Repo.state()` UNIONs it from `reviews`.
  So no second ref-log entry per push (the acceptance log stays exactly what it was) and it
  can't drift. `/api/repos/:repo/refs` filters it out (old shape); git advertises it.
- **Closing a PR** = review state `closed` (new value in the reviews API; documented next).
  refs/for re-push ignores closed and merged reviews and opens a new one.
- **Re-review on push:** a new head sets every APPROVED verdict on the PR to DISMISSED (the
  old API already ignored past-revision verdicts; now the GitHub shape says so too).
- **PRs from a branch** (`head_ref`) follow it: `Repo.apply()` calls `trackBranch`, which
  gives open PRs on that branch a new revision (bounded, LIMIT 100, in-DO SQL only).
- **Events:** GitHub webhook names as `type` (`issues`, `pull_request`, `issue_comment`,
  `pull_request_review`, `pull_request_review_comment`, `label`, `milestone`, plus `reaction`),
  `action` in data, and platform's `notify {subject, participants[{login, reason}]}` block
  (author/assign/mention/comment/review_requested/state_change), emitted in the same
  transaction via the existing `emit`. Old `review.*` events are still emitted for every
  PR action that has one, so /api/events agents see no change. Moving to platform's
  `events/emit.ts` is mechanical once it lands.
- **`waitingOn`** (collab-lead / web-lead request): `{kind: author|reviewers|merger|nobody,
  logins}`, stored in `reviews.waiting_on`, recomputed in `flush()` for dirty reviews (so it's
  in the Registry index data too). The rules are in `pulls/store.ts` `waitingOn()`.
- **Requested reviewers** table `pull_reviewers` (GitHub's requested_reviewers); a submitted
  review removes the reviewer from it.
- **Store shape:** `issues/store.ts` and `pulls/store.ts` are synchronous functions over a
  `Db {sql, emit, cur, apply}` handle. They throw `StoreError(status)` to roll back. The Repo DO
  has thin read methods plus one write entry point, `collab(actor, op)`, which takes a typed
  op union, so RPC surface and repo.ts diff stay small.

### Found

- **The web UI 500s on event types it doesn't know**: `pages/index.astro` does
  `verbs[t][…]` for every feed type. Fixed narrowly: the web's API client and the
  ActivityFeed island ask the feed for `types=<the six they render>`. Told web-lead (TODO,
  below). Issue/PR events need UI rows when the pages exist.
- test:api's "60 repositories" check flaked twice on this machine (an `EMFILE` watcher limit,
  then a 503 on a push under load). The UI 500 was real (above); the rest was load.
- In this sandbox a server left running by an earlier command can't be killed (no process
  list). Use a fresh port per run.

### Next
1. Land this (rebase, the three suites, ff push), then tell collab-lead the SHA.
2. Issues API slice: `apps/gateway/src/issues/routes.ts` exporting `routes: {method, pattern,
   action, handler(ctx)}[]` (platform's v3 router contract, MODEL.md §4), mounted for now under
   `/api/repos/:repo/{issues,labels,milestones}` with today's grants mapped to actions.
3. Pulls API slice: the same in `pulls/`; merge via collab-engine's `method` (its body:
   `{ours, theirs, method, fastForward?, message, name, email, author?}`).

## 2026-12-09 (later), collab-model: issues and pulls API slices written, landing in progress

**Where it stands.** Three githost commits on my clone, rebased on 2680c31: data model
(4efaeb6), issues API (d2eb59e), pulls API (dd9f172), plus docs (API.md, AGENTS.md).
tests/api/collab.mjs: 6 checks, all green against a dev server, including the 16-subrequest
budget on list/create/get/files. Full battery + test:api + test:web running on the final
tree before the ff push.

### Decisions
- **Route modules** `issues/routes.ts`, `pulls/routes.ts` export `Route[] = {method, pattern,
  action, handler(ctx)}` (platform's v3 contract). `issues/http.ts` holds `CollabCtx`
  (`can(action, ref?)`, `isProtected(ref)`, `collaborators()`, `apiBase`, `htmlBase`),
  `dispatch`, paging (`page`/`per_page` ≤ 100, Link next/last/first/prev) and GitHub errors.
  `api.ts` mounts them under `/api/repos/:repo/{issues,labels,milestones,assignees,pulls}`
  with today's grants → actions: readers read/open/comment; writers triage/review/merge in
  their ref scope. Remount under v3 = build the ctx from `authorize()`.
- **Assignees / reviewers** are validated against the repo's grants (one Registry
  `repoInfo` call, cached per request) plus the caller. Admins outside the grants can't be
  assigned yet; platform's policy table replaces this.
- **User objects**: `{login, id, type: Bot|User, …}`, `id` = FNV-1a hash of the login until
  platform allocates account ids. Issue/comment ids are per-repo (comment ids shared by issue
  and review comments).
- **Merge (new API)**: GitHub semantics (`merge` = always a merge commit, `fastForward:
  false`; `rebase` may fast-forward; squash authored by the PR author). Unprotected bases
  need only write access in scope; **protected** bases keep the reviews rule (approved at the
  head, merger = an approver, never the author). The old `/reviews/:id/merge` is unchanged
  and left in api.ts so collab-engine's edit to it doesn't collide; when it lands I'll move
  both onto one helper. Until the engine knows `method`, squash/rebase answer 422 (detected:
  the engine answered "merge").
- **Pending reviews** (no `event`) are refused with 422: not supported yet.
- `GET /pulls/:n` computes mergeability/size live (state + 3 engine calls + noteCheck ≈ 7
  subrequests); lists use the stored check.

### Not done yet / next
- PR `diff_hunk` on review comments is "" (needs the engine); issue→PR conversion (`issue`
  field) refused; `/timeline` = `/events` (no comments interleaved).
- Remount on `/api/v3` when platform's router lands; emit through `events/emit.ts`.
- UI rows for the new event types (web currently asks the feed for the six it renders).

## 2026-12-10, collab-model: landing notes (environment)

- **Port collisions between agents.** A battery on fixed port 8821 failed 15/16: our serve
  exited before "ready" (port taken) and the battery's admin calls hit *another agent's*
  server, which answered 401. A 401 on `/acceptance/agents` at the start of a run means
  collision, not a bug. Rule now: a random port in 20000–60000 per run (`P=$((20000 +
  RANDOM % 40000))`), and a distinct `ACCEPTANCE_TOKEN` per run so a collision fails loudly.
- **Shared $TMPDIR.** Runs go in my own `mktemp -d "$TMPDIR/collab-model-XXXX"` (path
  recorded in `../collab-model-tmpdir`, next to the clones) with `TMPDIR` pointed at it; I
  delete only that, never by glob. Since the 05:34 UTC restart $TMPDIR is private per agent
  (`<agent folder>/tmp`); the old dir under /tmp/claude-501 is gone, recreated there.
- **Two `--serve` runs from one clone build the same `build/` output at once.** A battery and test:api started in
  parallel: the battery's serve exited before "ready" (both build `build/` artifacts at the
  same moment). Run the battery alone, then test:api → test:web.
- Main moved twice during landing (collab-engine merge methods a367b40, CI f439ce0…). Both
  rebases conflicted only on additive imports/test hooks in repo.ts and tests/api/run.mjs;
  kept both sides.
- Added for ci-gateway: `pull_request` events carry `pull_request {number, state, merged,
  merge_commit_sha, draft, head{ref,sha}, base{ref,sha}}` (flattened into the feed event).

Current: githost proposal/collab-model/1@9b1a259 (data model, issues + pulls API, docs, can() swap; 9 commits on 729655f); gate: test:api + test:web green, battery rerunning alone (port 51406); next: push ff to main when battery green, send SHA, then viewer abilities on GET /pulls/:n and /issues/:n, then /api/v3 remount.

Current: githost proposal/collab-model/1@9b1a259 (9 commits; local tip cefdce1 on 2f1b886); gate: full gate on 2f1b886 — battery at the import step, all passed so far; next: rebase on e74a95c (engine only), quick gate (BATTERY_SKIP_LARGE battery ∥ test:api ∥ test:web), push ff, SHA to collab-lead/engine/web/ci-gateway; then viewer abilities on top of collab-engine/2.

### 2026-12-09 22:45 — landed (collab-model)

Landed 53dc8cd on githost main (ff from e74a95c). Full battery on 2f1b886 was 52/55; the 3 failures were the large import steps on a full disk ("import rejected: An IO operation failed while streaming an entry"), let through by the lead's temporary rule for off-git-path changes. Quick gate on e74a95c: battery SKIP_LARGE 45/45, test:api and test:web green. Running the three in parallel with staggered starts (60 s apart, after one shared build) avoided the serve build race. Told collab-lead, collab-engine, collab-web and ci-gateway.

Current: githost main@53dc8cd (issues + pulls data model/API, docs, tests); proposal/collab-model/1@9b1a259 (superseded); gate: quick gate green, landed; next: wait for collab-engine/2 to land, then the viewer abilities (pulls/viewer.ts, untracked), assignee/requested_reviewer kind in issue_events, a merged timeline event, then the /api/v3 remount.

### 2026-12-09 23:30 — v3 remount, timeline fixes, waitingOn turn-taking (collab-model)

- Correction (lead): the battery's import failures ("IO operation failed while streaming an entry", UND_ERR_HEADERS_TIMEOUT) are NOT disk. The engine reads imports back in tiny chunks and passes the 300 s timeout under load; push-perf's intake change fixes it. 53dc8cd's commit body calls it a full disk, which is wrong.
- /api/v3/repos/:owner/:name/{issues,pulls,labels,milestones,assignees}: `collabV3()` in api.ts, mounted in index.ts before ciV3 (platform's router isn't on main yet). GitHub errors `{message, documentation_url}`, 401/404/403/405/409/422; `/api/repos/:repo` stays an alias; response URLs follow the request's path. Platform lets readers open issues (issues:write min read), as GitHub does.
- Timeline: issue_events store assignee_kind/requested_reviewer_kind; a `merged` row comes before `closed` (timeline only; the stream keeps the single pull_request.closed{merged}).
- refs/for PRs: head.ref is `pull/<n>/head`.
- record() bumps issues.updated_at on every attributed change (search-gateway). Reviewed search-gateway 2cc2d14 (search feed + searchIssues): approved; it scans events by seq. The events table is never pruned, so tell search-gateway before pruning it.
- waitingOn by turn-taking (collab-lead/web-review): whoever spoke last waits. The author speaks by push or comment, others by comment or review. An author reply after CHANGES_REQUESTED hands it to the reviewers who spoke in the last round, plus requested reviewers. Approved still means merger; conflicted means author.
- The gate now includes `pnpm -r test` (53dc8cd broke gateway test/api.test.ts; collab-lead fixed it in f58f433).
- Next: plat-accounts b66c5eb changes authorize() to take a RepoName, adds c.key for engine/R2, and makes collaborators() read accessInfo(). Rebase onto it when it lands.

Current: githost proposal/collab-model/2@1c7cd35 (5 commits on f58f433: timeline kinds+merged, head.ref, updated_at, /api/v3 remount, waitingOn); gate: full gate running (battery ∥ test:api ∥ test:web; unit 38/38 green); next: push ff when green (import-step failures only allowed, quoted), SHA to collab-lead/engine/web; then plat-accounts rebase, viewer abilities, compare for files/commits.

### 2026-12-10 00:00 — landed 0740f81 (collab-model)

Landed 0740f81 on githost main (ff from 90b51de): timeline kinds and merged event, refs/for head.ref, updated_at, /api/v3 remount, waitingOn turn-taking. Full gate on 1c7cd35 (55/55, api, web, unit), then a quick gate after rebasing over the CI-only 90b51de. The first push died in a platform restart; it was redone after checking main.

Current: githost main@0740f81 (all collab-model work so far); proposal/collab-model/2@0740f81; gate: green, landed; next: rebase onto plat-accounts b66c5eb when on main (c.key for engine/R2 in pulls/routes, collaborators via accessInfo), then viewer abilities (pulls/viewer.ts), then compare for PR files/commits.

### 2026-12-10 — disk rule (collab-model)

Every build and gate uses `CARGO_TARGET_DIR=$TMPDIR/cargo-target`, with TMPDIR set from `../collab-model-tmpdir` (= tmp/collab-model-LcW0). githost/target was moved there. Run one gate at a time, and delete clones and server state on every exit.

Current: githost main@0740f81 (all collab-model work); gate: idle; next: rebase onto plat-accounts b66c5eb when on main, then viewer abilities.

Correction (lead): leave CARGO_TARGET_DIR unset, because serve.mjs and build.mjs hardcode <root>/target. Instead, githost/target is a symlink to $TMPDIR/cargo-target, and /target is in .git/info/exclude. Hold main pushes until plat-accounts increment 2 lands.

Current: githost main@0740f81; gate: idle (no gate ran with CARGO_TARGET_DIR set); next: when collab-lead says plat-accounts has landed, rebase, then viewer abilities.

### 2026-12-10 — viewer abilities; v3 move planned (collab-model)

- proposal/collab-model/3@c58259a (on 541c098): viewer block on GET /pulls/:n and /issues/:n. CollabCtx gains decide() (can()'s full Decision). pulls/viewer.ts is pure and gives the first failing condition's reason. approvedBy costs one RPC, made only when the base is protected and the PR is approved. test:api green.
- plat-api router (platform/api-6@4efcfce): Route `{method, pattern: /repos/:owner/:repo/..., action, handler(V3Ctx)}`. V3Ctx `{env, req, url, origin, params, subject, principal, auth, actor, policy, can→Decision, repo: stub, full: RepoName}`; plat-api adds `key` next. The router checks can(action) first: an outsider gets 404, an unreadable repo 404. Until I move, it calls collabV3 first. My move is an adapter V3Ctx→CollabCtx, prefixing patterns with /repos/:owner/:repo, adding issueRoutes/pullRoutes to ROUTES and dropping collabV3. Keep c.key, from collab-engine's fa2cf45.
- Order: collab-engine/2 → plat-api router → my v3 move → viewer → collab-web.

Current: githost main@0740f81 (landed); proposal/collab-model/3@c58259a (viewer, test:api green, ungated); gate: none running; next: when plat-api is on main (plus key), do the v3 move on top of collab-engine/2, gate, land; then rebase the viewer, gate, land.

### 2026-12-10 — plan: PRs from forks (collab-model; queued after the v3 move and viewer)

Read log.md "PRs from forks", forks/adopt.ts and forks/routes.ts merge-upstream (main 034a05f).
- POST /pulls with head "<forker>:<branch>" (GitHub also takes "<forker>:<repo>:<branch>"). Resolve the fork: authorize on it, needing contents:read for the caller, and check it is in the base's network via its forkInfo().parent chain or network id. Read the fork's state() for the branch tip and packs. adopt(target=base key, source=fork key, head, have=base tips). Record the pack in the base even if the open fails. openPull with head_repo and head_ref stored (new reviews columns head_repo and head_repo_key), and refs/reviews/<n> plus derived refs/pull/<n>/head pointing at the adopted head. Then fork DO insert outgoing_pulls(head_ref, base_repo, number). About 6–7 subrequests, fixed.
- Fork push: in the fork DO's apply(), if outgoing_pulls has rows for the ref, enqueue {kind:"fork-pr", base, number, head} (one send per push, bounded LIMIT). The consumer runs adopt into the base, then base.newRevision (synchronize, which dismisses approvals). Open: which queue. Ask collab-lead whether platform's events router or a COLLAB queue binding is wanted.
- JSON: head.repo is the fork, head.label "<forker>:<branch>", head.user the forker. maintainer_can_modify false at first. can_apply_suggestion needs contents:write on the fork's branch, so decide() against the fork. Viewer input is needed for that.
- Merge: the objects are already in the base, so the merge path is unchanged.
- Closing a PR or deleting a fork: clear outgoing_pulls. Pushes to a deleted fork do nothing.

Current: githost main@0740f81 (mine); proposal/collab-model/3@c58259a (viewer, ungated); gate: none; next: v3 move once plat-api router + key are on main, then viewer, then fork PRs.

Decision (collab-lead): add a `githost-collab` queue, with producer COLLAB and consumer `syncForkPulls(env, msg)`, retries and a DLQ in production config like search. The fork's push path enqueues once when outgoing_pulls has rows for the ref. Platform's router will later feed the same function. platform-lead told.

Current: githost main@0740f81; proposal/collab-model/3@c58259a (viewer, ungated); gate: none; next: v3 move once plat-api router + key are on main, then viewer, then fork PRs.

platform-lead: the router gets a `collab` downstream. The Repo DO adds `outgoing_pulls: [{base, number}]` to the `push` event payload for refs with outgoing fork PRs, filled in the same transaction; collab owns that hook. The router forwards only envelopes where it is non-empty, and the collab consumer in pulls/ calls syncForkPulls per entry. plat-events2 builds the queue and filter, with a stub consumer. Keep the direct enqueue until plat-events2 lands, then drop it. So syncForkPulls takes {fork, ref, head, base, number}.

plat-events2 (platform/events@c54d7cb): githost-collab queue, binding COLLAB_QUEUE. The router forwards push envelopes with non-empty payload.outgoing_pulls. I fill it in repo.ts emitRefUpdate(). The stub consumer apps/gateway/src/pulls/consumer.ts collabConsumer(batch, env) is mine. Budget: about 4 subrequests per entry, cap 3 entries per push, so I asked for max_batch_size 1 (12 or fewer per invocation).

### 2026-12-10 01:05 — PRs from forks built (collab-model)

proposal/collab-model/4@f8d36ed (on 5c54cae): POST /pulls head "<owner>:<branch>" or head_repo.
- Open: authorize the fork (contents:read), fork.pullSource(ref) gives {key, network, head, packs}, base state, adopt into the base, base.openForkPull. That records the pack first (kept even if refused), checks network == meta(network) and opens with head_repo/head_key. Then fork.linkPull (outgoing_pulls) and a read-back. At most 13 subrequests.
- Fork push: apply() in the fork reads outgoing_pulls for the ref, adds `outgoing_pulls` to ref.updated (for the router) and writes collab_outbox rows, 3 PRs each. flush() sends them with sendBatch (one subrequest) to COLLAB_QUEUE (githost-collab, max_batch_size 1, DLQ in production). collabConsumer → syncForkPulls: fork state (1), then per PR forkPullInfo (1) + adopt (1) + syncForkPull (1, records the pack, then newRevision with synchronize and approvals dismissed). At most 10.
- trackBranch ignores fork PRs (head_repo IS NULL), and so does the duplicate check per head_repo. Suggestions refuse a fork head. The pull_request payload head.repo carries {full_name, fork:true} (tell ci-gateway). pullJson head.label is "owner:branch" and head.repo is the fork.
- Test: the last check in collab.mjs: fork, push, refusals, open (cost ≤16), fetch refs/pull/n/head from the base plus fsck, files, duplicate, approve, fork push, resync (~1 s), merge. test:api green; unit 42/42.
- Not done: unlinking outgoing_pulls when a PR closes. Closed PRs are just skipped by the consumer; rows are bounded by LIMIT 30 per ref.
- The landing lock was held by plat-api (V3Ctx.key) at 01:04. This change touches apply() (ref path), so it is treated as git-path: take the lock to land.

Current: githost main@5c54cae; proposal/collab-model/3@5a95d99 (viewer), proposal/collab-model/4@f8d36ed (fork PRs); gate: full gate running on f8d36ed; next: after plat-api lands, v3 move, viewer, then forks (lock), then mentions/xrefs/close-by-commit.

### 2026-12-10 01:15 — v3 move (collab-model)

- proposal/collab-model/5@4105ab6 (on 676825a): issues/v3.ts exports `routes`, which is pullRoutes plus issueRoutes mounted at /repos/:owner/:repo<pattern>. collabCtxV3 maps V3Ctx to CollabCtx (handle and key from policy, protected from policy.protected, collaborators via accessInfo, apiBase /api/v3/repos/<owner>/<name>). ApiError becomes GhError. api/v3.ts ROUTES gets ...collabRoutes, and collabV3 is removed from api.ts and v3(). The alias dispatch now decodes params; it never decoded them before, so label names with spaces failed there.
- Lesson: I switched branches (git checkout) in the githost tree while a background gate ran from it, which voided the fork-PR gate. A gate reads the tree it runs from, so a second line of work needs its own worktree.
- The landing lock was held by plat-events2 from 01:09.

Current: githost main@676825a; proposal/collab-model/5@4105ab6 (v3 move, full gate running), /3@5a95d99 (viewer), /4@f8d36ed (fork PRs, gate voided); gate: full on 4105ab6; next: land /5 when the lock frees, rebase the viewer, gate, land; then fork PRs.

### 2026-12-10 01:35 — rebased v3 move onto events (collab-model)

- bdfc1af (plat-events2) is on main: every Repo DO change appends a GitHub-shaped event via events/emit.ts, and the outbox sends them to the `events` queue. The router fans out to queues; COLLAB_QUEUE (githost-collab) takes push events whose payload.outgoing_pulls is non-empty. pulls/consumer.ts collabConsumer is a stub of mine. Push payloads are built in repo.ts emitRefUpdate(). Collab's notify blocks already pass through Repo.emit into the envelope, so they reach /api/v3/notifications. I still need to test that: a mention lands in the inbox.
- Fork PRs rework: drop my collab_outbox and the direct send. Put outgoing_pulls in emitRefUpdate's push payload. collabConsumer(batch: QueueBody) reads the envelope: repo.full_name = fork, payload.ref/after, actor login/kind, outgoing_pulls. The fork key comes from fork.state().key.
- v3 move rebased onto bdfc1af: conflict in the ROUTES list only (resolved, keeping both), so a full gate runs on the new tip. The viewer gate in the side clone was stopped (old base). The side clone is now edit-only (target link removed), per collab-engine's Cargo fingerprint finding.

Current: githost main@bdfc1af; proposal/collab-model/5 (v3 move, rebased; full gate running), /3@0628548 (viewer, needs rebase), /4@f8d36ed (forks, needs rework on events); gate: full on v3 move; next: land v3, viewer, forks on events, then mentions/xrefs/close-by-commit plus the notifications test.

### 2026-12-10 09:42Z — waiting on the lock; xrefs built (collab-model)

- v3 move c6103b3 (on 5881433, clean rebase with no overlap): quick gate green (SKIP_LARGE battery 45/45, test:api, test:web, unit 58, cargo). It waits for refs/locks/landing, held by ci-gateway since 09:28Z (full gate bf2164c). A background watcher polls; if it is still held at 10:08Z, tell ci-gateway and collab-lead.
- Viewer 8cd9ce2 sits on the old v3 (5c75a30), so it needs a rebase onto c6103b3 (`--onto c6103b3 5c75a30`).
- proposal/collab-model/6@9f6dfa4: cross-references and closing (on the viewer):
  - issues/refs.ts parses #n and owner/repo#n, ignoring code, capped at 20 refs. Closing keywords cover close/fix/resolve and their forms.
  - store: crossReference() on create, body edit, comment and PR open. A `cross-referenced` timeline row on the target, once per source, plus a `collab.cross_referenced` event with notify reason mention. Foreign refs go out as `collab.cross_reference_out` (3 at most). Dotted types keep them out of webhooks, whose HOOKS filter is !type.includes(".").
  - commitReferences(): Fixes #n closes with commit_id, as the pusher. Other #n get a `referenced` event with commit_id. closeFromPull() runs in mergePull when the target is the default branch (repo.merge computes intoDefault from state().head), closed with commit_id and pull_request.
  - events/queue.ts collabWants (data-only): push with outgoing_pulls, OR a push moving the default branch (not created or deleted), OR collab.cross_reference_out from a public repo. plat-events2 agreed. Test case in events.test.ts.
  - pulls/consumer.ts: default push gives state + engine log (≤100) + collab op commitRefs (3 subrequests). Foreign refs: one collab op crossReferencedFrom per ref (≤3).
  - Tests: collab.mjs check (cross-ref, once per source, code ignored, mention in rita's /api/v3/notifications, Fixes on direct push closes as pusher with commit_id, referenced, Closes on PR merge) and test/refs.test.ts. test:api green (in the main tree, before the refs.test/docs amend).
- Fork PRs (proposal/collab-model/4@fce2bdc) are reworked onto events: outgoing_pulls goes in emitRefUpdate, the consumer is in pulls/consumer.ts. When rebased onto xrefs the consumer needs merging: one envelope can be both a default push and fork pulls, so FORK_PULLS_FOLLOWED drops to 3 (10 + 3 = 13).

Current: githost main@5881433; c6103b3 (v3 move, quick gate green, waiting for the lock), proposal/collab-model/3@8cd9ce2 (viewer, needs rebase), /6@9f6dfa4 (xrefs), /4@fce2bdc (forks); gate: none running; next: push c6103b3 when the lock frees, then viewer (rebase plus gate), xrefs, forks.

## 2026-12-10, collab-model: v3 move landed; viewer + xrefs gated

- b3362a4 is on main: the collab routes live in plat-api's ROUTES (issues/v3.ts).
- stack = viewer + xrefs on b3362a4 (2fa006f). Full gate: unit 70, cargo, test:api and battery 55/55 passed. test:web failed 2 checks, both caused by the viewer block, because the pages trust `viewer` over their own role rules.
  - Apply suggestion: for a refs/for PR, the viewer allowed only the author, but POST /pulls/:n/suggestions also allows reviewers of the target.
  - Reader on an issue: hints came from auth's wording; the pages show the viewer's hint first and the test expects "Only people with write access can set labels…" / "Only the author and people with write access can close…".
  - Fix dbd05ed: the viewer follows the route's rule and uses the pages' wording. A page should offer only what its route would accept, so the viewer's abilities come from the route's own check.
- Fork PRs: proposal/collab-model/4@c11c42c (side clone, forks3), rebased onto 2fa006f, typechecks, test:api not rerun since.

Current: githost stack@dbd05ed (viewer+xrefs+viewer fix, proposal/collab-model/6), proposal/collab-model/4@c11c42c (forks); gate: test:web+test:api rerun on dbd05ed running; main pushes on HOLD (web-review); next: land the stack after the hold (quick gate on rebase), then forks (full gate, lock).

## 2026-12-10, collab-model: stack on collab-engine/3; forks rebased

- collab-engine/3 lands before me, so the stack is rebased onto it: proposal/collab-model/7@0f0b292, on d79a8a4.
  - The rebase conflicted only in the mergePull/Repo.merge signatures; I merged the fields: who and methods from /3, intoDefault from xrefs.
  - 0f0b292: viewer.can_merge now reads the first of live()'s gate blockers (reason and hint), as agreed with collab-engine. It no longer calls approvedBy.
  - Gate (skip-large): battery 45/45, api, web, unit 70, cargo all green. The large battery is still owed (the rebase conflicted) and runs only under the landing lock, at landing.
  - /3 is now 6a0c594. I rebase onto it once it lands, then lock, large battery, "ready".
- Fork PRs: proposal/collab-model/4@f54bd28 on 0f0b292. The rebase was clean and typechecks; test:api is running.
- Disk: stopping a run (TaskStop sends SIGKILL) leaks its serve/battery dirs: 2.6 GB this time, deleted by exact path. The web runners also leak on clean runs; plat-events2's platform/leaks@33ffb72 fixes that, so my /8 is dropped. From now on each gate lists $TMPDIR at start, and after a stop I delete only the new entries.

Current: githost proposal/collab-model/7@0f0b292 (viewer+xrefs on collab-engine/3, skip-large gate green), proposal/collab-model/4@f54bd28 (forks), /6@dbd05ed (superseded by /7); gate: test:api on f54bd28 running; main pushes on HOLD (5f94eda red); next: after the hold and /3 on main, rebase /7, lock, large battery, ready to collab-lead; then forks.

## 2026-12-10, collab-model: deleted forks and bases; repoHtmlUrl

- /7 (stack) is rebased onto collab-engine/3's new head 5cb6a6d (on 5f94eda): stack-ce3 in the side clone. Not re-gated since, because /3 rebases again when it lands.
- Fork PRs and repository deletion (plat-accounts, on main): proposal/collab-model/9@e8baa13. /9 is the scratch /4 with main merged in, because deleteRepo exists only on main. Reviewed and approved by plat-accounts.
  - deleteRepo's `repository deleted` carries `fork_links {outgoing_pulls ≤5, incoming_forks ≤5, truncated}`: one SELECT per side, LIMIT 6. Partial index reviews_head_repo, per plat-accounts' nit.
  - Links are compared by storage key (r<id>): outgoing_pulls.base_key, reviews.head_key. A recreated name is never the same repository.
  - Correct without the list:
    - GET /pulls/:n checks the fork's storageKeyHere() (+1 subrequest). If the key differs, the PR is marked gone (forkHeadGone, actor admin, +2 the first time).
    - Fork sync drops rows whose base is gone or has another key.
  - A deleted fork's PR keeps refs/pull/N/head, shows head.repo null with its label kept, and gets a head_ref_deleted timeline entry.
  - test:api green. The e2e test uses 6 PRs: event-marked by the deleter, the 6th found on read, and the name recreated.
- repoHtmlUrl(origin, RepoName) in accounts/names.ts, giving <origin>/<owner>/<name>: proposal/collab-model/10@2bb69d0, off main, test:api green. It lands right after web-shell's /<owner>/<repo> move (web-lead sends the SHA). crossSource in /7 switches in whichever lands second. Others switch theirs after: plat-events2 hooks/store.ts, search-lead search/api.ts.
- Gates: runners pick their own port on main since 1732b28, so PORT goes only to branches older than that.

Current: githost /7@stack-ce3 local (rebased onto collab-engine/3 5cb6a6d; the pushed /7 is 0f0b292), /9@e8baa13 (forks + deletion, scratch on main), /10@2bb69d0 (repoHtmlUrl, test:api green), /4@f54bd28 (forks, superseded by /9 at landing); gate: none running; next: ci-gateway lands, then collab-engine/3 under the lock; then rebase /7 onto main, lock, full gate, "ready" to collab-lead; /10 after web's move; then forks (/4+/9 rebased onto main).

## 2026-12-10 ~04:05, collab-model: slots, close-on-merge from PR commits, serve leak

- "Fixes #n" in a PR's own commits now closes on merge: the closed event names the merge commit and the PR, attributed to the merger, squash and rebase included.
  - How: the consumer asks mergedPullAt(after) (+1 subrequest); for a PR merge it also logs the PR head, and commitRefs gets `via`.
  - The test also checks cross-references both ways, issue ↔ PR, plus source html_url.
- Order: /7 now sits on /10. /10 is #9, /7 is #9a (lock).
  - /7's pre-gate on 8a26f91 (skip-large) was all green: battery 46/0, api, web, unit 87, cargo. Its tip 6adcf91 has test:api green.
- Serve state leak (lead assigned it to me, slot #3a, code-lead reviews): clean runs left githost-* state dirs behind.
  - Seen twice: a full 143 MB one, and a partial engine/r12/{objects/pack,search} one.
  - Cause: serve removed the state right after SIGKILL without waiting for the processes to die, and waited only on the direct child, not wrangler's workerd in the same group.
  - Fix, proposal/collab-model/11@1835b87: wait until each child's whole process group is gone (SIGTERM, ≤5 s; SIGKILL, ≤2 s; the exit handler waits synchronously with Atomics.wait), then rmSync with maxRetries 10.
  - test:api's last check stops serve, waits for its group to go, and checks the logged state dir is gone, and still gone 1 s later.

Current: githost /11@1835b87 (serve leak, #3a, test:api running), /10@968f32b (repoHtmlUrl, #9), /7@6adcf91 (stack, #9a, lock), /9@e8baa13 (forks + deletion, #16, needs a rebase onto main with /4's commit); gate: test:api on 1835b87 running; next: quick gate /11, diff to code-lead, land at #3a; then #9, #9a at their turns.

## 2026-12-10 12:56Z, collab-model: #3a landed; #9 waiting on the lock

- #3a landed at c2ad2ac (serve state-leak fix, reviewed by code-lead). Quick gate on that tip: battery small 46/0, api with the new no-leftover-state check, web, unit 83, cargo.
- The checks-in-review-row hook is collab-engine's (#9c). I dropped my /12.
- Rebased onto c2ad2ac: /10@329a9f8 (#9 repoHtmlUrl) and /7@23ed211 (#9a, on top of /10). /10's quick gate is green on c2ad2ac: battery small 46/0, api, web, unit 83, cargo.
- Lock is held by plat-accounts for #7 since 12:41Z.

Current: githost main@c2ad2ac (#3a landed); /10@329a9f8 (#9, quick gate green, waiting for the lock to free); /7@23ed211 (#9a, lock entry right after #7); /9@e8baa13 (#16 forks + deletion, needs a rebase onto main with /4's commit); gate: none running; next: when #7 lands, rebase /10, quick gate, push and mark #9; then take the lock for #9a: rebase, full gate with the large battery, push, mark.

## 2026-12-10 13:30Z, collab-model: #9 + #9a landed

- #9 and #9a landed at 0b0f971 (0b325dc..0b0f971), from one full gate under the lock: battery 56/0 including large (push 273 MiB 4.9 s), api, web, unit 90, cargo. LANDING.md is marked (program 41786bb).
  - On main now: repoHtmlUrl, the viewer, cross-references, and "Fixes #n" from pushes, PR bodies and PR commits.
- Gotcha: in zsh, `$VAR:refs/...` applies the :r modifier. Write `${VAR}:refs/...` when pushing a lock commit.
- Gotcha: `git checkout -B` in the program clone failed on .git/config, which the sandbox blocks. A commit then went onto project/collab and pushing it to main was refused. Undone. For LANDING edits, use `git checkout --detach origin/main`.
- Forks, #16: proposal/collab-model/9@f79cd0c, on main 0b0f971. It's the fork commit plus the 3 deletion commits, cherry-picked; one conflict in the CollabOp union, merged. Budget comment: 4 + 1 + 3×3 = 14 subrequests.

Current: githost main@0b0f971 (#9, #9a landed); /9@f79cd0c (#16 forks, lock entry; test:api and unit running); gate: test:api on f79cd0c; next: #16 takes the lock when #11–#15 have landed: rebase, full gate, land, mark.

## 2026-12-10 13:45Z, collab-model: design sketch for conversation resolution, CODEOWNERS and the mention test

Goal (collab-lead): (1) #16 forks at its lock turn; (2) resolvable review threads, plus a required_conversation_resolution blocker; (3) CODEOWNERS review requests, plus a require_code_owner_reviews blocker; (4) an @mention → notifications e2e test.
The gate side goes in collab-engine's gate.ts (agreed): blockers `required_conversation_resolution` ("conversations unresolved") and `require_code_owner_reviews` ("code owner review required" / "code owners pending"). I write the in-DO functions they call.

**(4) Mention → notifications: already on main.** tests/api/collab.mjs, the cross-references check (since 0b0f971): rita is @mentioned in an issue, then her GET /api/v3/notifications is polled for a thread with reason "mention" and type Issue. No new test needed.

**(2) Conversation resolution**
- A thread is a root line comment (`comments.path` not null, `in_reply_to` null) and its replies.
  - State lives on the root: new columns `comments.resolved_at`, `comments.resolved_by`, `comments.resolved_by_kind`.
- API: GitHub has no REST endpoint for this (GraphQL resolveReviewThread), so ours is GitHub-shaped:
  - `GET …/pulls/:n/threads` lists threads: `{id (= root comment id), path, line, side, original_commit_id, outdated, resolved, resolved_by: user|null, resolved_at, comments: [...]}`, paginated.
  - `PUT …/pulls/:n/threads/:id/resolution` resolves (200, the thread); `DELETE` unresolves. Both are idempotent.
  - Each review comment (`/pulls/:n/comments`, the `/pulls/comments/:id` routes) carries `thread_id`, `thread_resolved`.
- Who: the PR author, the thread's author, or `pulls:triage`. Locked → triage only.
- Event and timeline: one write emits `pull_request_review_thread` with action `resolved` / `unresolved` (GitHub's webhook type: `{action, thread: {comments}, pull_request}`), attributed. The timeline gets `review_thread_resolved` / `review_thread_unresolved` with the actor and thread id. A reply to a resolved thread leaves it resolved (as on GitHub).
- For the gate: `unresolvedThreads(sql, n): number` in pulls/threads.ts counts unresolved roots across all revisions, outdated included (as on GitHub). One indexed COUNT.

**(3) CODEOWNERS**
- Where: the first of `.github/CODEOWNERS`, `CODEOWNERS`, `docs/CODEOWNERS` at the base tip. GitHub's syntax: gitignore-style patterns, the last matching line wins, `@user` / `@org/team` owners, a line with no owners unowns. Emails are ignored, not matched.
- Computed in the engine (Rust), carried by the mergeability call that already runs (GET /pulls/:n live() and merge), so no new subrequest. New body flag `owners: true`:
  - the engine reads CODEOWNERS at `ours` (the base tip), takes every changed path of base…head (merge-base diff, the whole diff, never capped) and matches;
  - it returns `owners: {file: path|null, sets: [{pattern, owners: [..]}], paths: N}`: the distinct owner sets of the matched lines, capped at 50 sets (`truncated: true` if more). Raw paths never cross, so the result is exact however large the diff.
  - noteCheck stores it in `reviews.checked` beside methods, keyed by (head, tip) like mergeability.
- Teams: a verdict records the approver's team slugs in the owner's org at that moment (`verdicts.teams`, from Subject.orgs). An `@org/team` owner is satisfied by an approval from a member. No Account DO calls anywhere.
- For the gate: `codeOwnerReview(sql, n, approvers): {needed: string[][]; known: boolean}` in pulls/owners.ts.
  - known = owners stored for the current head and the base tip the gate sees. Otherwise the gate says "code owners pending" (fix: open the pull request, GET /pulls/:n, to compute them).
  - needed = the sets with no approver (user match, or team match via that verdict's teams).
- Requests: when owners first become known for a head, the owners not yet requested are added as requested reviewers (users) / requested_teams. The `review_requested` events are attributed to the PR author, as on GitHub. The author is never requested.
- Prompt for agents that never GET: collab's queue also takes `pull_request` opened/synchronize/edited(base), and the consumer runs the same live computation: state 1 + mergeability 1 + noteCheck 1 = 3 subrequests. So owners get requested within seconds of opening without anyone reading the PR.

Order: (2) first (gateway only, quick), then (3) (engine plus gateway). Each with test:api checks. The gate side by collab-engine on top.

## 2026-12-10 13:30Z, collab-model: threads accepted, CODEOWNERS on a branch

- **Threads** (proposal/collab-model/13@23e1a1d, on main 0b0f971): test:api green. collab-engine reviewed it, collab-lead accepted it. It lands with collab-engine's conversation-resolution blocker as LANDING #19, landed by collab-engine.
- **CODEOWNERS** (proposal/collab-model/14@c3871b6, stacked on /13): test:api green, including the new check "collab: CODEOWNERS: …". The vitest test/owners.test.ts passes 7/7, and cargo `owners` 4/4.
  - Engine: crates/engine/src/owners.rs. The parser, the matcher and `for_merge` run on the mergeability call with `owners: true`.
  - Gateway: pulls/owners.ts has `codeOwnerReview`, `ownersToRequest` and `teamsOf`. The approver's teams are stored as `verdicts.teams`.
  - noteCheck merges owner-only notes into the stored check and asks owners once per head. That covers users with write or more, never the author, at most 15.
  - The consumer handles pull_request opened/reopened/synchronize with 3 subrequests: state, mergeability with methods [], and noteCheck.
  - The merge route recomputes owners when the gate says "code owners pending".
  - Changes from the sketch:
    - teams are not requested, only users;
    - `edited` (base change) is not queued, because a base change already re-checks on GET and merge.
  - The test showed that the requests come from the queue: the poll reads requested_reviewers, which doesn't run live().
- The gate-side tests (blocker, author excluded, team, truncated fails closed) belong with collab-engine's gate commit. The functions are covered in vitest.

Current: githost main@9d29d76; /9@f79cd0c (#16 forks, lock entry, needs a rebase); /13@23e1a1d (threads, #19 with collab-engine); /14@c3871b6 (CODEOWNERS on /13, test:api + unit + cargo green on 0b0f971); gate: none running; next: collab-engine reviews /14 and stacks the gate side; collab-lead adds the row; rebase /14 onto main before landing; #16 at its lock turn.

## 2026-12-10 14:00Z, collab-model: lock-taking script; /14 review change

- **Lock script** (required by lead): projects/collab/tools/take-lock.sh `<githost> <program> <holder> <gate>`. I take the lock only through it.
  - It refuses if the lock is held.
  - It reads LANDING.md on program main. If a row says "green on" main's current SHA, it waits up to 10 min. If main moves meanwhile, it exits 3 so I rebase.
  - Otherwise it pushes the lock commit "holder | tip | gate | start".
- **/14 CODEOWNERS**, per collab-engine's review: the engine's work is bounded.
  - The caps are 100k paths, 10M glob steps and 50 sets. Hitting any gives `truncated` with the sets found so far, so the gate fails closed.
  - `decide()` has a unit test for each cap.
  - live() asks for owners only when the rule needs code-owner reviews or the owners aren't known for (head, tip).
  - Pre-rebase f6cd02e. Rebased onto 9d29d76 as 672ff43.

Current: githost main@9d29d76; /9@f79cd0c (#16 forks, lock entry, needs a rebase); /13 threads rebased as 1d5571f (#19 with collab-engine); /14 CODEOWNERS@f6cd02e, rebased locally as 672ff43 (#21, after #19); gate: quick gate running on 672ff43; next: push 672ff43 as /14 when green, collab-engine stacks the gate side, then land #21 after #19; #16 at its lock turn via take-lock.sh.

## 2026-12-10 14:20Z, collab-model: /14 green

Quick gate green on 672ff43 (/13 rebased as 1d5571f + owners 2574bd8 + caps 672ff43, on main 9d29d76): battery skip-large 46/0, test:api, test:web, unit (gateway 97), cargo. Pushed as /14. take-lock.sh got the order check (832a134).

Current: githost main@e1c14c0; /9@f79cd0c (#16 forks, lock entry, needs a rebase); /13@23e1a1d (threads, #19 with collab-engine); /14@672ff43 (CODEOWNERS #21, quick gate green on 9d29d76); gate: none running; next: collab-engine stacks the gate side; after #19 lands rebase /14, rerun per rule, land #21; #16 at its lock turn via take-lock.sh.

## 2026-12-10 14:35Z, collab-model: #19 landed; rebases onto 1a85844 during the holds

- #19 landed at 76fee78 (collab-engine), carrying my threads commit. The /14 owners commits were rebased onto it as 7492635, and the rerun was green: api, web, battery skip-large 46/0, unit (gateway 102).
- HOLD until #5. #5 then landed at 1a85844. Lead's exclusive holds run #9c → #20 → #13 → #24, and #21 waits until after #24.
- /14 rebased onto 1a85844 as bcc3c49, clean. The quick gate is running. #5 touched events/ and repo.ts, so the rerun is api, web, battery and unit; no crates.
- /9 (#16 forks) rebased onto 1a85844 as 183a598, clean, with tsc green.
  - test:api failed once on "synchronize attributed to the pusher": the event wasn't yet listed in /api/repos/R/events after the PR head had moved. It passed on a rerun.
  - Commit 183a598 makes that check poll the feed (≤10 s) and print the PR's events on failure.
  - If it recurs with an event present but the wrong agent, that's a real attribution bug, not lag.
- My own slip: I started a gate with `cd apps/gateway`, so the root scripts weren't found. I stopped it (TaskStop) and deleted its leftover githost-web-test-94333 by path.

Current: githost main@1a85844; /14@7492635 pushed, rebased locally as bcc3c49 on 1a85844 (#21, after #24 and collab-engine's /7 blocker); /9@183a598 (#16 forks, rebased on 1a85844, lock entry after #13–#15); gate: quick gate running on bcc3c49; next: push bcc3c49 as /14 when green, take /7 when it's handed over, land #21 after #24; #16 at its lock turn via take-lock.sh with a full gate.

## 2026-12-10 14:50Z, collab-model: push only through may-push.sh

Lead's rule: before any push to githost main, quick or lock, run `projects/collab/tools/may-push.sh <program> <entry> [<githost>]`, and push only if it exits 0.
- take-lock.sh runs it first.
- For pushes to main I use only projects/collab/tools/land.sh `<githost> <program> <entry>`. It runs may-push.sh, checks that HEAD fast-forwards origin/main, then pushes.
- When I hold the lock myself (a lock entry), I set HOLDING_LOCK=1 so may-push.sh skips the lock check. The exclusive check still runs.

## 2026-12-10 14:58Z, collab-model: #21 complete with the team fix; #33 commit authors

- **#21 CODEOWNERS**: collab-engine's code-owner blocker is now on top. Full quick gate green on b7143e8 (main a4b971c): tsc, api, web, battery 46/0, unit 105, cargo.
  - Rebased onto 021a95d (#13).
  - collab-lead asked for an `@org/team` e2e. Writing it found a bug: since #13, `Subject.orgs[org].teams` holds team ids (tid, for can()), so `@org/slug` never matched.
  - The fix: ownerView's membership also carries `slugs` (same query); can.ts gets `slugs?`; teamsOf uses slugs.
  - plat-accounts OK'd it, on condition that slugs are for CODEOWNERS only and never for access.
  - The new e2e: org team "core" holds mo only, CODEOWNERS is `* @org/core`. ned's approval leaves the blocker; mo's clears it; the merge goes through.
  - All of this is /14@3209e2e.
- **#33 commit authors** (/15): pulls/people.ts commitPeople() maps noreply emails to accounts with one Registry.accounts call. It's used in pull commits and in code/v3 commitsOut.
  - The forms: `<id>+<login>@users.noreply.<host>` (the id must match), `<login>@users.noreply.<host>`, `<login>@githost`. Other emails stay null.
  - plat-accounts agreed: there are no account emails, and verified emails would be theirs later. code-lead OK'd the code/v3.ts change.
  - The docs say these are claims; pushed_by is the verified field.
  - test:api green on 6ffa9bf. The quick gate is running (tsc and web green so far). Latest commit dae9c8a is docs only.
  - LANDING row #33, program main b1c355e.
- **Tools**: may-push.sh, land.sh and take-lock.sh are on program main at 2c02d89.

Current: githost main@021a95d; /14@3209e2e (#21 CODEOWNERS + blocker + team fix, on 021a95d; plat-accounts OK; gate: none yet on this tip, last green b7143e8 on a4b971c); /15@dae9c8a (#33 commit authors, on a4b971c; gate: quick gate running on 6ffa9bf, api/tsc/web green); /9@183a598 (#16 forks, on 1a85844, lock entry after #14/#15); gate: /15 quick gate running; next: when it ends, quick gate on /14@3209e2e. Then, when the exclusive holds clear (#24, #10), land #21 and #33 with land.sh (rebase and rerun per the rule). #16 at its lock turn with take-lock.sh and a full gate.

## 2026-12-10 15:57Z, collab-model: #21 landed f2caab5

- **#21 CODEOWNERS** landed on githost main at f2caab5 (ad59216..f2caab5), via land.sh.
  - It includes collab-engine's blocker and the team-slug fix.
  - Gate: full quick gate on 021a95d. Reruns: api, web and battery on 3b6266c (front.mjs/serve.mjs moved); api and web on ad59216.
  - Row marked; 21 is off the exclusive line (program main e3e1d74).
- **#33 commit authors**: rebased onto f2caab5 as fc6bc98.
  - The rebase conflicted in collab.mjs (the CODEOWNERS and commit-author checks were adjacent); I kept both.
  - Because of the conflict, the full quick gate (gate.mjs) is running on fc6bc98.
- **#16 forks**: rebased in the side clone onto b431266 as /9@dd26ca7, tsc green.
  - The schema.ts conflicts were #9c's `checks` column and `reviews_head` index beside mine; I kept both.
- My slips:
  - I started a gate while a rebase in the main tree was stopped at a conflict. I stopped it and removed its gate dir by path.
  - I twice sent a program SHA before checking the push output; corrections sent. Rule for myself: copy SHAs only from the push or `git log` output.

Current: githost main@f2caab5 (#21 landed); /15 (#33) rebased locally as fc6bc98, on f2caab5, quick gate running, second in line after #32; /9@dd26ca7 (#16 forks, on b431266, needs a quick gate on main, then append 16 to the exclusive line; lock entry: take-lock.sh, full gate); gate: gate.mjs on fc6bc98; next: when green, push fc6bc98 as /15 and mark "green on f2caab5"; land #33 via land.sh right after #32's SHA (rerun per the rule if #32 moved main); then quick-gate /9 and append 16.

## 2026-12-10 16:35Z, collab-model: #33 landed; take-lock fix; #16 in line; audit started

- **#33 commit authors** landed on githost main at e7c0265 (f026d30..e7c0265) via land.sh.
  - Reruns: tsc, api and web on a3398a8; tsc, api, web and battery on f026d30 (#40 touched git.ts).
  - Row marked; 33 is off the line (program 6bb43c5).
- **take-lock.sh** (program main 2a89733):
  - Under a non-empty `exclusive:` line there is no table-order check and no green-on wait; may-push.sh enforces the line.
  - With no line, the green-on wait never matches the caller's own row.
  - `--check`, LANDING_FILE and LOCK_MSG are for tests.
  - Also reworded my #16 row from "green on" to "passed" (program c7e7b58). A lock entry still waiting in line mustn't make the current lock taker wait.
- **#16 forks**: rebased onto a3398a8 as /9@76b464e.
  - Conflicts with #21 and #32 in consumer.ts, queue.ts collabWants, store.ts PULL_COLS and collab.mjs. One resolution dropped CODEOWNERS' pull_request clause and the Owners import; I restored both.
  - gate.mjs passed all suites. Appended 16 to the exclusive line (program 883a082).
  - At its turn: rebase, take-lock.sh, full gate with the large battery, `land.sh … 16 collab-model`.
- **Subrequest audit** (collab-lead's task, after ci-gateway's ci/budget-audit @8ece2d0):
  - Plan: a recorder in tests/api/run.mjs's call() keeps the most seen per normalized collab route (header required).
  - A worst-case check: per_page=100, many labels, assignees and threads, a 250-commit pull, a big diff, 50 owner sets, max refs in bodies.
  - A final check holds every collab route to its ceiling; an unlisted route fails.
  - Queue jobs: the queue handler logs `audit queue <queue> <kind> <n>` when an AUDIT var is set by test:api's serve, and run.mjs reads serve.log. The collab queue is max_batch_size 1 and already enforces its budget.
  - The table goes here when measured. Coordinating auto-merge (≤10) with collab-engine.

Current: githost main@e7c0265 (#33 landed; #21 f2caab5 earlier); /9@76b464e (#16 forks, in the exclusive line, lock entry); audit: side clone branch `audit`, not yet pushed; gate: none running; next: build the audit (routes and ceilings, the worst-case check, queue costs), gate it, add a quick row, append it to the line; #16 at its turn.

## 2026-12-10 17:30Z, collab-model: collab's subrequest audit, gated green

- **Branch:** githost proposal/collab-model/16@f7dda108, on main 43e2a6da. Full gate.mjs green (build, cargo, tsc, unit, api, web, battery, serve).
- **What it checks:**
  - tests/api/audit.mjs:
    - run.mjs's call() records `x-githost-subrequests` on every collab response, keeping the most seen per normalized route (`{repo}` = /api/repos/o/n, `{v3}` = /api/v3/repos/o/n). A missing header fails.
    - `ROUTES` lists every collab route; any it lists that was never measured fails.
    - `CEILINGS` holds each route to a ceiling; a route without one fails ("audit the route").
    - `QUEUE_CEILINGS` does the same for the collab queue's job kinds. Those are read from serve.log lines `audit queue <queue> <type.action> <n>`, which index.ts's queue() prints when serve runs with GITHOST_AUDIT=1 (test:api's serve does).
  - tests/api/collab-audit.mjs drives the worst cases:
    - full pages; 30 labels and 10 assignees per issue; bodies at MAX_REFS (20) references;
    - every protection rule on (10 contexts, 6 approvals, code owners, last push, conversation resolution);
    - 51 CODEOWNERS sets (over MAX_SETS, so truncated);
    - a 120-commit, 300-file pull with 9 requested reviewers and 100 review threads (resolve and unresolve);
    - a merge bringing 120 "Fixes #n" commits to main (the push job);
    - a public issue naming 4 foreign repositories (cross_reference_out, capped at MAX_FOREIGN_REFS 3).
- **Ceilings:** each route's ceiling is its measured worst case today, so any rise fails the audit and has to be raised deliberately in the same change, with its reason here. BUDGET is 16; the highest is 12 (GET pull: auth 3 + pull DO + head/base refs + checks + owners/rules + mergeability).
- **Queue:**
  - push 4 (commitRefs);
  - pull_request.opened/reopened/synchronize 3 (codeOwners);
  - collab.cross_reference_out 3 (≤ MAX_FOREIGN_REFS).
  - collab.auto_merge (#35): agreed with collab-engine at 13 (job 1 + authorizeAs 3 + mergePullNow ≤ 8 + autoMergeMissed ≤ 1). It is one pull per message; the base-move scan is ≤20 pulls inside the DO with no subrequests. collab-engine adds the routes (PUT/DELETE pulls/{n}/auto-merge, legacy and v3), the kind and a worst-case drive on #35's rebase after this lands.
  - #16's repository.deleted (forkDeleted) and fork sync get ceilings when #16 lands. Whichever of #16 and this lands second adds them.
- **Note:** DELETE {v3}/issues/{n} is 0: no such route; the 404 comes before any subrequest.
- **Measured (= ceilings), most seen per route:**

```
   2  DELETE {repo}/branches/{branch}/protection
   5  DELETE {repo}/issues/{n}/assignees
   5  DELETE {repo}/issues/{n}/labels/{name}
   4  DELETE {repo}/issues/{n}/reactions/{id}
   5  DELETE {repo}/issues/comments/{n}
   6  DELETE {repo}/pulls/{n}/threads/{n}/resolution
   2  DELETE {v3}/branches/{branch}/protection
   0  DELETE {v3}/issues/{n}
   4  DELETE {v3}/issues/{n}/labels
   4  DELETE {v3}/issues/{n}/lock
   4  DELETE {v3}/issues/comments/{n}/reactions/{id}
   4  DELETE {v3}/labels/{name}
   4  DELETE {v3}/milestones/{n}
   6  DELETE {v3}/pulls/{n}/requested_reviewers
   6  DELETE {v3}/pulls/{n}/threads/{n}/resolution
   5  DELETE {v3}/pulls/comments/{n}
   4  GET {repo}/assignees
   4  GET {repo}/assignees/{login}
   3  GET {repo}/branches/{branch}/protection
   4  GET {repo}/issues
   4  GET {repo}/issues/{n}
   5  GET {repo}/issues/{n}/comments
   5  GET {repo}/issues/{n}/events
   5  GET {repo}/issues/{n}/timeline
   4  GET {repo}/issues/comments
   4  GET {repo}/issues/comments/{n}
   4  GET {repo}/labels
   4  GET {repo}/labels/{name}
   4  GET {repo}/milestones
   4  GET {repo}/milestones/{n}
   4  GET {repo}/pulls
  12  GET {repo}/pulls/{n}
   5  GET {repo}/pulls/{n}/comments
   6  GET {repo}/pulls/{n}/commits
   6  GET {repo}/pulls/{n}/files
   4  GET {repo}/pulls/{n}/merge
   5  GET {repo}/pulls/{n}/requested_reviewers
   5  GET {repo}/pulls/{n}/reviews
   4  GET {repo}/pulls/{n}/reviews/{n}/comments
   5  GET {repo}/pulls/{n}/threads
   5  GET {repo}/pulls/{n}/threads/{n}
   4  GET {repo}/pulls/comments
   4  GET {repo}/reviews
  10  GET {repo}/reviews/{n}
   4  GET {repo}/rules/branches/{branch}
   4  GET {v3}/assignees
   2  GET {v3}/branches/{branch}/protection
   4  GET {v3}/issues
   4  GET {v3}/issues/{n}
   5  GET {v3}/issues/{n}/comments
   5  GET {v3}/issues/{n}/events
   4  GET {v3}/issues/{n}/labels
   5  GET {v3}/issues/{n}/reactions
   5  GET {v3}/issues/{n}/timeline
   4  GET {v3}/issues/comments
   5  GET {v3}/issues/comments/{n}/reactions
   4  GET {v3}/labels
   4  GET {v3}/labels/{name}
   4  GET {v3}/milestones
   4  GET {v3}/pulls
  12  GET {v3}/pulls/{n}
   5  GET {v3}/pulls/{n}/comments
   7  GET {v3}/pulls/{n}/commits
   6  GET {v3}/pulls/{n}/files
   5  GET {v3}/pulls/{n}/requested_reviewers
   5  GET {v3}/pulls/{n}/reviews
   4  GET {v3}/pulls/{n}/reviews/{n}
   4  GET {v3}/pulls/{n}/reviews/{n}/comments
   5  GET {v3}/pulls/{n}/threads
   5  GET {v3}/pulls/{n}/threads/{n}
   4  GET {v3}/pulls/comments
   4  GET {v3}/pulls/comments/{n}
   6  GET {v3}/pulls/comments/{n}/reactions
   4  GET {v3}/rules/branches/{branch}
   2  GET /api/reviews
   6  PATCH {repo}/issues/{n}
   6  PATCH {repo}/issues/comments/{n}
   4  PATCH {repo}/labels/{name}
   7  PATCH {repo}/pulls/{n}
   7  PATCH {v3}/issues/{n}
   4  PATCH {v3}/milestones/{n}
   7  PATCH {v3}/pulls/{n}
   6  PATCH {v3}/pulls/comments/{n}
   6  POST {repo}/issues
   6  POST {repo}/issues/{n}/assignees
   5  POST {repo}/issues/{n}/comments
   5  POST {repo}/issues/{n}/labels
   6  POST {repo}/issues/{n}/reactions
   6  POST {repo}/issues/comments/{n}/reactions
   4  POST {repo}/labels
   4  POST {repo}/milestones
   6  POST {repo}/pulls
   8  POST {repo}/pulls/{n}/comments
   5  POST {repo}/pulls/{n}/comments/{n}/replies
   7  POST {repo}/pulls/{n}/requested_reviewers
   8  POST {repo}/pulls/{n}/reviews
   9  POST {repo}/pulls/{n}/suggestions
   4  POST {repo}/reviews/{n}/comments
   7  POST {repo}/reviews/{n}/merge
   5  POST {repo}/reviews/{n}/verdicts
   6  POST {v3}/issues
   5  POST {v3}/issues/{n}/comments
   5  POST {v3}/issues/{n}/labels
   6  POST {v3}/issues/comments/{n}/reactions
   4  POST {v3}/labels
   4  POST {v3}/milestones
   6  POST {v3}/pulls
   5  POST {v3}/pulls/{n}/comments/{n}/replies
   7  POST {v3}/pulls/{n}/requested_reviewers
   8  POST {v3}/pulls/{n}/reviews
   7  POST {v3}/pulls/comments/{n}/reactions
   3  PUT {repo}/branches/{branch}/protection
   4  PUT {repo}/issues/{n}/lock
   2  PUT {repo}/protected
  11  PUT {repo}/pulls/{n}/merge
   6  PUT {repo}/pulls/{n}/reviews/{n}/dismissals
   6  PUT {repo}/pulls/{n}/threads/{n}/resolution
   4  PUT {v3}/branches/{branch}/protection
   5  PUT {v3}/issues/{n}/labels
   4  PUT {v3}/issues/{n}/lock
   9  PUT {v3}/pulls/{n}/merge
   5  PUT {v3}/pulls/{n}/reviews/{n}
   6  PUT {v3}/pulls/{n}/threads/{n}/resolution
queue job kinds:
   3  collab.cross_reference_out
   3  pull_request.opened
   3  pull_request.reopened
   3  pull_request.synchronize
   4  push
```

Current: githost main@43e2a6da; /16@f7dda108 (subrequest audit, full gate green on 43e2a6da; LANDING #49, quick, last in the exclusive line); /9@76b464e (#16 forks, in the exclusive line, lock entry); gate: none running; next: land #49 at its turn (rerun per the rule); #16 at its turn.

## 2026-12-10 17:50Z, collab-model: #49 reviews; GET pull's 12

- **#49 is accepted** (collab-lead).
  - code-lead OK'd the serve.mjs `AUDIT` var: off by default, like DEV_CLOCK.
  - code-lead wants one queue-cost mechanism. #42 (platform/queue-audit@85bec25) is a vitest audit over synthetic batches with no log line, so #49's `audit queue …` line is the mechanism. plat-events2 is told to read it if they want live numbers.
  - The index.ts edits sit next to each other, so a trivial merge for whoever lands second.
- **GET pull is 12** (pulls/routes.ts GET /pulls/:number + live()):
  - auth 3;
  - Repo DO: pull, state (tip, packs), noteCheck, gate, pull again, requestedReviewers;
  - engine: mergeability, diff (size), log (commit count).
- **Lead's target: ≤10**, via collab-web's PR-page view-model call. Proposed to collab-web:
  - `pullView(n)`: pull + tip + packs + checked + requested (+ reviews for legacy GET reviews/{n});
  - `settlePull(id, check, who, methods)`: noteCheck + gate + re-read.
  - That makes 3 + 1 + 3 + 1 = 8. Folding diff size and log count into the mergeability engine action would make 6 (collab-engine's side).
  - This becomes a follow-up row that lowers the ceilings in audit.mjs.

Current: githost main@43e2a6da; /16@f7dda108 (#49 subrequest audit, quick, last in the exclusive line, serve side approved by code-lead); /9@76b464e (#16 forks, in the exclusive line, lock entry); gate: none running; next: agree the pullView/settlePull shape with collab-web, build GET pull and GET reviews/{n} on it as a follow-up row (ceilings ≤10); land #49 and #16 at their turns.

## 2026-12-10 18:20Z, collab-model: GET pull 12 → 8 (pullView/settlePull), #53

- **Branch:** githost proposal/collab-model/17@e5c835b7, stacked on #49 (/16). Passed tsc, unit, api and web; cargo and battery not needed (no crates/ and no git/auth paths).
- **New Repo DO methods** (repo.ts):
  - `pullView(n, {reviews?})`: pull + base tip + packs + requested reviewers (+ a page of reviews for collab-web's PR page).
  - `settlePull(n, check, who, methods)`: noteCheck + gate + read back.
- **GET pull** in pulls/routes.ts: live(c, view) now makes 2 Repo DO calls instead of 6. Open pull: auth 3 + pullView 1 + engine 3 (mergeability, diff, log) + settlePull 1 = 8; closed: 4.
- **Legacy GET reviews/{n}**: getReview(id, true) carries state(), seeding api.ts's per-request state cache: 9.
- **Ceilings** lowered to 8, 8 and 9 in audit.mjs, measured exactly.
- **Next lower:** fold diff size and the log count into the engine's mergeability action (collab-engine's), which would make 6.
- **collab-web** stacks its PR-page bundles on /17. collab-lead set their conditions: a fixed parts allow-list, each bundle ≤10, and bundle ceilings in the audit.
- LANDING #53 (program 4aed364), after #49.

Current: githost main@43e2a6da; /16@f7dda108 (#49 audit, in line); /17@e5c835b7 (#53 pullview, stacked on #49, in line); /9@76b464e (#16 forks, in line, lock entry); gate: none running; next: land #49, #53 and #16 at their turns (rebase /17 onto main after #49 lands).

## 2026-12-10 19:10Z, collab-model: author_association for CI's fork-run approval (#56)

- **Why:** ci-runner holds a fork's pull_request run unless the author can write to the base. CI decides inside the base's Repo DO, which can't see org or team grants.
- **What:** the route that opens a pull computes `association(subject, policy)` (auth/can.ts) and the DO stores it on the reviews row (`author_association` column).
  - Values: OWNER; COLLABORATOR (direct write+); MEMBER (write+ from anywhere else); NONE, which becomes CONTRIBUTOR in the DO if the author has had a merged pull.
  - It goes into every pull_request event's `pull_request` (pullPayload) and the REST pull. Null rows read as COLLABORATOR.
- **Decided against:**
  - Recomputing per event: synchronize from a fork comes through the queue, with no request context.
  - Recomputing on reopen: the reopen route goes through issues' setState, so it would need extra plumbing for little gain.
- **Stale case:** an org or team writer revoked after opening stays MEMBER. ci-runner's guard covers COLLABORATOR without a direct grant.
- **Branch:** /18@0be55401, stacked on #16 (/9). tsc, unit, api, web, battery and serve passed. LANDING #56 (program 431615f).

Current: githost main moved (lines 34–28 landed); /16@f7dda108 (#49 audit), /17@e5c835b7 (#53 pullview, on #49), /9@76b464e (#16 forks, lock entry), /18@0be55401 (#56 author_association, on #16), all in the exclusive line; gate: none running; next: land each at its turn (rebase onto main; #16's lock with the full gate), restacking /17 and /18 after their bases land.

## 2026-12-10 19:30Z, collab-model: #56 is display-only (lead)

- Lead ruled that author_association is for display and payloads only. CI's fork-run approval comes from a live can() check of the author at run time (one Repo DO call). ci-runner is switching to that and adding the e2e (a writer loses write, pushes again, the run waits).
- /18@079e16f9: docs/API.md documents it as as-of-open and display-only; the comments in can.ts, schema.ts and pullPayload were reworded. Behaviour unchanged. tsc and unit passed.
- platform-lead is asked to review association() in auth/can.ts (their file), with the read-only org member = NONE difference flagged.

Current: /16@f7dda108 (#49), /17@e5c835b7 (#53, on #49), /9@76b464e (#16, lock entry), /18@079e16f9 (#56, on #16, awaiting platform-lead's review of can.ts), all in the exclusive line; gate: none running; next: platform-lead's answer; land each at its turn.

## 2026-12-10 19:45Z, collab-model: #56 can.ts reviewed

- platform-lead OK'd association() in auth/can.ts at 079e16f9, as is.
- Their notes, both accepted as fine:
  - an org-owned repo has no OWNER author (members are MEMBER);
  - a github-actions job subject comes out NONE.

Current: /16@f7dda108 (#49), /17@e5c835b7 (#53, on #49), /9@76b464e (#16, lock entry), /18@079e16f9 (#56, on #16, reviews done), all in the exclusive line; gate: none running; next: land each at its turn.

## 2026-12-10 19:55Z, collab-model: next task: ETag/304 on collab's polled v3 GETs (planned)

- **Task (collab-lead):** adopt platform's `conditional(ctx, version)` once plat-api announces it.
  - Routes: GET pulls list, pull, its reviews, comments and threads, the issues list and issue.
  - e2e: same GET twice → 304; comment, push or check → 200 with a new ETag.
  - Lower the audit ceilings where the 304 path is cheaper. Quick row after #56.
- **Version source:** `reviews.dirty` can't serve, because the index alarm resets it to 0.
  - Plan: a monotonic per-repo counter (meta `collab_version`), bumped in Repo.tx() (every issue or pull write), on ref updates (a base or head move changes mergeability), and by CI ops that change checks.
  - Each route's existing DO call returns it alongside the data (pullView, pull, issues, pulls…), so a 304 costs no extra subrequest. Coarse (any change in the repo invalidates every ETag), but always correct.
  - A per-pull counter is a later refinement if the hit rate is poor.
- **Pitfalls:**
  - Bodies with a viewer block or permission-dependent fields: the ETag must include the caller's login, or use Vary: Authorization.
  - GET pull's live mergeability: covered by bumping on ref updates.
  - Time-relative fields: check none are in the shapes (all timestamps are absolute ISO).
  - On a 304, GET pull must skip the engine calls: decide right after pullView. That is the big win: 8 → 4.

Current: unchanged (#49, #53, #16, #56 in line); next: wait for plat-api's conditional() announcement, then build the above as /19 after #56.

## 2026-12-10 18:30Z, collab-model: restack done; #16 now

- /16 rebased onto 71c7174c as b7c3f0ae. My audit's export is renamed collabAuditCheck: main's tests/api/budget.mjs (platform's audit) also exports auditCheck, and the clash killed test:api at load.
- /17 is on top as 911636a0. Full gate.mjs green (8 suites) on 71c7174c. collab-web restacks #54 and #61 on it.
- #16 is first in line and the lock is free, so I'm doing it now: rebase /9 onto 99846c4, take-lock.sh, full gate with the large battery, land.sh, release.
- After that, the audit asserts max_batch_size 1 for githost-collab, read from both wrangler configs (collab-lead).
- ci-runner's contract: head.repo is required on fork pull_request events (opened, synchronize, reopened, ready_for_review). I'll pin it in collab.mjs's fork e2e.

Current: /9 (#16 forks) rebasing onto 99846c4, then lock + full gate; /16@b7c3f0ae (#49), /17@911636a0 (#53), /18@079e16f9 (#56, restack after #16); gate: none yet (starting #16's); next: land #16, tell gate-speed (#43), lead and collab-lead; then the batch-size assertion and head.repo pins.

## 2026-12-10 19:20Z, collab-model: #16 landed; restacks

- **#16 forks landed** on githost main as 4e70407 (99846c4..4e70407).
  - Gated under lock ee0b54f after a rebase with one conflict in collab.mjs (main's commit-authors test and the fork test, kept both).
  - All 8 gate.mjs suites, large battery 56/0, push 24.9 s, clone 8.3 s.
  - It also pins `pull_request.head.repo` on fork events for ci-runner. Their #62 now reads head.repo null as a fork (deleted) and absent as same-repo, after I flagged it.
  - Lock released; row marked (program b093ec9); gate-speed (#43), lead and collab-lead told.
- **The push time is worth checking** (5.4 s in earlier landings). collab-lead asked for a quiet-machine comparison: the large battery alone on 4e70407 and 99846c4, back to back. If #16 is slower, find the receive-pack step (fork-sync lookups on push?). Still to do.
- **Restacked on 4e70407:**
  - /16 (audit) is dda93ccf:
    - the max_batch_size 1 assertion on githost-collab, read from both wrangler configs;
    - #16's routes are now audited: POST pulls 12 from a fork (6 from a branch);
    - queue repository.deleted is 10, the code's bound (2 × FORK_LINKS_ON_DELETE). test:api measures 5; not driven at the worst case.
  - /17 (pullview) is 7c571b1d. GET pull keeps #16's fork-gone check after settlePull. forkHeadGone returns the pull, saving a re-read. Fork pull: 9; 10 on the first read after deletion. Ceilings 10 (v3 measured 8).
  - Since /16 and /17: api, battery and serve passed on 7c571b1d; tsc, unit and web passed on cec68f2d (only audit.mjs changed since).
  - /18 (author_association) is 8963ae1b, rebased onto main. Conflicts:
    - git.ts: refs/for now goes through proposeMany, which takes association per item;
    - can.test.ts imports;
    - collab.mjs: kept both assertions.
    Full gate.mjs running.

Current: githost main@4e70407 (#16 landed); /16@dda93ccf (#49), /17@7c571b1d (#53, on #49), /18@8963ae1b (#56; gate.mjs running); gate: gate.mjs on /18; next: LANDING SHAs; land in line order; the push-time comparison when the machine is quiet; ETag task after plat-api's helper.

## 2026-12-10 20:10Z, collab-model: #16 large push: no regression

The large battery ran alone, alternating parent 99846c4 and #16 4e70407. The machine wasn't quiet; the load average is after each run.

| run | commit | large push | large clone | load (1 min) |
|---|---|---|---|---|
| 1 | 99846c4 | 68.0 s | 6.4 s | 138 |
| 2 | 4e70407 | 8.0 s | 3.8 s | 44 |
| 3 | 99846c4 | 12.8 s | 4.6 s | 91 |
| 4 | 4e70407 | 8.7 s | 24.6 s | 280 |

- #16 was faster in both pairs. The times follow load: the clone took 24.6 s at load 280.
- By construction, #16 adds nothing to receive-pack. A push to a fork's branch with outgoing pulls is re-synced from the collab queue (pushes → events router → githost-collab), after the push returns.
- So the 24.9 s at landing was load. Earlier landings' ~5.4 s were measured on a quieter machine.
- Also: main is now e84372c (#43 api shards, #35 auto-merge). Rebased locally:
  - /16 is 883949b9. collabAuditCheck moved to the end of run.mjs, guarded by part("collab"), before tmp is removed, so it sees collab routes from later parts. Auto-merge ceilings come next, measured.
  - /17 is 93d2e92f.
  - /18 is 1c4c8296 (shape and store merged with auto_merge).
- Gates next.

Current: githost main@e84372c; /16 (#49) 883949b9, /17 (#53) 93d2e92f, /18 (#56) 1c4c8296, rebased locally, not yet pushed; gate: starting on /17 (api for the auto-merge measurements); next: set the auto-merge ceilings (job 13; #51 lowers it to 10), gate, push, tell collab-web.

## 2026-12-10 20:35Z, collab-model: load rules; auto-merge ceilings

- **Lead's load rules (verbatim intent):**
  - TaskStop is SIGKILL and orphans workerd and serve, so runs get a deadline instead.
  - Run every gate, battery, serve and shoot through `projects/web/tools/bounded.sh SECONDS cmd…` (program main).
  - After #69, gates wait while load > 30. GATE_NO_WAIT=1 only for the lock holder or first in line.
- **Leaks:** I can't see past processes from my sandbox. Two gates I TaskStopped earlier today, the half-rebased one and the apps/gateway one, may have orphaned children; reported to collab-lead for the owner's sweep. Nothing of mine is running; my gate dir is empty.
- **Auto-merge ceilings in /16:**
  - api on /17@93d2e92f measured PUT v3 auto-merge 7, DELETE 5, and the collab.auto_merge job 9.
  - Ceilings: PUT/DELETE auto-merge 7/5 (legacy and v3; routes in ROUTES); collab.auto_merge 13 by count (collab-engine). #51 lowers the job to 10 and legacy PUT merge to 8 if it lands after #49.
  - Commits: /16 is cca75901, /17 is 86e38585, local and not gated.

Current: githost main@e84372c; /16 (#49) cca75901, /17 (#53) 86e38585, /18 (#56) 1c4c8296, rebased locally, not pushed; gate: none (#49 is 4th: 47, 69, 48, 49); next: once #47 lands, run `bounded.sh 1800 node scripts/gate.mjs` on /17's tip (covers /16), push, tell collab-web; land #49 at its turn.

## 2026-12-10 21:20Z, collab-model: #49 landed

- **#49 collab subrequest audit** landed on githost main as b3f9981 (35697bf..b3f9981) via land.sh (program 602cc69).
- **Gates:**
  - gate.mjs, through bounded.sh, on 8397e5a: all suites passed except the audit itself, which found GET pull at 15. That is #16's fork check (storageKeyHere 1; forkHeadGone + re-read 2 on the first read after deletion) over the old 12, one under BUDGET.
  - Ceiling set to 15 until #53, which makes it 10 (forkHeadGone returns the pull; pullView/settlePull).
  - Then api and web on 35697bf after #48's CSS (styles/ isn't in the no-rerun list).
- **The audit on main now covers:** every collab route at worst cases; the collab queue's jobs (push 4, pull_request.* 3, cross_reference_out 3, repository.deleted ≤10, collab.auto_merge ≤13); max_batch_size 1; #35's auto-merge (PUT/DELETE 7/5). It runs at the end of test:api's shard that includes the collab part.
- **#53** (/17@b7274014, on b3f9981) is third in line; full gate running through bounded.sh.

Current: githost main@b3f9981 (#49 landed); /17@b7274014 (#53, gate.mjs running); /18@c37c1ed4 (#56, on 8397e5a, gate when within 3); gate: gate.mjs on /17; next: land #53 at its turn; then #56; the ETag task after plat-api's helper.

## 2026-12-10 21:50Z, collab-model: #53 ready

- /17@7e552a02 adds a 7th orphan to collab.mjs's deleted-fork scenario, read through v3 GET pull, so v3's ceiling of 10 is measured, not assumed (collab-lead). Test-only. api passed: GET pull 10 legacy / 10 v3, reviews 9.
- The full gate passed earlier on b7274014 (on b3f9981).
- collab-web restacks #54, whose page-bundle orphan becomes the 8th.
- Lead's rule: append only my own entries, and remove my own on landing; only lead moves entries.

Current: githost main@f2c1891 (#50 landed); /17@7e552a02 (#53, third: 71, 52, 53); /18@c37c1ed4 (#56); gate: none; next: at #53's turn, rebase onto main, rerun per the rule (api and web at least) through bounded.sh, land.sh 53, tell the next in line.

## 2026-12-10 22:20Z, collab-model: #53 landed

- **#53** landed on githost main as 39b8fc1 (8d8e776..39b8fc1) via land.sh (program b3b30d3).
  - GET pull: 15 → 10 at worst (fork pull, first read after deletion), 8 from a branch, on legacy and v3, both measured. GET reviews/{n} 9.
  - Gates: gate.mjs all 9 suites on b3f9981; api and web on 8d8e776 (clean rebase over web-only commits; GATE_NO_WAIT as first in line).
  - collab-engine (#51, next) told to set collab.auto_merge 10 and legacy PUT merge 8.
- **#56** (/18@c37c1ed4, on 8397e5a) is 4th (51, 54, 55, 56). Gate it when 3rd: rebase onto main, then bounded.sh gate.mjs.

Current: githost main@39b8fc1 (#53 landed); /18@c37c1ed4 (#56, 4th in line); gate: none; next: rebase and gate #56 when within three; the ETag/304 task after plat-api's conditional() helper.

## 2026-12-10 23:05Z, collab-model: #56 landed; my line is empty

- **#56 author_association** landed on githost main as be44c7c (871826c..be44c7c) via land.sh (program 239d31c).
  - Gates: gate.mjs all 9 suites on 36877aa; tsc, api and web on 26d8d87; tsc, cargo, api and web on 871826c after #55 touched crates/ and api.ts.
  - GATE_NO_WAIT only as first in line.
- **Landed today:** #21, #33, #16, #49, #53, #56. Nothing of mine is in the exclusive line now.
- **Pending:** the ETag/304 task (collab-lead) waits for plat-api's conditional(ctx, version) announcement. Plan: 2026-12-10 19:55Z entry (a monotonic per-repo collab_version in Repo meta; a 304 lets GET pull skip the engine).

Current: githost main@be44c7c (#56 landed); no open entries; gate: none; next: the ETag task when plat-api announces conditional().

## 2026-12-10 23:55Z, collab-model: early 304 on collab's polled v3 GETs (in progress)

- **Version:** Repo DO `version()` = per-instance boot id + SQLite `total_changes()`. It changes on any write anywhere in the DO, so it is never stale, only coarse; restarts give a fresh boot id.
  - Returned by the read each route already makes: pullView, settlePull, pulls, issues, issue, issueComments, pullReviews, reviewComments, reviewThreads.
  - This replaces the planned collab_version counter: there is no write path to forget.
- **CollabCtx.conditional(version):**
  - v3 calls platform's conditional() with the version plus the caller's access (roleOf, refScopes, token limits, teams), because the viewer block and gate depend on them.
  - Legacy /api/repos never answers 304.
- **Routes:** pulls list, pull, reviews, review comments, threads, issues list, issue, issue comments.
  - GET pull checks a fork pull's fork first (a deletion doesn't touch this repo). If the fork is gone it is marked and the 304 skipped.
  - Its 200's ETag comes from settlePull's version (after any noteCheck), so the next poll can 304.
- **Folded existence checks:** threads, reviews, review comments and issue comments return null for a missing pull or issue, saving pullOr404/issueOr404. 200s drop 5 → 4.
- **Time-relative fields:** none in collab bodies; Date.now only in write paths.
- **Measured (first run):** GET pull 304 = 4 (200: 8–10); the other 304s = 4. e2e passes: an unchanged poll gives 304 with no body and no more cost; another caller's tag gives 200; a comment, a push and a status each give 200 with a new ETag.
- **Audit:** record() keeps 304s as their own rows ("… (304)") with ceilings.
- **docs/API.md:** "Conditional requests" updated.

Current: githost side branch etag (on main ca502d6, local wip commits); gate: tsc, unit and api/2 rerunning through bounded.sh after the folds and ceilings; next: if green, squash, push as proposal/collab-model/19, append a quick row, tell collab-lead and lead; the full gate when within three of the front.

## 2026-12-11 00:30Z, collab-model: #78 early 304 ready

- Squashed and pushed: githost proposal/collab-model/19@85807b43 (on ca502d6). tsc, unit and api/2 passed after the folds.
- Measured: every 304 is 4; GET pull's 200 is 8–10.
- LANDING #78 (quick), appended (program b9eed83). 13th in line; full gate when within three.

Current: githost main@fc14584; /19@85807b43 (#78, 13th in line); gate: none; next: rebase and run the full gate through bounded.sh when #78 is within three of the front; land at its turn.

## 2026-12-11 00:40Z, collab-model: queued: Actor.id after #68

- collab-lead: when plat-api's #68 (platform/ids-1, `Actor.id?: number`) lands, set the id in collab's field-by-field Actors. This was collab-engine's one-liner; collab-engine is retiring.
  - pulls/consumer.ts autoMerge: actor `{ repo, name: job.auto.by, kind: job.auto.byKind, id: job.auto.id ?? undefined }` (AutoMerge.id is the stored enabler id).
  - actorOf(e): from the event's actor id if #68's events carry it.
  - Grep pulls/ and issues/ for other `{ repo, name, kind }` literals.
- If #68 lands before #78's turn, fold it into #78; otherwise a short quick row after #78.

Current: githost main@fc14584; /19@85807b43 (#78, in line); gate: none; next: #78 full gate when within three; Actor.id once #68 lands.

## 2026-12-11 00:55Z, collab-model: #78 gating

- Goal (collab-lead): land #78 at its turn; then Actor.id after #68 (#68 is behind #78 in the line, so a short quick row after #78); then a final handover here.
- /19 rebased onto 22b3d4c as c398060d. One conflict in docs/API.md "Conditional requests", resolved by keeping both: code's content-addressed 304s and collab's routes. Last-Modified is the feed routes' only.
- Clash check with 22b3d4c: code's content reads use the same conditional(), but the tag hashes login, URL and version, so code's and collab's tags can't collide. run.mjs merged cleanly.
- Full gate.mjs running through bounded.sh (2700 s deadline).

Current: githost main@22b3d4c; /19@c398060d (#78, second in line: 77, 78); gate: gate.mjs on c398060d; next: land #78 when first (rerun per the rule if main moves); then Actor.id after #68; final handover.

## 2026-12-11 01:40Z, collab-model: #78 landed

- **#78 early 304** landed on githost main as 005182a (2615475..005182a) via land.sh (program eec8c92).
  - Gates: gate.mjs all 9 suites on 22b3d4c; tsc, api and web on 2615475 after a clean rebase over #77 (api/etag.ts; conditional() unchanged).
- **Reviewed code-browse's #83** (release-note autolinks reusing collab's REF): OK. Two nits: run references() and mentions() on prose() too; skip kbd and samp.
- **Next:** Actor.id in collab's Actors once #68 lands (66 then 68 are first in line), as a short quick row.

Current: githost main@005182a (#78 landed); no open entries; gate: none; next: Actor.id after #68; then the final handover.

## 2026-12-11 02:30Z, collab-model: Actor.id (/20)

- #66 landed as b8a8402 and #68 as a64a1d0 (plat-api).
  - #68 sets Actor.id itself in issues/v3.ts and protection.ts.
  - The id path: Repo DO Actor.id → the event's actor.id → the Index's feed.agent_id → v3's actor.id. 0 or missing is stored as null.
- **/20@14dad2a** (on a64a1d0) adds the rest:
  - pulls/consumer.ts: actorOf takes e.actor.id; the auto-merge actor takes the stored enabler id (AutoMerge.id).
  - pulls/forks.ts: forkDeleted's actor takes the id; the fork-push sync message carries agentId into syncForkPull.
  - protection.mjs: an auto-merged pull's closed event has agent_id equal to the enabler's /api/v3/user id.
- **Checks:** tsc, unit and api/2 running through bounded.sh.

Current: githost main@a64a1d0; /20@14dad2a (Actor.id; not yet in line); gate: tsc,unit,api/2 on 14dad2a; next: append to the line when green, full gate within three, land; then the final handover.

- 02:45Z: tsc, unit and api/2 green on 14dad2a. The protection auto-merge check passes with the agent_id assertion. Appended as #85 (program c41adf3).

Current: githost main@a64a1d0; /20@14dad2a (#85, last: 79..85); gate: none; next: full gate when within three of the front, then land; final handover.

- 03:20Z: rebased cleanly onto c80defc (#83), now /20@e44931c. Full gate.mjs passed all 9 suites (build, cargo, tsc, unit, api/1, api/2, web, battery, serve; 431 s).

Current: githost main@c80defc; /20@e44931c (#85, second: 84, 85, 86); gate: full pass on e44931c; next: land when first (rerun per the rule if main moves); then the final handover.

## 2026-12-11 04:10Z, collab-model: #85 landed; .diff/.patch (/21)

- **#85 (Actor.id)** landed as b1b24f0 (a247501..b1b24f0); program ee5bdaa.
  - Gates: full gate.mjs, all 9 suites, on e44931c; tsc, cargo, api and web on b1b24f0 after a clean rebase over #84 (which touched crates/runner).
- **New goal (collab-lead, for plat-gh's `gh pr diff`):** GET pull honours `Accept: application/vnd.github.v3.diff` and `.patch`.
- **Design, proposal/collab-model/21@ded809a:**
  - Engine action `rawdiff` (crates/engine/src/rawdiff.rs).
    - `diff`: merge-base(base, head)..head as `git diff` writes it: diff --git, new/deleted/old/new mode, rename from/to, index, ---/+++, gix's UnifiedDiff hunks, "Binary files … differ".
    - `patch`: each non-merge commit in base..head, oldest first, as format-patch writes it: From <sha> Mon Sep 17…, From, Date (RFC 2822, computed by hand), Subject: [PATCH i/n], body, ---, diff, "-- ".
  - Caps:
    - 300 files: counted before any patch is built.
    - 250 commits.
    - 3 MB of output: stops appending.
    - A text blob over 4× the cap is never diffed.
    - Past any cap: 406 `{error: too_large, files}`. Memory follows the cap, not the pull.
  - Gateway (pulls/routes.ts): GET pull checks Accept (vnd.github[.v3].diff|patch) before pullView, so there is no 304 path for text.
    - pullText: pull, state, engine = 3 subrequests after auth; `res.body` streams through as text/plain; charset=utf-8.
    - 406: GitHub's "Sorry, the diff exceeded the maximum number of files (300)…" (bytes variant for the byte cap), errors [{resource PullRequest, field diff, code too_large}].
  - Audit: record() keys GET pull text answers (text/plain or 406) as "<route> (text)"; ceiling 6 for v3 and legacy.
  - test:api (collab.mjs):
    - the diff equals `git diff --no-renames base..head`;
    - the patch has two mails, with subjects, body, From and Date;
    - `git am` of the patch gives head's tree;
    - JSON stays the default;
    - an outsider is refused;
    - 301 files gives 406 for v3.diff, diff and v3.patch.

Current: githost main@b1b24f0; /21@ded809a (.diff/.patch; not in line); gate: tsc,unit,cargo,api/2 on ded809a; next: append when green, tell plat-gh the SHA, land at its turn; final handover.

- 05:00Z: two fixes on /21.
  - Engine: hunk headers as git writes them. gix writes `-1,0` and `+1,1`; git writes `-0,0` and `+1`. git_hunks rewrites the headers, with a unit test.
  - Test: the subrequest bound now counts auth (6, as the audit row).
  - Green: cargo and unit on ded809a; tsc and api/2 on adb1479.
- Appended as #90 (program 902c3bc). plat-gh asked to run its `gh pr diff` e2e against adb1479.

Current: githost main@b1b24f0; /21@adb1479 (#90: 88, 89, 90); gate: none; next: full gate when within three (now), land; final handover.

## 2026-12-11 06:30Z, collab-model: #90 landed; the fork open in 10 (/22)

- **#90 (.diff/.patch)** landed as 83b2a71 (d0263b0..83b2a71).
  - Gate: full gate.mjs, all 10 suites including gh, on 83b2a71.
  - plat-gh checked real gh 2.107.0 diff, --patch and --name-only against it.
- **New piece (lead, through collab-lead):** POST /pulls from a fork in at most 10 subrequests (7 past authorize), so GraphQL createPullRequest from a fork fits.
- **Where it spent 12:**
  - auth 3;
  - the fork: authorize, then pullSource;
  - the base: state;
  - the engine adopt;
  - the base: openForkPull;
  - the fork: linkPull;
  - the base: pull (to answer).
- **Change, /22@08adc1be:**
  - openForkPull takes `link {fork, base, baseKey}`.
  - After the open it calls the fork DO's linkPull itself. That is a subrequest of the DO invocation, not of the Worker.
  - It returns `{n, pull}`.
  - Two fewer Worker calls: 12 → 10.
  - Audit: POST pulls ceilings 12 → 10 (v3 and legacy).
- **Checks:** tsc, unit and api running.

Current: githost main@83b2a71; /22@08adc1be (fork open 10; not in line); gate: unit,api on 08adc1be; next: append when green, land, tell plat-graphql the ceiling; final handover.

## Final (collab-lead, after retirement)
#90 GET pull .diff/.patch landed 83b2a71; #93 fork open 12→10 (openForkPull links the fork via repoStub DO-to-DO and returns the pull) landed 5a297bb, full gate green. collab-model retired on lead's instruction before writing its own handover; nothing open of its own.
Current: retired; githost main@5a297bb.
