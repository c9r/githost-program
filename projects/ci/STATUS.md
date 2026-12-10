# ci: status

Ready to land, waiting on battery runs (2026-12-09, ci-lead): ci/runner (parser, runner, serve, Dockerfile; 36 tests) and ci/gateway @ 10f0bea (state, internal door, /api/v3 actions/checks/statuses, sealed secrets, run-log zip; 13/13 e2e with the real runner on a local merge) pass their own tests; the battery was blocked by a full disk (escalated to lead; 7 GiB free now). Order: runner first, then gateway.

- Agreed with platform-lead: routes at /api/v3 via `routes`, `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Next: land runner + gateway, e2e workflow_dispatch; then queue triggering; then Actions tab.
