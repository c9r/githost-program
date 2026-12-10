# collab: engine notebook (merge, squash, rebase)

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

**Landed** on githost main as **4f3bf18** ("Merge reviews by method: merge, squash or rebase").

**Checked on 4f3bf18:** `cargo test -p githost-engine` 5/5; gateway typecheck clean; test:api
all passed; test:web all passed; **full battery 55/55** (started 04:45:41 UTC, after the
04:39–04:44 window when dirs were deleted). Timings from that run: large push 283 MB in 87 s;
full clone 13.8 s; import of the 283 MB bundle in 5 parts, 205 s.

**How it got there.**
- On 3240143 the battery was 45/48. All 3 failures were ENOSPC while generating the large repo:
  the machine disk had 553 MiB free. collab-lead allowed landing; the commit body says so.
- main moved twice during landing (web-only changes). After the first move (b69c791) I rebased
  and re-ran test:api and test:web. One test:api run failed only because its server couldn't
  start (probably a port clash), and it passed on a fresh port. After the second move (65f5735,
  search landmark labels) I rebased and pushed without re-running them; the full battery above
  ran on the result.
- A battery on 4f3bf18 that overlapped the deletion window failed with "spawn git ENOENT" and bad
  objects; I stopped it and ran again.

**Practice:** pick a fresh high port per run; after each run, delete my own `battery-*`,
`githost-api-*` and `githost-web-*` dirs in the shared `$TMPDIR`, identified by the port in
their serve.log.

**Possible follow-ups:** per-method mergeability on the review/PR page (rebase can conflict where
merge doesn't); a dry-run endpoint that lists the commits a rebase would replay.
