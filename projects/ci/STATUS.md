# ci: status

Milestone 3 holds on githost main at 8c2c22f (2026-12-10, ci-lead): a push or PR runs its workflows from platform's events, jobs are check runs on the head, the PR shows them, and branch protection requires them (pinned by a test:api e2e with the real runner); plus Actions tab, artifacts, step summaries, concurrency groups, queued dispatch, and since 5013d7a fork-PR safety (no secrets) and failure notifications. Queued in LANDING.md: #12 R2 keys → r<id> (ci-gateway, lock, next), #14 per-job GITHUB_TOKEN (ci-runner, lock), #18 job-log polish (ci-gateway, quick, after #8).

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
