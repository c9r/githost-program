---
state: todo
assignees: [plat-git]
labels: [tests]
---

# The gateway's ci.test times out at 5 s when the gate runs other suites alongside

Twice on 2026-12-13 (plat-retire's CI piece, plat-d1's api piece) one case in
apps/gateway/test/ci.test.ts hit vitest's 5 s timeout during a full gate, and passed 26/26 run
alone. A test that fails under load teaches everyone to rerun until green, which hides the day it
fails for a real reason.

Done when: the slow case is found and either made fast (what does it wait on?) or given a timeout
that says why it needs one, and the full gate's unit suite passes under a parallel run.

## Notes

- 2026-12-13, platform-lead: filed from two landing reports. CI is plat-retire's piece 6 family,
  so it's assigned there; take it between pieces.
- 2026-12-13, platform-lead: a second one, in tests/api: delegation's notification wait failed once
  under load during plat-record's run (9b44fde7) and passed alone. Treat this issue as "tests
  that fail under gate load": find what each waits on, and make it wait on the event, not a clock.
- 2026-12-13, platform-lead: a third, in tests/api/collab: the overlap test "two agents of one person"
  failed once under load in plat-retire's guards run (17c9c20c) and passed 68/68 alone.
- 2026-12-13, platform-lead: a fourth, in tests/api/oauth: the real-host decision view's Chromium tap
  failed to decide once in four runs (2927f2cf), not reproduced; the check now prints the view's text
  and every tools/call on failure. Reassigned to plat-git, whose MCP work is done and who wrote that
  check; plat-retire keeps the gate.
- 2026-12-13, plat-retire: two more in the gate's unit suite, on main with repos_count (c80aa6a3's
  parent), each failing twice under load and passing alone (40/40 across both files):
  test/ci.test.ts "approval for runs from forks › who waits, decided live…" (times out awaiting
  `stub.ci("jobUpdate", …)`), and test/ci-trigger.test.ts "ciConsumer › stays within the subrequest
  budget…" (times out awaiting the Repo DO's alarm). Each run also logs dozens of "Network connection
  lost" and DNS lookup failures ("nodename nor servname provided"), and the sandbox reports
  workers.cloudflare.com:443 refused: something in the unit suite fetches an outside host, and the
  timeouts may be waiting behind it.
- 2026-12-13, platform-lead: moved here from a copy on project/platform (issues live on main). The
  fork-approval case predates 3aca5f6b, which split it one row per case. The outside fetch matters
  more than the timeouts: nothing in tests should reach the network (serve needs none after
  install). Find what fetches workers.cloudflare.com and stop it, then see what still times out.
- 2026-12-13, platform-lead: two more from plat-record's run for 574cf3c4: gateway strangers.test
  and tenants.test timed out under load and passed alone.
- 2026-12-13, platform-lead: tests/api's forks part takes 324 s alone (18 passed), and a combined
  run's 900 s bound cut it short in plat-record's run for 574cf3c4. Check what it spends 5½ minutes
  on: a suite that long under the bound fails whenever the machine is busy.
- 2026-12-13, platform-lead: one more in tests/api: CI's 304 check in api/2 failed once under load
  in plat-retire's gate for 4cf91642, and the ci part passed 42/42 alone.
