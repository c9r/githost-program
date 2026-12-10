# ci: status

Building, nothing on githost main yet (2026-12-09, ci-lead): ci-gateway's gateway side is first-cut complete on githost `ci/gateway` @ 0aeae6a (reviewed by ci-lead: hooks minimal, internal door bounded) and is adding sealed-box secrets before landing; ci-runner's runner and parser are on `ci/runner` @ 6d5c228 with e2e tests against a fake gateway, service and serve integration in progress.

- Agreed with platform-lead: routes at /api/v3 via `routes`, `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Next: land runner + gateway, e2e workflow_dispatch; then queue triggering; then Actions tab.
