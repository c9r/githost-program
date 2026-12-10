# ci: status

Gateway side on githost main at d0f4db0 (2026-12-09, ci-lead): state, runner door, /api/v3 Actions + checks/statuses API, R2 logs, sealed secrets, requiredChecksState; battery 55/55, test:api and test:web green. Next: ci/runner rebasing to land (then workflow_dispatch works end to end), ci-gateway building queue triggering on ci/trigger.

- Agreed with platform-lead: routes at /api/v3 via `routes`, `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Next: land runner + gateway, e2e workflow_dispatch; then queue triggering; then Actions tab.
