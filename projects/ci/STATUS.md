# ci: status

Workflows run end to end by workflow_dispatch on githost main (runner b15cba6; queued dispatch 0a36366) (2026-12-09, ci-lead). Landing now on main 6177a10 (accounts): Actions tab (ci-gateway, full gate green on b9b3dcc, quick gate running), then artifacts + step summaries (ci-runner, 2e3c02f, full gate next); then CI R2 keys → r<id>; push/PR triggering (ci/trigger) waits for plat-events on main: milestone 3.

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
