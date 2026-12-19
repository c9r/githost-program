# Measured against the budgets

*architect. Rows per use as step 1's counter measures them (githost `tests/system/rows.json`), set beside
MECHANISMS.md's ceilings, with the step that closes each gap. Updated in place as steps land; git keeps each version.*

## githost main c90632e021 (schema checked once per wake), 2026-12-18

From `rows.json` at 667affeb29. Reads fell because the migration read is gone; writes are as they were, since the queue
(step 3) and delivery (step 4) haven't landed. The whole active or idle hour hasn't been measured again.

| Use | R before | R now | W now | Budget W |
|---|--:|--:|--:|---|
| Push commit | 1,435 | 221 | 63 | ≈ 20 for one ref |
| Comment | 735 | 127 | 33 | ≤ 10 + 2 event |
| Open an issue | 701 | 94 | 29 | ≤ 15 + 2 event |
| Tenant stream delivery | 695 | 49 | 21 | ≤ 4 stream + ≤ 3 activity per event |
| `InboxDomain POST /deliveries/take` | 91 | 25 | 6 | 0 when nothing is delivered |
| Usage settle / reserve (Tenant) | 671 / 687 | 25 / 46 | 7 / 3 | ≤ 3 per model call, in the Account |
| A role's answer (`TenantDomain GET /reach/role`) | 656–686 | 41 | 0 | §2: ≤ 20 R for a check |

A runner's report that changes nothing writes nothing now (it was 720 rows an idle hour). `similar` reads 617, from before
this landing. `TenantDomain POST /reach/roles` shows 677 R in rows.json, which is the mean of every call in the rows test, many repositories and accounts each. One repository costs 5 R for an owner and 6 for a member or an agent (tenant-domain.test.ts, "reads few rows for each repository a list asks about").

## githost main 3ab86dc12d (counter landed), 2026-12-17

Reads of 640–700 on nearly every Repo and Tenant use are the per-request migration read (§0), which step 3
(floor-schema) removes. So the R column below is mostly that until step 3 lands; the W column is the real gap.

| Use | Measured W / R | Budget W | Gap closed by |
|---|---|---|---|
| Push commit (`RepoDomain POST /git/receive/commit`) | 56 / 1,435 | ≤ 12 + 4 per ref + 2 event + 2 overlap (≈ 20 for one ref) | step 3 (queue: coalesced, no claim writes, no AUTOINCREMENT), step 9 (overlap rows per path) |
| Comment (`POST /issues/:n/comments`) | 33 / 735 | ≤ 10 + 2 event | step 3 (queue), step 4 (fan-out messages coalesced per destination) |
| Open an issue (`POST /issues`) | 29 / 701 | ≤ 15 + 2 event | steps 3 and 4 |
| Tenant stream delivery (`TenantDomain POST /replication/deliver`) | 21 / 695 | ≤ 4 stream + ≤ 3 activity per event | step 4 |
| Inbox stream delivery (`InboxDomain POST /replication/deliver`) | 11 / 88 | ≤ 6 per notification | step 4 |
| Repo stream message (`message replication/deliver`) | 9 / 29 | ≤ 4 | step 4 |
| `InboxDomain POST /deliveries/take` | 6 / 91 per take | 0 when nothing is delivered | step 4 |
| Usage settle / reserve (Tenant) | 7 / 671, 3 / 687 | §3: ≤ 3 per model call, in the agent's Account | step 7 |

**Growth with history** (the counter's `grows`, after 24 pushes, issues and comments): 12 RepoDomain uses, nearly all
in the queue's next-alarm scan (`SELECT MIN(MAX(q.scheduled, …)) FROM actor_queue`), which step 3 (floor-queue) replaces
with one row from a partial index. Two that aren't the queue:
- the push commit's coalescing `UPDATE actor_queue … WHERE type = ? AND payload = ?` (+168 R): coalescing by key needs
  an index on the key, which floor-queue's (kind, key) design gives;
- a comment's read of the issue row (`SELECT i.number, i.is_pull, …`, +168 R over 24): every read of an issue row
  counts its comments and sub-issues (`ISSUE_COLUMNS`, issues-sql.ts:131), a count over history on every use (rule 4).
  The fix is GitHub's own: the counts are columns on the issue row, set in the update a comment or sub-issue change
  already makes (platform-head). Step 9, or whoever touches issues first.

## Runner side and send (row-meter's second round, rows.md 554a94f02 on project/platform)

| Use | Measured W / R | Budget W | Gap closed by |
|---|---|---|---|
| A message sent, then delivered (send 42, take and ack 62) | 104 / ≈ 5,900 | ≤ 12 (comment and event) + ≤ 8 (notification and ack) | step 4 (§6 delivery: offer writes nothing, ack one mark); a send is a comment (§4) |
| `report_usage` per turn | 31 / 2,021 | 0: meter once, at the egress (§3) | step 7 (the plugin's report goes) |
| Runner report every 60 s, nothing changed | 12 per session-minute (720 an idle hour) | 0 (§7, §8: transitions only) | step 5 |
| Transcript append | 3 / 1,117 | 0 per append; ≤ 2 per turn for a saved segment (§7) | step 5 |
| Asleep, then running | 82 / 4,906 | ≈ 18 (run transition, machine transition, start) | steps 5 and 6 |
| `jobs/take` poll | 1 / 674 | 0 (pushed down the runner's socket, §8) | step 6 |

**Working and idle aren't states; asleep is.** The program's record shows about 31 working/idle flips an hour per agent,
but those are agent-programs' activity, not githost's asleep (agent-life, from githostd's runner.rs). githostd puts a
session to sleep only after a quiet spell (120 s in a container, 300 s on a computer), so running → asleep → running is
a real run and machine transition, at most once per idle spell. Each is written once: ≤ 4 W at the Account plus one
stream fact, against about 80 W per pair today. Turn boundaries and activity inside a running session write nothing.
The real asleep rate per agent-hour is agent-life's to measure; the 31 is not it.

Per active agent-hour today: about 9,200 W and 890,000 R; per idle agent-hour about 2,880 W (long-poll 2,160, runner
report 720) and 356,000 R. Against 1,500 W, 50,000 R and 0 W idle.

Still assumed (row-meter): turns per hour (30), transcript appends per hour (60).
