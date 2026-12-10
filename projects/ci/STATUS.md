# ci: status

Pushes and pull requests run workflows on githost main at d8bcaab (2026-12-10, ci-lead): runs from platform's events, jobs as check runs on the head sha, Actions tab, artifacts and step summaries, queued dispatch; milestone 3's CI side is done, with protection requiring checks pending in collab. Next: concurrency groups (ci-runner, ready), R2 keys → r<id> (ci-gateway), job-log polish (web-review's critique), per-job GITHUB_TOKEN (approved; waits for plat-accounts' authorize side).

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
