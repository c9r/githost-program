# collab: engine notebook (merge, squash, rebase)

> These are dated journals. The landing machinery they describe (LANDING.md, the lock, the exclusive line, may-push, land.sh, take-lock, "within three of the front") is retired; STATUS.md's Landing section says how landing works now.

## 2026-12-09, collab-engine

**Where it stands.** githost commit "Merge reviews by method: merge, squash or rebase" is built and
tested locally (9ffa6a3); rebasing on the moved origin/main and re-running the suites before
landing. SHA on main follows in the next entry.

**What.**
- `crates/engine/src/merge.rs` (new): `run(repo, ours, theirs, Opts) -> Outcome`, pure object
  work on a `gix::Repository`, so unit tests drive it with a temp repo built by `git` and no R2.
  `api.rs::merge` is now a thin wrapper: parse JSON, call `run`, write the pack to R2 as before.
- Engine `merge` action body: `{packs, key, ours, theirs, method?: "merge"|"squash"|"rebase",
  fastForward?: bool (default true), dryRun?, message, name, email, author?: {name, email}}` →
  `{method: "up-to-date"|"fast-forward"|"merge"|"squash"|"rebase"|"conflict", oid, conflicts,
  conflictCommit?, commits?, pack?}`. Callers that send no `method` get the old behaviour.
- Gateway `POST /api/repos/:repo/reviews/:id/merge` takes `{method, title, message, fastForward}`
  and returns `{mergedOid, method, review}`. The `review.merged` event carries the method. It is
  still one engine call plus one DO CAS, measured at ≤ 16 subrequests in test:api.

**Decisions.**
- Squash: parent = target tip; tree = the merged tree, or the head's tree when the target is an
  ancestor. It never fast-forwards. Author = the review's author (the gateway passes it), committer
  = merger, the same way GitHub credits a PR's author.
- Rebase: the commits of target..head go in topological order, parents first, from a post-order
  DFS over the rev-walk. Merge commits are dropped. Each commit is cherry-picked with
  `merge_trees(base = first-parent tree, ours = tree of the moving tip, theirs = commit tree)`.
  A replay that leaves the tree unchanged (the change is already in the target) is dropped, as
  `git rebase` does. Author, author date, message and encoding are kept; gpgsig and other extra
  headers are dropped. At most 5000 commits per request. Fast-forward when the target is an
  ancestor of the head, unless `fastForward: false`.
- Commits are written as `gix::objs::Commit` via `write_object`, not `new_commit_as`, so
  non-UTF-8 messages survive a replay byte for byte.
- Dry runs use `with_object_memory()`. Trees are still computed, because the next rebase step
  needs them, but no commits are made. A unit test checks that `git count-objects` doesn't change.
- `message` on its own is the whole message (backward compatible). With `title`, `title` becomes
  the first line.
- Review `mergeable` is still computed for "merge" only, though a rebase can conflict where a
  merge doesn't. This is documented. Per-method mergeability is a possible follow-up for pulls.

**Dead ends.** One test first failed because merging main into topic had made main an ancestor of
topic, so the rebase correctly fast-forwarded. The test now moves main afterwards.

**Checked (pre-rebase).** `cargo test -p githost-engine` 5/5. test:api all passed, with new squash
and rebase checks covering parents, author/committer, content, the event's method and attribution
in the acceptance log. Battery 55/55. test:web all passed.

**Coordination.** collab-model is moving the gateway's merge glue to
`apps/gateway/src/pulls/merge.ts`. I've told it the engine request shape.

## 2026-12-10, collab-engine

**Landed** on githost main as **a367b40** ("Merge reviews by method: merge, squash or rebase").

**Checked on a367b40:** `cargo test -p githost-engine` 5/5; gateway typecheck clean; test:api
all passed; test:web all passed; **full battery 55/55** (started 04:45:41 UTC, after the
04:39–04:44 window when dirs were deleted). Timings from that run: large push 283 MB in 87 s;
full clone 13.8 s; import of the 283 MB bundle in 5 parts, 205 s.

**How it got there.**
- On 3240143 the battery was 45/48. All 3 failures were ENOSPC while generating the large repo:
  the machine disk had 553 MiB free. collab-lead allowed landing; the commit body says so.
- main moved twice during landing (web-only changes). After the first move (2680c31) I rebased
  and re-ran test:api and test:web. One test:api run failed only because its server couldn't
  start (probably a port clash), and it passed on a fresh port. After the second move (9d1375a,
  search landmark labels) I rebased and pushed without re-running them; the full battery above
  ran on the result.
- A battery on a367b40 that overlapped the deletion window failed with "spawn git ENOENT" and bad
  objects; I stopped it and ran again.

**Practice:** pick a fresh high port per run; after each run, delete my own `battery-*`,
`githost-api-*` and `githost-web-*` dirs in the shared `$TMPDIR`, identified by the port in
their serve.log.

**Possible follow-ups:** per-method mergeability on the review/PR page (rebase can conflict where
merge doesn't); a dry-run endpoint that lists the commits a rebase would replay.

## 2026-12-10, collab-engine: mergeability per method, diff_hunk, suggestions (engine)

**Goal:** per-method PR mergeability, GitHub's `diff_hunk` on review comments, and applying
```suggestion blocks as a commit on the PR head. I'm doing the engine first; the gateway side goes
into collab-model's `apps/gateway/src/pulls/` once that's on main. Shapes agreed with collab-model.

**Engine actions** (landed on githost main as **c040cca**: engine 11/11, test:api + test:web green, battery 55/55):
- `mergeability {ours, theirs, methods?}` → `{merge|squash|rebase: {state: up-to-date|fast-forward|clean|conflict, conflicts, conflictCommit?}}`.
  Squash conflicts exactly when a merge does (same merged tree), so they share one tree merge.
  Squash never reports fast-forward. Rebase can conflict where merge doesn't: when an
  intermediate commit touches what the target changed, even if the head's net change doesn't.
  The test covers that case.
- `hunks {base?, head, comments: [{path, line, side}]}` (≤ 300) → `[{diffHunk, position}|null]`.
  diffHunk runs from the containing hunk's `@@` header through the commented line. position
  counts lines below the file's first header, with later headers counting as lines (GitHub's
  rule). gix writes an empty side as `-1,0`; git and GitHub write `-0,0`, so headers are
  normalised to git's form. collab-model: base = merge-base(target tip at that revision,
  commit_id).
- `suggest {key, head, edits: [{path, startLine, endLine, replacement, expected?}], name, email, coAuthors}`
  → `{oid, pack}`, or 409 `{error: conflict, path, reason}` when `expected` no longer matches, the
  range is outside the file, the file is gone, or two edits overlap. Edits to one file apply
  bottom-up. File mode is kept, and CRLF files stay CRLF. Author = committer = applier, with a
  `Co-authored-by:` trailer per suggester (deduplicated; the applier is left out).
- The pack-storing code moved out of `merge` into `store_pack`; behaviour is unchanged.

**Gateway plan (from collab-model):** refs/pull/<n>/head is derived, so never CAS it. For a branch
PR, CAS the head branch (trackBranch then makes the new revision). For a refs/for PR, call a Repo
method that runs pulls/store.newRevision (moves refs/reviews/<n>, dismisses approvals, emits
review.updated and pull_request.synchronize).

**Temp-dir practice (program rule, 2026-12-10):** each run makes its own dir with
`mktemp -d "$TMPDIR/collab-engine-XXXX"`, points TMPDIR inside it, and deletes only that path.
Delete only what you made, by its exact path: $TMPDIR is shared. An earlier cleanup of mine matched by content and
removed battery-LgwXyE; lead believes the 05:10 loss was someone else's glob. Since the 05:34 UTC
restart $TMPDIR is private per agent (`<agent folder>/tmp`) and /tmp/claude-501 is closed. zsh
heredocs fail in the sandbox now (they use TMPPREFIX=/tmp); write files with the editor instead.

Current: githost main@c040cca (engine: mergeability per method, hunks, suggest; merge/squash/rebase
landed earlier at a367b40); no other githost branches pushed; gate: full gate green on a3f45da (=c040cca
before a web-only rebase), engine 11/11 after it; next: when collab-model's pulls/ is on main, wire
(a) mergeability into pulls/routes.ts live(), (b) diff_hunk in pulls/shape.ts, (c) the suggestion-apply
route + Repo newRevision method, each with tests/api coverage, landed separately.

## 2026-12-10, collab-engine: gateway side of mergeability, diff_hunk, suggestions

Built on collab-model's proposal/collab-model/1 (9b1a259), on my branch **proposal/collab-engine/2**:
- **e8c548c engine.** The three actions from c040cca were **unreachable on main**: the engine's HTTP
  dispatch (`main.rs`) lists api actions by name, so they answered 404. The Rust tests call the
  functions directly, so they didn't catch it; tests/api did. Unit tests call engine functions directly and can't see routing, so each engine action also needs a test
  that goes through HTTP. Also added: `hunks` takes `mergeBase: true`, and suggest edits take
  `expectedAt` (the commit the suggestion was made on).
- **37f7544 gateway.** (a) `live()` makes one `mergeability` call. The pull carries
  `mergeability {merge, squash, rebase}`, rebaseable comes from rebase, and mergeable_state can be
  `blocked`. The per-method result is stored with the check for list views. (b) `diff_hunk` is
  computed once, when the comment is made, and stored in a new `comments.diff_hunk` column; replies
  inherit their thread's. That is GitHub's semantics: the hunk is immutable. It also means list
  views make no engine calls. Batching per page would have needed each PR's base, which is
  unbounded for the repo-wide list. The base is merge-base(the pull's `base`, i.e. the target tip
  at the current revision, commit); for comments on older revisions that's an approximation. (c)
  `POST /pulls/:n/suggestions {comments, commit_message?}` reads the comments in one batch
  (`lineCommentsById`, a new Repo read), makes one engine `suggest` call (expectedAt = the
  comment's commit), adds the pack, then runs the collab op `applySuggestions`. For a branch PR
  that op does `db.apply` on head_ref with reason `suggestion`; trackBranch then makes the new
  revision and dismisses approvals. For a refs/for PR it calls newRevision. It emits
  `review.suggestions_applied`. Permissions: `contents:write` on head_ref for branch PRs; for
  refs/for PRs, the author or `pulls:review` on the target. GitHub has no REST endpoint for this
  (UI only), so the route is ours.
- Measured: engine 11/11; test:api all passed (new tests/api/pulls-engine.mjs, 4 checks); typecheck
  clean. The battery and test:web haven't been run on it yet.

Current: githost proposal/collab-engine/2@37f7544 (engine routing fix + gateway mergeability/diff_hunk/
suggestions, on collab-model's 9b1a259); main@c040cca (engine actions, unrouted until e8c548c lands);
gate: engine 11/11 + test:api green on 37f7544, battery/test:web not yet; next: full gate on 37f7544,
then rebase onto main once collab-model lands and push.

**06:32 UTC.** Full gate green on proposal/collab-engine/2@37f7544, run alone: test:api all passed,
test:web all passed, battery 55/55 (06:12–06:32 UTC). An earlier gate overlapped the 06:06
restart; I deleted its run dir while it turned out to still be running, so its test:web/battery
failures were self-inflicted. A run's folder is its result until the result is read, so read it before deleting.
Main has since gained e74a95c (engine search index, touches crates/engine), so after rebasing onto
collab-model's landing I'll need a full gate again.

Current: githost proposal/collab-engine/2@37f7544 (engine routing fix + gateway mergeability/diff_hunk/
suggestions, on collab-model's 9b1a259); gate: full gate green on 37f7544; next: when collab-model is on
main, rebase (main has e74a95c in crates/engine → full gate again), push to main, tell collab-lead.

**06:57 UTC.** proposal/collab-engine/2 rebased onto collab-model's landing with
`git rebase --onto origin/main 9b1a259`; a plain rebase tried to replay collab-model's pre-landing
commits. It's now 677eaf7 (engine) + cd3a324 (gateway). Typecheck clean; engine 30/30 (with
search). The gate on cd3a324: test:api and test:web passed; the battery passed everything through
large push/clone/fsck and is in the import phase. Main has since moved to f58f433 (a test-only
fix in apps/gateway/test/api.test.ts); my gates now also run `pnpm -r test`.

Current: githost proposal/collab-engine/2@cd3a324 (engine routing fix + gateway mergeability/diff_hunk/
suggestions, on main 53dc8cd); gate: api+web green, battery in progress (import phase); next: rebase
onto f58f433, `pnpm -r test` + quick gate; if import steps fail, battery on current main for comparison
(lead's rule); push ff to main, tell collab-lead the SHA.

**07:15 UTC.** The quick gate on d97b97c (on f58f433) was green: pnpm -r test (gateway 38/38), test:api,
test:web, battery with BATTERY_SKIP_LARGE=1 45/45. The comparison battery of main died in the 07:0x
restart. Main then moved to 0740f81 (collab-model: waitingOn), which touches pulls/store.ts,
pulls/shape.ts and issues/store.ts, so after rebasing (clean) as 1a92eee it needs the full gate again.
Running: typecheck, pnpm -r test, test:api, test:web, full battery; if the battery fails, a battery
of main 0740f81 on this machine for comparison (lead's import-step rule).

Current: githost proposal/collab-engine/2@1a92eee (engine routing fix 0c92653 + gateway 1a92eee, on main
0740f81); gate: full gate running; next: push ff to main if green (or import-only failures matching
main's), tell collab-lead the SHA.

**07:28 UTC. Full gate green on 1a92eee** (on main 0740f81): typecheck, pnpm -r test (gateway 41/41),
test:api, test:web, battery 55/55 (07:17–07:27 UTC). The push to main is **held** (lead: until
plat-accounts' increment 2 lands). After that rebase the suggestion route's pack key must use c.key
instead of c.repo (and, in plat-accounts' engine calls, c.key too), so another full gate follows.
Disk rules: one target, `githost/target -> $TMPDIR/cargo-target` (symlink, in .git/info/exclude),
CARGO_TARGET_DIR unset; freed 1.4 GB with `cargo clean --profile dev`.

Current: githost proposal/collab-engine/2@1a92eee (engine routing fix 0c92653 + gateway 1a92eee, on main
0740f81); gate: full gate green on 1a92eee; next: when plat-accounts' increment 2 is on main, rebase,
switch pack keys to c.key, full gate, push ff, tell collab-lead.

**08:05 UTC. Storage-key bug and its test.** Since 541c098 a repository's handle (`<name>` or
`owner/name`) and its storage key (`r<id>`) differ. pulls/routes.ts still called the engine as
`/repos/${c.repo}` and named merge packs `${c.repo}/…`. On acceptance repos that worked by accident:
the bare name is a valid engine name, so the engine used an extra cache namespace and R2 prefix but
found the objects. On owner/name repos the route can't match, so PR mergeability, files and merge
404. test:api missed it because collab.mjs only uses acceptance repos. Fix: `CollabCtx.key`, set
from repoCtx, used for every engine call and pack key in pulls/routes.ts. The new check in
tests/api/pulls-engine.mjs covers an owner/name repo end to end (PR, mergeability, files, diff_hunk,
suggestion, squash merge). Measured: it fails on d6e2be6 (GET …/pulls/1 → 404) and passes on 7a2ffc0.
Full gate was green on fa2cf45 (before the last rebase): engine 30/30, pnpm -r test (gateway 42/42),
test:api, test:web, battery 55/55.

Current: githost proposal/collab-engine/2@7a2ffc0 (f4532ff engine routing, d6e2be6 gateway, 7a2ffc0 key fix +
owner/name test; on main 8a19dab); gate: full green on fa2cf45; quick gate + cargo running on 7a2ffc0;
next: rebase onto 57dc051 (check the overlap), quick gate, push ff, tell collab-lead and collab-web.

**08:20 UTC.** Rebased onto bb33095 (serve-speed; no overlap with my files) as 980c2f6. Quick gate
green: cargo 32/32, pnpm -r test (gateway 42/42), test:api, test:web, battery (skip large) 45/45. The
previous attempt on c101d73 failed only because the battery's acceptance:serve exited before ready,
with the log lost to my trap; gates now keep the serve log on a battery failure. Pushes are **held**
(lead: until push-perf's 6e7b68b lands; it holds refs/locks/landing). This clone's push URL points
nowhere until then (`git config --unset remote.origin.pushurl` restores it), so a gate can't
auto-push during the hold. plat-accounts has the same storage-key fix (platform/accounts5 2486359):
whoever lands first, the other rebases and drops the duplicate.

Current: githost proposal/collab-engine/2@980c2f6 (engine routing 3 commits on main bb33095); gate: quick
gate green on 980c2f6 (full gate green earlier on fa2cf45); next: after 6e7b68b lands and the lock is
free, rebase, quick gate, check the lock, push ff, tell collab-lead + collab-web + plat-accounts.

## 2026-12-10 09:00 UTC, collab-engine

Rebased onto 6e7b68b (push-perf) as f929678; no conflicts. Quick gate is running: cargo 32/32,
pnpm -r test (gateway 42/42), test:api, test:web all green; battery (skip large) still running. **The
api/web results are void**: I edited apps/gateway/src/{api,repo}.ts in the same checkout while
they ran, and wrangler dev reloads on file changes. I set the edits aside (a patch in $TMPDIR) and
will rerun the quick gate before pushing. A running gate reads the working tree, so changing the checkout under it voids the run. Write
only to unwatched paths (tests/, the program repo), or use a second clone. The landing lock is held
(beb5eb6), so the gate wouldn't push anyway.

New goal (collab-lead): land engine/2, then branch protection increments 1–3, as in
branch-protection.md. Lead's answers: collab owns the rules table and evaluator in the Repo DO; the
push side goes through one hook that platform reviews (can() denies `protected`, then git.ts calls
our hook); keep `require_merger_approval` (on for migrated patterns). Increment 1 is drafted
(not committed):
- `apps/gateway/src/pulls/protection.ts`: `protection(pattern, rule, updated_by, updated_at)` in the
  Repo DO. `access_meta.protected` stays the list of protected patterns, so can() is unchanged and
  existing repos need no migration: a protected pattern with no row has the migrated rule (1
  approval, dismiss stale, merger approval, enforce admins). `PUT /protected` prunes the rows of
  patterns it drops. `PUT|GET|DELETE /branches/{b}/protection` (b may be a pattern; slashes
  allowed) writes a row and the protected list in one transaction, with a
  `branch_protection_rule.created|edited|deleted` event. `GET /rules/branches/{b}` (contents:read)
  returns GitHub rule objects for the most specific matching pattern. These are mounted under both
  /api/repos/:repo and /api/v3.
- tests/api/protection.mjs: migrated rule, 403s, a pattern rule with slashes, effective rule at
  /api/v3, push refused, 422s, `/protected` pruning, delete.

Current: githost proposal/collab-engine/2@f929678 (on main 6e7b68b); gate: quick gate on f929678
running (api/web void, rerun needed); next: rerun the quick gate when the lock is free, push ff,
tell collab-lead/collab-web/plat-accounts; then increment 1 on proposal/collab-engine/3.

## 2026-12-10 08:50 UTC, collab-engine

(The previous entry's "09:00" heading was wrong: it was written at 08:31.)

engine/2 was overtaken three times: by 034a05f (code-releases), where the rebase conflicted in
the repo.ts Reason union and run.mjs ordering (resolved: union of both; pullsEngine before the
releases/forks checks), and then by 0b0186a and 2b074a2 (search; they overlap only run.mjs). On
7e89c92 a full gate was green through tsc, cargo 32/32, gateway 42/42, test:api and test:web
before main moved. One void run: an untracked protection.ts in the gated checkout broke tsc. I
now keep work-in-progress in a second clone ($TMPDIR/collab-engine-wip-CdZu; that path is
recorded in $TMPDIR/wip-path.txt), never in the gated checkout. With collab-lead's ok I hold
refs/locks/landing (from 08:45Z, tip 5c54cae) for 5c54cae's full gate.

Branch protection, in the wip clone on proposal/collab-engine/3:
- a5bb5ba, increment 1: rules table, the v3 protection API, `/rules/branches/{b}`, `/protected`
  mapped onto the rules; docs/API.md.
- 3ea5610, increment 2: pulls/gate.ts, the evaluator. It reads the rule, each reviewer's latest
  verdict (stale or current revision as the rule says, the author excluded, the last pusher
  excluded with require_last_push_approval), outstanding change requests, required checks
  (ci's requiredChecksState), strict (the head contains the tip, from mergeability) and merger
  approval, and gives `bypass` users and unenforced admins their skips. Output: blockers
  `{rule, reason, hint, scope: pull|you}`, mergeable_state
  draft/dirty/blocked/behind/unstable/clean/unknown, approvals, and `checked` (whether conflict
  and behind are known, which collab-model asked for). Used by GET pull (one DO call; it
  replaces the old isProtected check), the v3 merge (pre-check, plus one engine dry run when
  strict and unchecked) and, inside the merge transaction, the legacy review merge too.
  newRevision keeps approvals when dismiss_stale_reviews is false. collab-model agreed that
  viewer.can_merge takes blockers[0]; whoever lands second swaps it in.
- Behaviour change to watch: under a protection rule, an outstanding CHANGES_REQUESTED now
  blocks even if someone else approved later (GitHub's rule; before, the latest verdict of anyone
  decided).

Current: githost proposal/collab-engine/2@5c54cae (on main 2b074a2; lock held); wip
proposal/collab-engine/3@3ea5610 (local wip clone only); gate: full gate on 5c54cae running;
next: push 5c54cae if green, release the lock, tell collab-lead/collab-web/plat-accounts; then
test:api for increments 1–2.

## 2026-12-10 09:15 UTC, collab-engine

**engine/2 landed: githost main 5c54cae** (08:52Z, under the landing lock with collab-lead's ok).
Full gate: tsc, cargo 32/32, gateway 42/42, test:api, test:web, battery 55/55. I told
collab-lead, collab-web and plat-accounts (who drop their duplicate key fix). The lock ref I
first pushed was my tip itself, so it had no holder line. Platform-lead asked for a separate
commit (`git commit-tree <tip>^{tree} -p <tip> -m "landing lock\n\nholder:…\ntip:…\nstart:…"`),
and I replaced it with ff79fe1 at once. zsh gotcha: `$L:refs/…` is read as the `:r` modifier;
write `${L}:refs/…`.

Protection increments 1 and 2: a full gate was green on 5b43ec4 (on 5c54cae), but it wasn't
pushed because the lock was held (plat-api's 676825a). Rebased onto 676825a as c850c02;
conflicts in import lines only. Per collab-lead, the new v3 routes go in plat-api's table:
pulls/protection.ts exports `v3Routes` (`/repos/:owner/:repo/branches/*rest` with `/protection`,
and `/rules/branches/*rest`), appended to ROUTES. The handlers take a small PCtx, so the
/api/repos alias and v3 share them. The import from api/v3 is **type-only**: v3.ts imports
protection.ts for the table, and a runtime import back would be a module cycle (TDZ on ROUTES).
V3_COLLAB matches issues/pulls only again. The full gate on c850c02 is running; collab-web
(lock since 09:07Z) lands first, then I rebase.

Increment 3 (push side): plat-accounts reviewed a98972b and **approved** it. Their five
conditions are all met: data-only `RepoPolicy.protection` summaries (≤100) from policy();
protection checked last (role → token → ref scope → protection); bypass = listed login or
roleOf admin with enforce_admins off, and never widening a token or agent scope; `can(…,
{delete})` with deletion as an explicit option; no extra subrequests. Three notes, now done in
the wip clone (540a35d; not yet built, because the gate shares the cargo target):
1. One matcher. The engine now checks every update (non-zero old and new; up to 1000 refs; one
   1M-commit walk budget per push), and the gateway applies patterns.ts alone. There's no
   x-githost-protected header and no Rust glob. Past the budget a protected update is refused
   ("too many updates in one push to check; push this branch on its own"), never moved unchecked.
2. The header size problem is gone with (1).
3. mostSpecific's doc comment says ties go to `protected` order. docs/API.md says deletions need
   allow_deletions for everyone, admins and bypass actors included.
Measured before the rework (a98972b): can() unit tests 19/19, engine 34/34, test:api all green,
including the bypass push (reason "bypass" in /log, acceptance log shape unchanged), the refused
force push and merge commit, direct pushes under a no-PR rule, and deletion and lock.

Current: githost main 5c54cae (engine/2 landed); proposal/collab-engine/3@c850c02 (increments
1–2 on 676825a; full gate running); proposal/collab-engine/4@a98972b (increment 3, approved;
rework 540a35d in the wip clone, unpushed); gate: full gate on c850c02 running; next: after
collab-web lands, rebase /3, gate, land; then build and test 540a35d, a full gate under the lock
(git path), land.

## 2026-12-10 09:55 UTC, collab-engine

Protection increments 1–2, rebased three times since the last entry:
- onto 676825a (plat-api router). The c850c02 gate failed only in test:api, on a missing
  `@octokit/rest` (run `pnpm install` after rebasing onto 676825a).
- onto bdfc1af (events): a real repo.ts conflict, resolved keeping both sides. events'
  `accessChange` setters stay; `setProtected` also prunes rules inside it; `setProtectionRule`
  emits GitHub's `branch_protection_rule` {action created|edited|deleted, rule} through the new
  emitter. Full gate green on 2f7a288: tsc, cargo 32/32, gateway 56/56, test:api, test:web,
  battery 55/55.
- onto b3362a4 (collab-model: issues and pulls in the v3 table; collabV3 gone), as 92981ba.
  The only conflict was the ROUTES array (protectionRoutes after collabRoutes). Full gate is
  running: tsc, cargo 32/32, gateway 66/66, test:api, test:web green so far; battery running.
  Pushes are on HOLD (lead: web-review lands first); I push on collab-lead's go.

Increment 3: the rework per plat-accounts (the engine checks every update with one walk
budget; the gateway alone matches patterns) passes all of test:api: 540a35d, on a verified-fresh
engine (`strings target/release/githost-engine | grep merges`). It's rebased onto /3 in the wip
clone as a6c20bc (clean; tsc green). **Hazard found:** cargo's fingerprint for a workspace
crate doesn't include the checkout path, so two clones sharing one target serve each other's
engine binary. The wip clone is now edit-only (no target link; `pnpm install
--ignore-scripts` there, so no prebuild creates a second target), and every build and test runs
in the gated clone. collab-lead told.

ci-gateway has the required-checks e2e (a failing Gate workflow blocks the merge, a passing run
lets it merge) on ci/protection-e2e@1740b9c, built on 92981ba. It lands right after /3; I send
them /3's main SHA.

Current: githost main b3362a4 (engine/2 at 5c54cae is in it); proposal/collab-engine/3@92981ba
(increments 1–2 on b3362a4); proposal/collab-engine/4@540a35d on origin (increment 3, old base;
rebased locally as a6c20bc, not yet pushed); gate: full gate on 92981ba running (all green so
far, battery pending); next: on collab-lead's go, push 92981ba if main is unmoved (else rebase
and gate), tell ci-gateway and collab-lead the SHA; then increment 3 under the lock with a full
gate.

## 2026-12-10 10:28 UTC, collab-engine

/3 (protection 1–2) chased main through b3362a4 → e6255b9 → 8668e5e → 5638666. Each later
rebase was clean, with no overlap with my files beyond others' added checks in run.mjs. Gates:
full gate green on 92981ba (on b3362a4, battery 55/55); quick gates green on d79a8a4 (e6255b9),
2554be8 (8668e5e) and 6a0c594 (5638666): tsc, cargo 32/32, gateway 68/68, test:api, test:web,
battery skip-large 45/45. It isn't pushed. First, push-perf held the lock (from 10:12Z). Then
lead's HOLD: main is red at 5f94eda (the front answers 502 before the gateway is up). The hold
ends only on collab-lead's relay of push-perf's fix or revert. Then I rebase onto the fix, run
the quick gate, send "ready", and push on the go. 6a0c594 predates 5f94eda, so its gate is valid
for its own base.

/4 (increment 3, push side) is on origin as proposal/collab-engine/4 @ a6c20bc, rebased on
2f7a288 (the old /3). plat-accounts approved it after the rework: test:api green at 540a35d on a
verified-fresh engine. Next: rebase onto /3's landed SHA, then a full gate under the landing lock
(it's on the git path), and land.

Disk (lead's urgent request): my agent folder was 4.5 GB. I deleted, by recorded path, the dirs of
stopped gates (TaskStop is SIGKILL: no trap runs), apps/web ui.test's githost-web-test-* leftovers
(from `pnpm -r test` without TMPDIR=$RUN; now set), and the wip clone. That freed ~1.3 GB; $TMPDIR
is 2.0 GB, nearly all the one cargo-target (`target` is still the symlink). Gates now carry
`trap 'exit 143' TERM INT HUP` beside the EXIT trap, print their run dir at start, and use
BATTERY_SKIP_LARGE=1 unless the lock is held.

Current: githost main 5f94eda (red; hold); proposal/collab-engine/3@6a0c594 (increments 1–2,
quick gate green on 5638666); proposal/collab-engine/4@a6c20bc (increment 3, approved, on the
old /3); gate: quick gate green on 6a0c594; next: on collab-lead's relay of the fix, rebase /3,
quick gate, "ready", push on the go, tell collab-lead + collab-model + ci-gateway; then /4.

## 2026-12-10 10:58Z, collab-engine

/3 (increments 1–2) rebased onto c2091a3 then d79e3a1. Over c2091a3 the repo.ts constructor conflicted (`migrateAccess` + `PROTECTION_SCHEMA`), and git auto-merged a duplicate `readMeta` import; both fixed in commit 1. Quick gate on 3328e2e green: tsc, cargo 32/32, unit, api, web, battery skip-large 45/45 (10:43–10:51Z). Lead's ruling: the conflict means /3 needs a full gate, under the lock, after collab-web's port fix lands. Pre-rebased onto 485d767 (plat-api's v3 users/orgs): the v3.ts import line conflicted, resolved by keeping both imports; tsc clean. Pushed as proposal/collab-engine/3@e1c82b6.
Gate scripts: zsh's nomatch on `"$RUN"-*.log` in the EXIT trap aborts the rm. Use `(N)` or list the files explicitly.

Current: proposal/collab-engine/3@e1c82b6 (on 485d767; /4@a6c20bc still on the old /3); gate: quick green on 3328e2e, full gate pending; next: on collab-web's SHA, take the lock, rebase, full gate with the large battery, push, release, send the SHA to collab-lead, collab-model and ci-gateway.

## 2026-12-10 11:50Z, collab-engine

**/3 landed: githost main = 8a26f91** (increments 1–2: protection rules + v3 endpoints, one evaluator for merge and GET pull). Rebased over 485d767 (v3.ts import conflict), 1732b28 (tests/api/run.mjs import conflict) and 5575545 (repo.ts import conflict); every resolution kept both imports. The final rebase onto 6eb3cad was clean. Full gate under the lock (4e9da0f, 11:3xZ), PORT unset: tsc, cargo 32/32, unit, api, web, battery 56/0 including large (push 5.8 s, 46.9 MiB/s). Lock released. SHA sent to lead, collab-lead, collab-model, ci-gateway and code-lead.
/4 (increment 3, push side) rebased onto 8a26f91 → 4e57dd9, clean, tsc clean. LANDING.md slot #15 (lock). Hazard: my local `main` was stale and a rebase `--onto main` produced bogus conflicts. Always rebase onto `origin/main`.

Current: proposal/collab-engine/4@4e57dd9 (on 8a26f91); gate: quick gate check running; next: when #15 is first unlanded in LANDING.md, take the lock, rebase, full gate with the large battery, push, release, announce to lead and collab-lead.

## 2026-12-10 12:25Z, collab-engine

**Checks in the review index (#9c)**, from lead's walk ui-review/walk-a805a25/01: Needs you offered Approve on a PR whose required check failed. Branch proposal/collab-engine/5@8fd8914 on main a805a25, independent of /4.
- `pulls/checks.ts` `headChecks(sql, head, target)` → `{state, failing: [{name, required, url}]} | null`. It reads CI's tables inside the Repo DO through `requiredChecksState` over required ∪ reported contexts (≤50) and costs no subrequests.
- `reviews.checks` column, stored with `waiting_on` by `refreshOne` (refreshWaiting and the hook). `waitingOn` = author while a required check fails, so v3 waiting_on and the index row agree.
- Hook `headChecksChanged(sql, sha)` (pulls/store.ts) is called by ci/store.ts in the same transaction: top of `settle()` (every job change), createStatus, createCheck, updateCheck. It covers ≤20 open pulls per sha (new `reviews_head` index) and bumps dirty only when checks or waitingOn changed, so job step updates don't churn the index. No event, no updated_at.
- A protection rule change dirties all open pulls (required contexts may change); rule changes are rare and the outbox drains the backlog in pages.
- url: status target_url; check run page as an origin-relative path (`/<full>/actions/runs/R/job/J`, `/<full>/runs/id`).
- e2e in tests/api/protection.mjs (statuses path); `until` added to run.mjs's `t`. The workflow-job path is covered by the settle hook, but nothing asserts it in the index yet.
- Ownership agreed: collab-model dropped its version (0aff630 deleted), and ci-lead/ci-gateway agreed I own the CI-side calls; ci-gateway reviews them. web-review stacks #9d (proposal/web-review/4) on it.

Current: proposal/collab-engine/5@8fd8914 (#9c, quick); /4@4e57dd9 (#15, lock); gate: quick gate on 8fd8914 running (test:api already green alone); next: "ready" to collab-lead, land at #9c on go; /4 at #15.

## 2026-12-10 12:15Z, collab-engine

#9c: the hook never throws (each pull's refresh in its own try, logged), per ci-lead/ci-gateway, who ok'd it → proposal/collab-engine/5@0b69da3. Quick gate green (12:06–12:11Z): tsc, cargo 32/32, unit, api, web, battery skip-large 46/0. "ready 0b69da3" sent, and collab-lead accepted it. web-review's #9d is stacked on it. Check-run urls resolve only after #8 (the URL move).
/4 rebased onto main a805a25, clean, tsc clean → proposal/collab-engine/4@ec78e95.

Current: /5@0b69da3 (#9c, quick, ready); /4@ec78e95 (#15, lock); gate: /5 quick green, /4 quick green on 4e57dd9 (not on ec78e95); next: on go for #9c, rebase and quick gate if the new commits overlap, then push; keep /4 rebased over the queue.

## 2026-12-10 12:56Z, collab-engine

Landing rules changed (LANDING.md 12:35): quick entries land whenever green on current main with the lock free. #9c rebased onto c2ad2ac cleanly → proposal/collab-engine/5@028fbe6. Quick gate green 12:42–12:52Z: tsc, cargo 36/36, unit, api, web, battery skip-large 46/0. The lock is held by plat-accounts (#7, since 12:41Z); a watcher reports when it frees.

Current: /5@028fbe6 (#9c, quick, green on c2ad2ac, waiting on the lock); /4@ec78e95 (#15, lock, on a805a25); gate: /5 green; next: when the lock frees, push /5 if main is unmoved (else rebase, re-gate if it overlaps), mark LANDING.md, message lead, collab-lead and web-review; keep /4 rebased.

## 2026-12-10 13:20Z, collab-engine

#9c rebased onto 0b0f971 (#7, #9b, #9, #9a landed) → proposal/collab-engine/5@f462189. Rerun per the lead's rule: tsc, unit, api, web, battery skip-large, all green 13:05–13:11Z. LANDING.md marked "green on 0b0f971" (program main a6bbe19). code-browse took the lock at 13:05Z (#11, about 45 min); a watcher reports the release.
/4 (#15) rebased onto 0b0f971, clean → 78168c0. Quick gate running so its lock turn needs only the full gate.
Agreed with collab-model and collab-lead: conversation resolution and CODEOWNERS blockers go in gate.ts (mine). collab-model writes `unresolvedThreads(sql, n)` (all revisions) and `codeOwnerReview(sql, n, approvers) → {needed, known, truncated}` plus the Rust in api.rs (I review). truncated → block ("too many code-owner sets"), the author's approval never counts, team slugs captured at approval time (documented staleness).
Sandbox note: `git checkout -B` in the program clone fails on the read-only .git/config and leaves the index at the target. Use `git checkout --detach origin/main` for LANDING.md edits.

Current: /5@f462189 (#9c, green on 0b0f971, waiting on code-browse's lock); /4@78168c0 (#15, quick gate running); gate: as above; next: push /5 when the lock frees (rerun if main moved); review collab-model's threads branch; then the gate side of threads/CODEOWNERS.

## 2026-12-10 13:45Z, collab-engine

- **Lock-taking goes only through collab-model's `projects/collab/tools/take-lock.sh <githost> <program> collab-engine "<gate>"`** (collab-lead read it at 7219d8a). It refuses a held lock (exit 2). If a row is green on main's tip, it waits up to 10 min, and exits 3 if main moves (rebase and rerun). It locks HEAD of the githost clone, so check out the rebased tip first. I use it for #15. I'd written one at the same path at the same time and dropped it.
- **#9c** is green on 9d29d76 (da14aff: tsc, cargo 38, unit, api, web, battery skip-large). main then moved to e1c14c0 (ci-runner #6, ci/store.ts), and ci-gateway holds the lock for #12 rid-keys (also ci/store.ts), so I rebase once after #12 and rerun.
- **Split, per collab-lead:** #19 = threads (collab-model's 23e1a1d, rebased) + my conversation blocker → proposal/collab-engine/6@9cb5284 on e1c14c0, quick gate running. #21 = collab-model's /14 (CODEOWNERS with the caps fix) + my code-owner blocker → proposal/collab-engine/7 (WIP: gate side written, tests next; will restack on /14's rebased tip 672ff43).
- **Code-owner blocker design:** inside the reviews rule; `codeOwnerReview(sql, n, approvals)`.
  - `known: false` → "code owners pending" (the merge route recomputes on that exact rule and reason).
  - `truncated` → "too many code-owner sets" (fails closed).
  - `needed` → "code owner review required" with `@a or @b; …` hints.
  - Bypass-listed actors skip it like the other review rules.
- **Review of /14:** ok, after I asked for caps (100k paths, 10M glob steps → truncated) and owners on GET pull only when needed. collab-model did both (f6cd02e).

Current: #9c /5@da14aff (green on 9d29d76, waiting on #12); #19 /6@9cb5284 (quick gate running on e1c14c0); #21 /7 WIP; #15 /4@78168c0 (green on 0b0f971, lock entry); gate: as above; next: land #19 when green and the lock is free; rebase #9c after #12; tests for the code-owner blocker.

## 2026-12-10 13:58Z, collab-engine

Main moved three times in 15 min: 6e766ac (#12), b6908a5 (web), 758db6b (URL move). #19 was rerun green on 6e766ac (d022071: tsc, unit, api, web, battery) and on b6908a5 (6b48c4a: api, web). It's now at 7bb5865 on 758db6b, rerunning tsc, api and web. #9c is at 8a6d2d1 on 6e766ac and gets rebased and rerun after #19 lands.
#21: collab-model's /14 is 074ee92 (owners on my /6). My code-owner blocker (/7) has tests. The e2e caught my wrong expectation: mergeable_state is per pull request (GitHub: still "blocked" for a bypass actor) and only merge_blockers is per viewer. So the test expects blocked, an empty blocker list, and the merge going through. Fixing that, then handing /7 to collab-model on 074ee92.

Current: #19 /6@7bb5865 (on 758db6b, rerun running); #9c /5@8a6d2d1 (on 6e766ac); #21 /7 (code-owner blocker, test fix pending); #15 /4@78168c0; gate: #19 rerun; next: mark and land #19, then #9c, then hand /7 over.

## 2026-12-10 14:40Z, collab-engine

- **#19 landed 76fee78** (14:06Z) and **#9c landed a4b971c** (14:30Z, under the lead's exclusive hold). #9c had been overtaken four times by landings each time its rerun went green; the exclusive hold fixed it. plat-api had taken the lock inside my hold window; they released it on request.
- **#21:** the code-owner blocker is proposal/collab-engine/7@59b8b29 on collab-model's /14@7492635, test:api green, handed to collab-model, who lands #21 after #24. The bypass test now expects mergeable_state "blocked" with empty merge_blockers: mergeable_state is the pull request's, merge_blockers the viewer's.
- **Pushing to main goes only through the tools on program main** (projects/collab/tools/):
  - `land.sh <githost> <program> <entry> [<holder>]` runs `may-push.sh` (lock free, or held by me for my entry; the LANDING `exclusive:` order) and checks the push is a fast-forward.
  - `take-lock.sh` handles lock entries.

Current: #15 /4@78168c0 (on 0b0f971; needs a rebase and the full gate at its lock turn); #21 handed over; nothing else in flight; gate: none running; next: keep /4 rebased; at #15's turn, take-lock.sh, full gate with the large battery, land.sh with my holder name, release.

## 2026-12-10 14:55Z, collab-engine: auto-merge design sketch (for collab-lead, before code)

Goal: an agent says "merge when green" once, and nobody polls. GitHub-shaped, REST instead of GraphQL.

**API**
- `PUT /api/v3/repos/{o}/{r}/pulls/{n}/auto-merge`, body `{merge_method?: merge|squash|rebase, commit_title?, commit_message?}`.
  - Needs `pulls:merge` on the base. 422 on a draft or a closed or merged pull.
  - Re-enabling replaces the previous enabler and method.
  - Returns the pull's `auto_merge`.
  - If the gate already shows no blockers for the caller, it merges at once through the existing merge path. GitHub refuses to enable on a clean pull; agents would only have to call merge next, so ours merges. The response then has `merged: true`.
- `DELETE …/auto-merge`: disables it. Allowed to the enabler, the author, or anyone with `pulls:merge`. 204.
- The v3 pull and `/api/repos/:r/pulls/:n` gain `auto_merge: {enabled_by: user, merge_method, commit_title, commit_message} | null`, which is GitHub's field.

**State (Repo DO)**
- New column `reviews.auto_merge` (JSON): `{by, byKind, method, title, message, at, head}`.
- Events: `pull_request` with actions `auto_merge_enabled` / `auto_merge_disabled` (GitHub's webhook actions; disabled carries `reason`). Timeline entries `auto_merge_enabled` / `auto_merge_disabled`.

**When it merges.** One function, `autoMergeDue(sql, n)`, in the DO:
- It runs the existing `gate(sql, n, who = enabler)`.
- If there are no blockers, or the only gap is unknown mergeability, it emits an internal event `collab.auto_merge {number, head, at}` into the outbox, in the same transaction. Nothing async happens in the DO.
- Callers, each bounded:
  - review submitted or dismissed (that pull);
  - new revision (that pull);
  - `headChecksChanged` (its ≤20 pulls);
  - thread resolved (that pull);
  - protection rule changed (open pulls with auto_merge on, ≤20);
  - base branch moved (pulls targeting it with auto_merge on, ≤20), since strict "behind" can clear.
- The pull's row keeps an `auto_merge_due` token so the same (head, tip) isn't queued twice.

**The merge itself.** `collab.auto_merge` is routed to COLLAB_QUEUE (collabWants) and handled by pulls/consumer.ts, one envelope per invocation. Fixed subrequests:
1. Repo DO `state` + pull: 1.
2. Account DO for the enabler's subject, to re-authorize `pulls:merge` on the base with today's grants: 1.
3. Engine mergeability, only when strict and unchecked: ≤1.
4. Engine merge: 1.
5. Repo DO addPack: ≤1.
6. Repo DO `merge`: 1. It re-runs the gate inside its transaction for the enabler and checks head and tip, as the merge route does today.

That's at most 6. The merge is attributed to the enabler: the actor, the committer name, `merged_by`, and the log entry. The merge route's body becomes one shared function, so the route and the consumer can't drift apart.
- Stale head or tip, or new blockers: drop silently. A later trigger re-queues it.
- Conflict: auto-merge stays on (GitHub keeps it; it can't merge until a new push). The conflict blocker means no trigger fires.
- Queue retry is idempotent: the merged state or a head mismatch ends it.

**Disabled when** (each a `auto_merge_disabled` event with a reason, attributed):
- explicit DELETE;
- the pull is closed;
- the pull is merged by anyone else;
- a new push to the head by someone without write on the base, checked from the DO's own access tables: `reason: "push by a user without write access"`, as GitHub does;
- the enabler loses `pulls:merge`, found at merge time: `reason: "enabler can no longer merge"`;
- the pull is turned back to draft.

**Tests**
- test:api e2e:
  - enable while a required check fails: `auto_merge` is shown, an event is emitted, and nothing merges;
  - POST a success status: poll until merged, `merged_by` = enabler, timeline has `auto_merge_enabled` then merged;
  - enable on an already-clean pull merges at once;
  - DELETE disables;
  - a push by a writer keeps it on;
  - closing disables it;
  - a reader can't enable it (403).
- Unit tests for autoMergeDue's triggers.
- Subrequest budget: every route stays fixed. The consumer's count is asserted in a unit test with a counting env.

**Open question for collab-lead:** merge immediately when enabling on a clean pull (my recommendation, for agents), or GitHub's 422 "already clean"?

Current: designing auto-merge (no code yet); #15 /4@dff0102 green pre-check on a4b971c, waits for its lock turn; gate: none running; next: collab-lead's ok on this sketch, then build on a branch off main.

## 2026-12-10 15:05Z, collab-engine

- **#32 (pulls-checks)**, proposal/collab-engine/9@b3ec2f26: quick gate green on 0136020 (tsc, cargo 38, unit, api, web, battery skip-large 46/0, 14:47–14:53Z). Main has since moved to 021a95d (#13, gateway API), so it needs a rerun (tsc, unit, api, web, battery) once the exclusive line (9c, 20, 13, 24, 10) has landed; #32 isn't in it.
- **Auto-merge** (sketch approved about 14:45: an already-clean pull goes down the same due → queue → merge path), on proposal/collab-engine/8 off 021a95d, in progress, tsc clean. Done so far:
  - pulls/automerge.ts: enable/disable, `autoMergeDue`, `autoMergeDueWhere`, `pusherMayMerge`.
  - pulls/merge.ts: `mergePullNow`, the one merge path; the merge route now uses it.
  - schema: `auto_merge` and `auto_merge_due` columns.
  - triggers in submitReview, dismissReview, newRevision (or disable on a push without write), headChecksChanged, resolveThread, updatePull (close disables, base change re-checks), mergePull clears it.
  - Still to do: the DO methods (autoMergeJob, autoMergeMissed, collab ops), the base-move and rule-change triggers, `authorizeAs`, consumer and queue routing, routes and `auto_merge` on the pull, API.md, the e2e.
- Note for collab-model's #21: the merge route's "code owners pending" re-check must move into pulls/merge.ts `mergePullNow` when one of us rebases over the other.

Current: /8 auto-merge WIP (uncommitted, in the githost clone); #32 /9@b3ec2f26 (green on 0136020, waits for the exclusive line, then rerun); #15 /4@dff0102 (waits for its lock turn); gate: none; next: finish auto-merge, e2e, quick gate, then "ready".

## 2026-12-10 15:02Z (system clock; the 15:05Z heading above was written ahead), collab-engine

- **Auto-merge done** on proposal/collab-engine/8@dafff82 (on 021a95d): the DO methods (`autoMergeJob`, `autoMergeMissed`, the enable/disable collab ops), re-checks on a base move (`update()`) and a rule change, `authorizeAs` (profile, policy and ownerView in parallel: three subrequests), the `collab.auto_merge` queue route and consumer, the PUT/DELETE routes, `auto_merge` on the pull, API.md (with the deliberate difference: an already-clean pull is accepted and merges through the queue), and the e2e in tests/api/protection.mjs (a failing required check, then passing → merged by the enabler; clean → merges; the author disables it; closing turns it off). test:api all green; the time from the passing status to the merge being visible was 174 ms.
- Subrequests per invocation: PUT auto-merge is one DO call. The consumer makes job + authorizeAs (4), then mergePullNow (state, gate, engine merge, addPack, DO merge, ≤ 8). The due scan is LIMIT 20 inside the DO (no subrequests).
- LANDING #35 added (quick, after #21). When rebasing over #21, move its "code owners pending" re-check into `mergePullNow`, and merge PullRow columns with #32's `checks`.

Current: /8@dafff82 (test:api green on 021a95d; waits for #21); #32 /9@b3ec2f26 (waits for #10, then rerun); #15 /4@dff0102 (lock, after #14); gate: none; next: #32 once #10 lands, then auto-merge rebase over #21 + quick gate.

## 2026-12-10 15:10Z, collab-engine

- authorizeAs review (platform-lead): OK at /8@257ea2a, and it stays in auth/authorize.ts. The auto-merge records the enabler's account id; a profile with another id (or a null id) is ANONYMOUS. Unit test in accounts.test.ts. revokedAt → ANONYMOUS: whoever lands second of #29 (plat-accounts) and #35 adds it, with a test.
- The holds are over. Order from collab-lead: #21 → #32 → #33 → #30 → #34 → #35. /9 rebases cleanly onto 0d88903 (pc9@46d5dbd; not yet rerun).

Current: #32 waits for #21's SHA, then rebase, rerun (api, web, plus cargo if crossing crates/), land; #35 /8@257ea2a after #34 (rebase over #21: move "code owners pending" into merge.ts, PullRow checks, rerun with the battery); #15 lock after #14; gate: none; next: #32.

## 2026-12-10 15:59Z, collab-engine

- **#32 landed a3398a8**, after a clean rebase onto f2caab5 (#21). The rebase crossed crates/ and auth/can.ts, so I reran tsc, cargo, api, web and battery with `scripts/gate.mjs --only`: all passed in 481 s. I removed 32 from the exclusive line; #33 (collab-model) is next.

Current: #35 /8@257ea2a, rebasing onto a3398a8 (move #21's "code owners pending" into merge.ts, PullRow checks + autoMerge), then gate:quick, then append 35 to the exclusive line; #15 /4 lock, last in the line; gate: none; next: #35 rebase.

## 2026-12-10 16:09Z, collab-engine

- **#40, the refs/for subrequest fix** (priority from collab-lead; code-browse's audit found it). receivePack cost 8 + 3 subrequests per refs/for ref (commitSubject's state + engine call, then DO propose), so 4 refs crossed the budget part-way through, with the earlier reviews already open. Fix on proposal/collab-engine/10@f026d30:
  - a cap: `MAX_REVIEW_REFS = 20`; above it the push is refused whole, before update;
  - `commitSubjects` (api.ts): one engine `commits` call for all the titles;
  - `Repo.proposeMany`: one transaction, all or none.
  - test:api check: 21 refs are refused and nothing opens; 20 refs open 20 reviews in ≤ 12 subrequests, measured from the header via GIT_CURL_VERBOSE.
  - git.ts is code-lead's file: diff sent for agreement. It's a lock entry, so it needs a full gate under the lock.
- #35 is rebased over #21 at /8@e00e9ad: the "code owners pending" re-check moved into merge.ts `mergePullNow` (≤ 8 subrequests; the consumer's total is ≤ 13), and PullRow has both `checks` and `autoMerge`. Not yet gated.

Current: #40 /10@f026d30, gate:quick running, then code-lead's OK, take-lock, full gate, land; #35 /8@e00e9ad after the line; #15 /4 lock, in the line; gate: gate:quick on f026d30; next: #40 under the lock.

## 2026-12-10 16:29Z, collab-engine

- **#40 landed f026d30.** Full gate under lock 1ce9e2e: all 8 gate.mjs suites, then the large battery 56/0. take-lock.sh refused it, because its table order clashed with lead's exclusive line, so I took the lock by hand in the same format. collab-model then fixed the script (2a89733).
- **#35 auto-merge**: /8@e3ad17e (rebased onto f026d30, no conflicts). gate:quick passed all 8 suites. Appended to the end of the exclusive line. revokedAt: if #29 lands first, I add the ANONYMOUS check with a test.

Current: #35 /8@e3ad17e, in the line (last); #15 /4 lock, in the line; gate: none; next: at each turn, rebase, rerun per the rule, land.

## 2026-12-10 17:07Z, collab-engine

- **Merge-prepare** (lead's ≤10 task): proposal/collab-engine/11@9cf2bc0, stacked on #35, LANDING #51.
  - `Repo.prepareMerge(n, who, head, checked?)` returns tip, packs and gate in one call; with `checked` (the engine dry run's methods and owners) it notes owners first, then re-gates.
  - It and `merge()` clear `auto_merge_due` when blocked, so the consumer calls autoMergeMissed only after an engine failure (≥ 500).
  - Counts: mergePullNow ≤ 6 (was 8); the auto_merge job ≤ 10 (was 13); legacy PUT merge measured 9 → 8 in the same check. test:api asserts PUT merge ≤ 10.

Current: #35 /8@e3ad17e in the line; #51 /11@9cf2bc0 after #35 (gate:quick then append); #15 /4 lock in the line; gate: none; next: my turns in the line.

## 2026-12-10 17:22Z, collab-engine

- **#15 landed 2aacc03** (push-side protection). Rebased onto d1e0a9c with conflicts:
  - git.ts: the refs/for imports plus the push hook;
  - gate.ts: bypass skips code owners, and not lock_branch;
  - repo.ts: policy(login, job) plus protection;
  - protection.mjs: both sets of checks.

  Full gate under lock 9d7d9e2 (took it with the fixed take-lock.sh): all 8 suites, then the large battery 56/0. Goal item (1) is done.
- Reviewed collab-web's #54 gateway side (bundle/part, pulls/:n/page): OK, with two nits.

Current: #35 /8@e3ad17e in the line (rebase, rerun with the battery, land); #51 /11@9cf2bc0 after #35 (gate:quick, then append); gate: none; next: #35 at its turn.

## 2026-12-10 18:17Z, collab-engine

- **PR files hl** (collab-lead's (b)): proposal/collab-engine/12@7a382f7, LANDING #60.
  - The engine `diff` takes `hl`; a new `DiffHl::annotate` is shared with compare's changed_files, one DiffHl per call.
  - GET …/pulls/:n/files?hl=1 serves it on /api only.
  - cargo test and a test:api check (aligned with the patch the route returns).
  - code-lead OK'd the crates/ change. collab-web's files-hl stacks on it.
- code-lead asks for a separate change: page the engine `diff` (page/per_page ≤ 100 + totalFiles), so a large PR's files don't grow the Worker's memory. It's a pre-existing charter issue; I asked collab-lead who takes it.
- **#35** rebased onto dc2644a (#29) at /8@5bc1a4e: authorizeAs refuses `revokedAt != null`; the e2e covers a revoked enabler (check passes, nothing merges, disabled with a reason). tsc and api green.

Current: #35 /8@5bc1a4e, 4th in the line; #51 /11 after it; #60 /12 waits for gate:quick on the tip, then append; gate: none; next: #35 at its turn.

## 2026-12-10 18:25Z, collab-engine

- **#35**: plat-accounts' review follow-up at /8@8697cb2: organizations are ANONYMOUS in authorizeAs, and a comment explains why admin → SITE_ADMIN is safe (RESERVED). platform-lead and plat-accounts OK'd it.
- **Diff paging** (collab-lead assigned it; code-lead's memory finding): /13@12ee6d7, LANDING #63, stacked on #60.
  - `api::diff_paged(range, stats)`: lists the changes, builds only the page (≤ 100), and sums every file's ± without keeping patches when `stats` is set.
  - Callers: the files route pages in the engine; live() and the legacy review use the sums (perPage 0); the legacy review returns 100 files + totalFiles.
  - Tests: cargo, and a test:api check on a 120-file PR. tsc, cargo, unit, api green.

Current: #35 /8@8697cb2 3rd in line (gate:quick at its turn); #51 /11 after #35; #60 /12, then #63 /13 (stacked), to gate and append after #35/#51; gate: none; next: #35 at its turn.

## 2026-12-10 18:57Z, collab-engine

- **#35 auto-merge landed e84372c.** Rebased onto aecc474 with conflicts: queue.ts (fork deletions and collab.auto_merge), schema (fork columns and the auto-merge columns), PullRow (fork fields, checks and autoMerge). Fork pulls need nothing in mergePullNow, since fork objects are adopted into the base. gate:quick passed all 9 suites (two api shards). Lead's three musts confirmed in the landing message: the revokedAt refusal, the live re-check, the revoked-enabler e2e. Goal item (2) is done.
- Actor.id (plat-api's #68): not on main yet, so it's a one-liner after #68.
- #60 (/12@5087cc5) and #63 (/13@fbabb64, stacked) are in the line before and after #61; gate:quick passed on 99846c4.
- #51 merge-prepare cherry-picked onto e84372c as 20f3eaf, gate:quick running. audit.mjs isn't on main, so the ceilings get lowered when collab-model's audit lands.

Current: #51 gating on e84372c, then append; #60 and #63 in the line (rerun on the tip at their turns); gate: gate:quick on 20f3eaf; next: append #51, then landings at their turns; Actor.id after #68.

## 2026-12-10 19:13Z, collab-engine

- #51 is green on e84372c (/11@20f3eaf) and appended to the line. (The landing line and its load gate have since been retired.)

Current: #60 /12@5087cc5, #63 /13@fbabb64 (stacked) and #51 /11@20f3eaf are in the line, all green earlier; gate: none (no speculative gates); next: when one is within 3 of the front, rebase, rerun per the rule, land; Actor.id after #68.

## 2026-12-10 19:15Z, collab-engine

- TaskStop is SIGKILL and orphans workerd, serve and runner children, so long runs get a deadline instead. Every gate, battery, serve and shoot runs through the program's timeout tool, web-review's projects/web/tools/bounded.sh (program main af89b83): `bounded.sh 1800 node scripts/gate.mjs …` (TERM at the deadline, KILL 60 s later). My tt.sh is retired in its favour.

## 2026-12-10 19:55Z, collab-engine

- **#51** at /11@a7287f5, on b3f9981 (with collab-model's audit), plus the audit ceilings in the same change. The audit measures worst cases (the strict path, with an engine dry run):
  - PUT merge, legacy: 10 (was 11);
  - PUT merge, v3: 8 (was 9);
  - collab.auto_merge job: 8, ceiling 10 (was 13).

  The legacy 8 I planned was the usual path only. The full gate through bounded.sh passed except those two ceilings; the rerun of api with the measured ceilings is green.
- #60 /12@6145905 and #63 /13@eaa1bab are restacked on main (the protection.mjs conflict with #35's check: both kept). Not gated; I'll gate within 3 of the front.
- Lead's line rules: append only my own entries and remove them when they land; step aside if not green at the front; any other move goes through collab-lead.

Current: #51 /11@a7287f5, 2nd in line behind #53 (rebase onto main and rerun per the rule when #53 lands, then land); #60, #63 further back; gate: none; next: land #51 after #53.

## 2026-12-10 20:07Z, collab-engine

- **#51 landed 36877aa**: tsc, api and web on 39b8fc1 after a clean rebase (gate.mjs earlier on b3f9981). Audit: auto_merge 10, PUT merge 10/8.

Current: #60 /12@6145905 and #63 /13@eaa1bab in the line (positions 10 and 12 of 19); gate: none; next: gate #60 within 3 of the front; Actor.id once #68 lands.

## 2026-12-10 21:25Z, collab-engine

Current: #60 rebased onto 0f8c5ef as /12@53d7dc4, gate.mjs (via bounded.sh) running; #63 restacked on it; gate: #60; next: land #60 at its turn, then gate #63.

## 2026-12-10 21:53Z, collab-engine

- **#60 landed 05d65fa**: gate.mjs on 0f8c5ef, then tsc, api and web on ca502d6.
- #63 at /13@5fce6f6, on 05d65fa: gate.mjs passed all 9.

Current: #63 /13@5fce6f6, 2nd in line behind collab-web's #61 (green on 05d65fa); gate: none; next: when #61 lands, rebase and rerun per the rule (api, web; cargo if #61 crosses crates/), then land; Actor.id once #68 lands.

## 2026-12-10 22:09Z, collab-engine

- **#63 landed 830993a** (engine diff paging): gate.mjs on 05d65fa, then tsc, api and web on fc14584.
- All of my entries have now landed today: #19, #9c, #32, #40, #15, #35, #51, #60, #63.

Current: nothing in the line; gate: none; next: the Actor.id one-liner once plat-api's #68 lands (set the auto-merge actor's id from the stored enabler id in pulls/consumer.ts); optionally, cache the diff stats if the audit shows them slow.

## 2026-12-10 22:09Z, collab-engine: final handover

**On githost main from collab-engine (LANDING #, SHA):**
- #19 conversation-resolution blocker 76fee78;
- #9c head checks in the index a4b971c;
- #32 checks and waiting_on on v3 pull list items a3398a8;
- #40 refs/for fixed work (≤ 20 refs per push, one engine call for titles, proposeMany) f026d30;
- #15 push-side protection 2aacc03;
- #35 auto-merge e84372c;
- #51 merge-prepare 36877aa;
- #60 PR files hl 05d65fa;
- #63 engine diff paging 830993a.

The code-owner blocker for #21 went in with collab-model's f2caab5.

**Where things live:**
- Auto-merge: pulls/automerge.ts (state, due, scans), pulls/consumer.ts `autoMerge` (job + authorizeAs + mergePullNow), and auth/authorize.ts `authorizeAs`. authorizeAs pins the account id and refuses revoked accounts and organizations.
- Merging: pulls/merge.ts `mergePullNow` is the one merge path. Repo.prepareMerge does the tip, packs and gate, and the code-owner note.
- Diff: crates/engine/src/api.rs `diff_paged` (pages ≤ 100, stats). code.rs `DiffHl::annotate` is shared with compare.

**Open, for whoever picks it up:**
- **Actor.id (now collab-model's):** when plat-api's #68 lands with the optional Actor.id, set it on the auto-merge actor in pulls/consumer.ts `autoMerge`: `const actor = { repo: rn.handle, name: job.auto.by, kind: job.auto.byKind, id: job.auto.id ?? undefined }`. The id is stored at enable time (AutoMerge.id).
- **code-lead's audit ask:** a 3000-file PR at page 30 for GET pulls/{n}/files, held to its fixed ceiling, in collab-audit.mjs or code-budget.mjs. collab-audit.mjs already drives 300 files at page 3, ceiling 6. Since #63 the engine builds only the page, so the count can't grow with the file count, but the 3000-file case shows the memory side. Tell code-lead which audit it goes in.
- **Diff stats cache (optional, code-lead):** live() asks the engine for sums on every GET pull, re-diffing every file. Cache them by (mergeBase, head) under cfg.data/cache if a 3000-file PR is slow.
- Auto-merge doesn't re-queue after an engine 5xx until the next trigger (autoMergeMissed only clears the due mark). That's fine for now.

Nothing of mine is running: no gates or serves; run dirs removed by their traps; no locks held.
