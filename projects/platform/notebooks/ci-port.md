# The ci aspect in Repo (plat-actors)

## Checks and statuses (2026-12-14, plat-actors/ci-checks-1)

**What's built:**
- Check runs: `POST/GET/PATCH /ci/checks`.
- Commit statuses: `POST /ci/statuses/:oid`.
- Reads at a commit: its checks, its statuses, and the combined status.
- CiClient, with 6 contract fixtures replayed against both the Domain and the client.

**How it decides:**
- **The newest per name or context counts.** `ci_check_latest` and `ci_status_latest` keep that
  row with a rank: 0 failing, 1 pending, 2 passing.
- **The merge gate's read, `CiSql.checkStates(sql, head, required)`,** goes by key:
  - each required context is read directly, taking the worse of its check and its status;
  - a context nothing reported is pending;
  - then up to 50 other failing contexts.
  - So the gate's read is bounded however many checks a commit has.
- **Rights:**
  - Statuses use `checks:read` and `checks:write`, since tokens have no statuses permission yet.
  - Only a check run's creator updates it, and its name and head never change.
  - A commit takes at most 1000 statuses per context.
  - A public repository's reader who isn't a writer gets 403 with a hint.

**Wiring:** each write calls MergeQueueOps.checksChanged in its transaction (collab-port's /6),
which calls MergeOps.checksChanged.

**Next, after the merge path:**
- runs, workflows, dispatch and the runner side;
- web's CI reads (platform-lead's order).
