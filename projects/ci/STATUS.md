# ci: status

Workflows run end to end by workflow_dispatch on githost main, with the Actions tab (bac9b79), queued dispatch (90b51de) and the runner (7ba5904) (2026-12-10, ci-lead). Landing next as one stack (ci/combined c6867b2 on 676825a, gating): Actions polish + artifacts/step summaries + the push/PR trigger consumer. Then R2 keys → r<id> (before repo DELETE), job-log polish (web-review), concurrency groups; push→run e2e when plat-events2 lands: milestone 3.

- Agreed with platform: routes at /api/v3 (plat-api mounts ci's `routes`), `ci` downstream queue (push, pull_request) consumed by apps/gateway/src/ci/consumer.ts; plat-accounts' owner/name change lands before our next branches.
- Agreed with collab-lead: protection calls `requiredChecksState(sql, headSha, contexts)` in the Repo DO; we emit check_run/check_suite with head sha.
- Landing record: notebooks/landing.md.
