# ci: status

Workflows run end to end by workflow_dispatch on githost main at b15cba6 (2026-12-09, ci-lead): runner + parser + gateway side, logs in R2, checks/statuses API, requiredChecksState for collab. Next: push/PR triggering (ci/trigger, green on a local merge, lands as soon as plat-events is on main: milestone 3), Actions tab (ci-gateway), artifacts and step summaries (ci-runner).

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
