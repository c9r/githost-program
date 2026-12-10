# ci: status

Every item of CI's goal is on githost main as of 4ad7feb9 (2026-12-10, ci-lead): pushes and PRs run `.github/workflows` in the documented subset from platform's events; jobs run in the native runner (Container in production); live and stored logs in R2 under r<id>; GitHub-shaped checks/statuses that collab's PRs and branch protection consume (pinned by e2e); re-run and cancel; the Actions tab; artifacts, summaries, concurrency, fork-PR safety, failure notifications, since 4ad7feb9 a per-job GITHUB_TOKEN, and since c46f1075 fork-run approval (live permission check) with a real fork-PR e2e, since 5c2088ad repository variables and hashFiles(), and since 05fef510 actions/cache (scoped, no cache poisoning). Since 8a736c3 every CI route is held to a fixed subrequest ceiling at its worst case in test:api. Round 2 (ci-runner only): landed f1182fc1 releases-flake fix (tests); queued #77 conditional requests + measured consumer.

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
