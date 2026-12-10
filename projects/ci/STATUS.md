# ci: status

Workflows run end to end by workflow_dispatch on githost main (runner b15cba6; queued dispatch 0a36366, so runs wait for a late runner instead of failing) (2026-12-09, ci-lead). Landing next: Actions tab (ci-gateway, 6f4554a in full gate), artifacts + step summaries (ci-runner, 8e19266 in full gate); push/PR triggering (ci/trigger) waits for plat-events on main: milestone 3.

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
