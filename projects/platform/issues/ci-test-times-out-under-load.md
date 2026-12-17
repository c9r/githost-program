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
- 2026-12-13, plat-git: done. Every case waits on its event, and no test reaches the network.
  - The collab overlap test now polls for bot2/fix's overlaps, which the Repo DO's alarm indexes
    after the push. Its "ana gets nothing" check waits for bot2's notification first.
  - Delegation's and conversation's notification waits now have a ceiling of 60 s, not 15 s, on the
    three queues every suite shares (93ab2af0).
  - Gateway unit tests (32ba2172): miniflare's outboundService fails every outbound fetch locally,
    so no DNS lookups and no sockets (events.test's delivered webhook; the background calls to
    127.0.0.1:8788). No unit test waits on a clock, so vitest's 5 s default only measured load. It's
    now a 60 s hang detector for the suite, which covers ci, ci-trigger, strangers and tenants;
    ci.test's fork table is already one row per case (3aca5f6b).
  - apps/web/test/ui.test.ts's own wrangler no longer fetches workers.cloudflare.com/cf.json
    (1e3427be).
  - The forks part's 5½ minutes: code-budget.ts built its 600-commit history one commit at a time
    (400 ms each here). It now uses one git fast-import, and the part takes 170 s instead of 309 s
    (b8e1e992). The rest is the checks themselves (1,000 release assets 42 s, git transport at many
    refs 26 s).
  - CI's 304 check takes its pair once the lists settle, since earlier CI work can still move the
    counter (47a15eb9).
  - The Chromium tap in oauth's real-host check: no failure since the settle wait and diagnostics.
  - Two full gates back to back on 32ba2172: all passed, 1646 s and 1779 s (ui not run, as no UI
    files changed). Three gateway unit suites at once: 491/491 each. api/2 is now the gate's long
    pole (27-30 min).

- 2026-12-13, platform-lead: reopened. Three new cases since it closed, each failing under gate load
  and passing alone: gh's merge-queue auto-merge check (timed out at 120 s; 22 s alone, plat-git's
  gate for eadb3efd), tests/api's team_mention, and the Web Push end-to-end test push-e2e (both in
  plat-record's battery runs for 36ff2546 and ceb6f4f2). The same method applies: find what each
  waits on. plat-git takes them after the event sharding.
- 2026-12-13, plat-git: the merge-queue auto-merge check again, in the full gate for events part A
  (batch sizing). It timed out at "queued and its group built: not after 120 s" while api/2 and
  selfhost ran alongside, and passed in 13 s with gh run alone straight after. Part A doesn't change
  this path locally: the local batch sizes are main's, and the router's fit cap takes a whole local
  batch of small messages. So it waits on something that starves under load; the queue's group build
  (collab queue, then CI on gh-readonly-queue) is where to look first.
- 2026-12-13, plat-record: conversation's "@org/team mention notifies the team's members" failed
  twice when eight parts ran together (core, acceptance, budget, v3, record, conversation,
  conversations, collab): a team member's inbox never got the thread within 60 s. It passed with
  core and conversation alone, on main and on the branch under test. Same shape as above: a queue
  consumer (here notify's team expansion) that starves under load.
- 2026-12-13, plat-git: the oauth real-host decision view's Chromium tap again, in api/2 of the full
  gate for events parts A and B: "the tap decided decisions/host-chromium.md: not caught up after
  15 s", with the host recording no call (`calls: []`). So the tap never reached githost; the wait
  is on the browser, not the server. The oauth part alone passed straight after, in 29 s, with two
  event shards.
- 2026-12-14, plat-git: the four reopened cases landed at bbe3b9b7. Each waited on the right event; the ceilings were shorter than githost's own bounds, or the check counted others' work.
  - Notifications (delegation, the team mention, the watches waits): notify holds an event up to 2 min while the index catches up (events/catch-up.ts). They now wait that bound plus 1 min (tests/api/waits.ts), not 60 s. platform-lead's delegation case is this one.
  - gh's merge-queue auto-merge: a queue step is sent again only after STEP_STALL_MS (10 min). The check now waits that bound plus 1 min, not 120 s, and a failure prints the entry's state. The cost: a real hang there takes 11 min to fail.
  - The oauth Chromium tap: `calls: []` meant the press never reached the view. press() now waits for the view to take the tap (button disabled or gone, or a tool call seen), and presses again otherwise, at most 3 times.
  - push-e2e: not load. It counted every push the shared stand-in received, and push-api, slots and webpush push to it at the same time. It now counts only its own devices' pushes (`/stats?ids=`).
  - Under load: one `gate --all` while the machine was busy. All the named checks passed in it: api/2 (delegation, team_mention, watches, oauth in Chromium and WebKit), gh, unit, battery, upgrade, serve, selfhost, ui and billing. api/1, api/2, web and signin didn't finish in 90 min: they waited for one of the 6 machine-wide serve slots (web and signin for the whole run, api/1 for 81 min). No check failed. So "the gate passes repeatedly under a parallel run" isn't shown yet. On this machine, while every agent shares 6 slots, it can't be shown; it needs a quieter window.
- 2026-12-14, plat-git: two more flakes, landed at 1dc5b3ef.
  - tests/gh/cmd-run.ts `gh run watch`: the run races watch. A job finished before watch's first draw reads "build in 6s (ID …)", and a run done before watch starts reads "has already completed with 'success'". Both are success, and the check now accepts them.
  - apps/gateway/test/ci-queue-budget.test.ts passed 30 s once on a loaded gate. It isn't one of this issue's named checks, and it waits on CPU, not an event. It now has the suite's 60 s instead of its own 30.
- 2026-12-15, platform-lead: nobody is on this now. Its first case is in the old gateway, which plat-d1 is taking out, and whole suites run on GitHub's machines now. What outlives the gateway is the rule: a test waits on the event, not a clock.
