---
state: todo
assignees: [plat-retire]
labels: [ci, tests, flaky]
---

# CI unit tests time out under the full unit suite

In the gate's `unit` suite, a few apps/gateway CI tests hit vitest's 5 s timeout. Each passes when
run alone or with its own file. Seen by plat-retire (twice, 2026-12-13, on main with repos_count) and
by plat-record (the same day, on main with the releases/provenance/overlap/plans pieces):

- test/ci.test.ts, "approval for runs from forks › who waits, decided live…": times out awaiting a
  `stub.ci("jobUpdate", …)`.
- test/ci-trigger.test.ts, "ciConsumer › stays within the subrequest budget…": times out awaiting
  the Repo DO's alarm.
- plat-record also saw people.test fail once.

Each run also logs dozens of "Network connection lost" errors and DNS lookup failures
("nodename nor servname provided"). Something in the suite fetches an outside host that the
sandbox refuses (the gate's run shows workers.cloudflare.com:443 denied). The tests that time out
may be waiting behind those fetches.

Done when: whatever fetches an outside host in unit tests is found and stubbed (no test should
reach the network), and the gate's unit suite passes three times running on a loaded machine.

## Notes

- 2026-12-13, plat-retire: filed after repos_count's landing; not caused by it (the same tests fail
  on main and pass alone).
