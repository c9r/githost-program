# Repo port: commits, protection, repo client (plat-actors)

Status as of 2026-12-15, plat-actors. CI is in ci-port.md; the deleted-repository window is in
undo.md.

## Landed on project/platform

- **POST /commits (commitFiles)**, in the Repo DO.
  - **How it builds a commit:**
    - `commit.wasm` builds the commit. It does no delta search, so it fits the DO.
    - The engine's `dirs` action, on a code grant, reads the directories the edits touch (at most 64, the engine's MAX_DIRS).
    - `putPack`, on a push grant, stores the pack. The engine is R2's one writer of packs.
  - **The transaction:** ref CAS, pack insert, settle and the `refs.pushed` event happen in one transaction.
  - **Conflicts:** a stale `base` or `expect` is 409.
  - **Retries:** a lost race retries 3 times, and each losing pack goes to pack_garbage.
  - **Crashes:** a crash between put and commit is covered by the receive's expiry.
  - **Size:** contents are capped at 1 MiB. Rewritten trees aren't capped here; the engine's `dirs` answer bounds them.
  - **Subrequests:** at most 9.
  - **Fixtures:** stranger 403, no edits 422, missing branch 404.
  - **Owed:**
    - `JobsOps.noteInsert` after the pack insert, once plat-pack/37 lands, so an API commit marks a repack.
    - Push hooks, once Repo registers hooks.

## Proposed (waiting on platform-lead)

- **protection-1.** GET /protection and GET, PUT, DELETE /protection/:pattern (settings:write).
  - **Pattern:** travels as one encoded segment.
  - **Bypass teams:** the write names them by slug. Repo resolves the slugs to the owner org's ids with one Tenant `teamIds` call, made only when the rule names teams.
  - **Events:** each write records `protection.created`, `protection.edited` or `protection.deleted`. The payload is only `{pattern}`; readers GET the rule.
  - **Redo:** each write also queues `protection/changed`, which works in pages:
    - first the open pulls, 50 a step, into merge/compute when the pattern covers their base;
    - then the merge queues, 5 bases a step, into MergeQueueOps.ruleChanged.
  - **Why a paged redo:** can(), pushes and the merge gate read rules live. Only what was computed under the old rule needs redoing (code owners, auto-merge, built queue groups).
- **repo-client-1.** RepoClient edit, remove and restore.
  - **Front access:** the root routes accept a front on its caller's seal, and they now enforce their accepts lists, which routeRoot never did.
  - **Rename:** PATCH's rename claims the name in D1's directory first, through the directory port's `rename` (packages/directory renameRepo). A taken name is 422. Before this, nothing updated D1 on a rename.

## Gaps known

- **plat-web's open asks** (apps/web/src/lib/gaps.ts):
  - Repo.View: whether the viewer holds a direct role;
  - Repo.View: `record` and plan warnings;
  - CI commit states and check runs per commit;
  - releases by tag names;
  - topics, which Repo.Val doesn't have.
- **CI:** runs, workflows, jobs and logs (ci-port.md).
- **Not started:** hooks registration, webhooks, provenance.
