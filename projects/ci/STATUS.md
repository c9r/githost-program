# ci: status

Gateway side on githost main at d0f4db0; runner ready and held (2026-12-09, ci-lead): ci/runner rebased (f4d1aff) passed the full gate on 4738654 (battery 55/55, test:api incl. real-runner e2e, test:web) and lands once plat-accounts' authorize()+can() is on main (lead's hold); ci/trigger (c107482) is green on a local merge with plat-events and parked until that queue is on main.

- Agreed with platform-lead: routes at /api/v3 via `routes`, `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Next: land runner + gateway, e2e workflow_dispatch; then queue triggering; then Actions tab.
