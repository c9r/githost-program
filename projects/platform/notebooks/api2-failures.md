# api/2's failures on main

plat-fetch, 2026-12-17. The run: `node tests/api/run.ts --serve --skip accounts,search,limits,plans` (gate's api/2) on main 8aa2d06ea, run locally. It took about 44 min with no stall, and 31 checks failed (the summary says 32, counting settle's wrapper).

**settle-factor-1, measured:** collab's watches 85 s (was ~12 min), mcp 31 s (was 195 s), every watches check passing; retire's 4 fail as on main.

**Why it's slow:** the inbox's settle factor (NOTIFY_SETTLE) went with the old gateway in f6fe9cd6a, so tests/api waits production's settle. Watches alone take about 12 of collab's 15 min. The fix is proposal/plat-fetch/settle-factor-1 (repo NOTIFY_SETTLE; tests/api's host at 0.1).

Under the merge queue each of these fails every group. One line each, with its cause where known, and its owner. tests/api itself is plat-fetch's since plat-apisuites retired.

| Part | Check (short) | Cause | Owner |
|---|---|---|---|
| ci | artifacts: artifact url | url built on the internal origin (https://repo/...) | plat-fetch: fixed in ci-rest-2-land (plat-actors' 570aadd74), landing |
| ci | concurrency groups: replaced job says why | summary says "cancelled", not "replaced" | plat-fetch: fixed in ci-rest-2-land (e5beeb704), landing |
| ci | end to end: the refusal names the check | message is "protected branch" without the reason | plat-fetch: blocker-message-1, landing |
| witnessed | blocker names the check and its reporter | same message shape as above, likely | plat-fetch: re-check after blocker-message-1 |
| collab | CODEOWNERS: a pull request asks the owners | nothing creates review requests from owners | plat-fetch (#8), needs rev-auth |
| collab | CODEOWNERS: @org/team owner met by a team member | team owners not resolved into the blocker | plat-fetch (#8) |
| collab | commit authors from noreply addresses: the account's id | people.ts:37 gives no id | plat-fetch (#11/#18) |
| protection | PUT a rule on a pattern: effective rule at /api/v3 (release/1.0 404) | wildcard rule not read | plat-fetch: held-fixes-2 (85-r), landing |
| protection | bypass_pull_request_allowances: walt bypasses | bypasser's merge box | plat-fetch: held-fixes-2, landing |
| protection | require_code_owner_reviews: hint names the owner | hint names patterns | plat-fetch: held-fixes-2, landing |
| merge queue | a failing group leaves; the one behind is rebuilt | timing: passes alone on 29f951fd7 in 4.7 s (plat-d1); the settle waits starved it | expected to pass with settle-factor-1; plat-d1 if not |
| merge queue | REBASE onto an unchanged base builds its own group | timing, as above | expected to pass with settle-factor-1; plat-d1 if not |
| merge queue | dequeue, and the stale-head guard | earlier entries still queued: timing, as above | expected to pass with settle-factor-1; plat-d1 if not |
| releases | drafts…: edited changes | `changes` missing on the edited event | plat-fetch (tests/api) to triage; plat-d1 wrote it |
| delegation | "@asker" hands it back | `@asker` not read as a spelling | plat-retire / plat-d1 (delegation) |
| delegation | no role is raised: decided webhook | no delivery after 15 s | plat-retire |
| delegation | delegate notified; timeline shows the delegation | timeline lacks the delegation | plat-retire |
| delegation | review request is a decision: delegated_by | not carried | plat-retire |
| delegation | approved merge decision is for its head | push doesn't turn auto-merge off | plat-retire |
| delegation | closing withdraws open decisions | stays open | plat-retire |
| delegation | require_merger_approval: the gate cites the chain | read while mergeability was still being checked | plat-retire |
| retire | a person is no agent to retire | 405, want 404 | plat-retire |
| retire | retiring again answers the same | 404, want 202 | plat-retire |
| retire | handed_from on the hand-back's events | missing | plat-retire |
| retire | the project lead hears of each item | not after 20 s (likely settle; re-check with the factor) | plat-retire |
| conversations | a comment edited and deleted in place: as HTML | body_html shape | plat-record |
| path grants | a worker's child can't be wider | made wider | plat-fetch (tests/api) to triage; owner of path grants |
| mcp | official client 2026-07-28: tools in order | the server lists `adopt` after `reassign`; the test's TOOLS lacks it | plat-fetch: fixed in settle-factor-1 (3080da670), mcp part passes |
| mcp | official client 2025 handshake: tools | same | plat-fetch: fixed in settle-factor-1 |
| plugin | a message sent with MCP send reaches the session whole | deep-equal differs | plat-record |
| oauth | Chromium and WebKit: MCP Apps host / Connect | the browser server at ws://127.0.0.1:7701 answers 501 | plat-fetch (test setup) |

The log is local to plat-fetch's session ($CLAUDE_JOB_DIR/tmp/api2.log). The FAIL lines above are its own, shortened.
