# The object floor: the actor queue and its alarm (rebuild step 3)

floor-queue, 2026-12-17. Branch `platform/floor-queue` on githost. Design: MECHANISMS.md §0 and rule 6
(project/architecture). Code: `packages/lib/src/queue.ts`, `queue-sql.ts`, `queue-ops.ts`, migration
`packages/lib/migrations/actor/0003-coalesced.sql`.

## Where it stands (2026-12-18)

**Live on githost.ai since about 11:00 PM PT 2026-12-18 (deploy 85d5f77732), held its hour clean** (no queue,
migration or storage errors, no DROPPED), and carried through the next deploy (403172c620). githost/githost#208 closed.
The rollback floor names it (githost main 53b4246a29): going back past it, tried on test data, fails every signed-in
write and signs nobody in, so the way back is a fix forward or a restore from before it.
The three kinds that wrote 2 more rows per use are proved not to grow per message (below, 2026-12-19).

**Stored data opens.** The upgrade walk (tools/upgrade-walk) from main d31608962e to this change had 0
failures: 2,272 of 2,275 reads the same, 700 pages fine, no SQL or alarm error, unfinished runs and merges
carried on. An earlier trial counted the messages themselves: 191 in 45 objects, 0 wrong.
The walk ran before the last fixes below and before main's runner socket (`LinkOps`, `schedule()`): those have
tests with the queue, not a walk.

**Rows per use (read / written), main c90632e021's rows.json to this change.** The 53 uses both measured:
3,132 / 338 to 1,000 / 294. Part of that is main's file being older than main: two uses (GET
/issues/similar, GET /wiki/state) were recorded before objects stopped checking their schema on every
request, and account for 1,201 of the reads by themselves.

| Use | Before | After |
|---|---|---|
| A push's commit | 221 / 63 | 108 / 47 |
| Opening an issue | 94 / 29 | 57 / 27 |
| A comment | 127 / 33 | 70 / 30 |
| Listing a wiki's pages | 62 / 1 | 10 / 0 |
| A repository's alarm | 75 / 4 | 7 / 1 |

Three kinds of message wrote 2 more rows than before (packs/reclaim, record/compute, facts/write); why isn't
shown. Uses that grow with history: 19 to 6, and none of the six because of the queue (the issue rows, the
similar-issues read, the pack list).

What checking it missed at first, so the next change to lib's queue doesn't:
- `tsc -p .` covers only a package's main project. Its `typecheck` script covers the tests' too.
- A vitest setup file that imports the queue needs a config that loads `.sql`; apps/git's doesn't, and
  its files then fail to start, which reads as "no tests".
- ROWS_UPDATE=1 drops uses its round didn't run (pack upkeep, settles). Put back the ones that went.
- A pathspec like 'apps/*/src' matches no files in `git diff`, and says nothing. ':(glob)apps/*/src/**' does.
- tests/parity cites lines by number: moving code in a Domain file can need its rows repointed.
  A script that shifts them must start from main's copy of every file there, or each rebase shifts them again.

## The walk (2026-12-17, on bb556ac8bd)

A seeded `demo:system` (serve:system plus the story) on the branch. The seed itself ran through it:
pushes, issues, pull requests, agents and runners, all by the queue. Then, as ines over REST: a
repository, an agent (`POST /user/agents`), push granted; five `git push`es as the agent; each polled
every 100 ms for the commit in `GET /repos/…/commits`, its event in `GET /repos/…/events`, and (first
push) the agent's `last_active_at` in `GET /user/agents`, which is test:web's 15 s "not caught up" wait.

| push | git push (s) | commit in REST (s) | event in repo events (s) | agent's last_active_at (s) |
|---|---|---|---|---|
| 1 | 0.29 | 0.38 | CreateEvent¹ | 0.36 |
| 2 | 0.43 | 0.61 | 0.49 | — |
| 3 | 0.24 | 0.29 | 0.26 | — |
| 4 | 0.25 | 0.51 | 0.32 | — |
| 5 | 0.48 | 0.55 | 0.53 | — |

¹ A branch's first push is a CreateEvent, as on GitHub (packages/rest/src/events.ts), so the walk's
PushEvent check never matched it; the CreateEvent was there at the push's time.

/settings/agents in Chrome then: the agent's row says "Reaches 1 repository · Last active just now"
(shots/floor-queue-settings-agents.png). Not walked: a timer that runs later (a sweep, a purge),
which the tests cover; and main for a baseline, so "faster" is against the 15 s
wait, not against main.

## Measured: rows before and after

`apps/repo/test/queue-rows.test.ts` wraps `sql.exec` and sums each cursor's `rowsRead`/`rowsWritten`
after it's consumed (row-meter's method), and counts each `setAlarm`/`deleteAlarm` as 1 W. It uses
only API that both versions have, so the same file measured main and the branch. Priority is
background and the object is a RepoDomain in vitest-pool-workers.

| Use | Before (main) R / W | After R / W |
|---|---|---|
| A request that queues nothing (its tail) | 2 / 0 | 0 / 0 |
| A request queuing one message, with its tail | 5 / 4 (row, claim index, sqlite_sequence, setAlarm) | 1 / 3 (row, due index, setAlarm) |
| The same work triggered again while it waits | 8 / 4 (a second row) | 1 / 0 |
| The alarm running it: claim, ack, arming | 17 / 5 (both rows run) | 2 / 1 |
| **One message, enqueue to ack** | **22 / 9** | **3 / 4** (setAlarm included) |
| An alarm with nothing due (work later) | 5 / 0 | 1 / 1 (re-arms after the alarm it spent) |
| A request while 20 wait | 60 / 1 | 0 / 0 |
| Per message of 20 in one alarm, enqueue to ack | 12.15 / 5.1 | 3 / 3.05 |
| A wake's first tail (alarm read, queue's next, held lanes) | (paid per request) | 1 / 0 |

The ceilings in §0 (≤ 3 R, ≤ 4 W a message) hold. Cloudflare reports a DELETE from a WITHOUT ROWID
table with one secondary index as 1 row written, and an INSERT as 2.

## What it is now

- **One row per (type, payload) waiting.** The table is WITHOUT ROWID, keyed by (type, payload), with
  one index `(priority, scheduled, messageId)`, and `actor_queue_held` holds entries only for a failed
  message. No AUTOINCREMENT. `messageId` is only an order (clock × 1000 plus a counter in memory), so
  nothing is read to make one.
- **Coalescing keeps every trigger's work.** The key is the whole payload, so triggers with
  different payloads never merge and no caller loses what its trigger carried. Same payload:
  - `enqueue`: the message runs by the earliest time asked, and again by the latest (`latest`) if it
    ran before that time. Every trigger is followed by a run at or after its time. A trigger already
    covered (at or before when the waiting one will run, or before `latest`) writes nothing.
  - `ensure` (mark-based callers): it only moves earlier, keeps no later time, and raises priority,
    as before.
  - `replace`: exactly this time.
  - A trigger while the message *runs* is held in memory, and the ack writes the row again instead
    of deleting it. That's the old "one that's running has read what it covers" behavior.
  - A trigger on a *failed* (held) message joins it and is kept as `latest`. If the message is then
    dropped at its last attempt, it runs once more with its attempts reset, for those triggers. The
    old code kept a second row so those triggers wouldn't share the dropped one's end. This does the
    same without one.
- **The claim is in memory.** The claim reads the first row of each priority (a closed set: 0, 1, 2;
  facts and agent-reach used `BACKGROUND + 1`, now `PRIORITY_IDLE`) and writes nothing. Lane holds
  live in memory, read once a wake. A due message in a held lane is moved to the hold's end when
  the claim meets it: that's a write, and only while a lane is held.
- **Attempts only on failure, and invocation deaths.** Without a claim row, an invocation that dies
  mid-message leaves no trace. So on an alarm the runtime is *retrying* (`alarmInfo.isRetry`, now
  passed by the 5 queue Domains), the drain writes each message's attempt and a lane hold before
  running it. A message that kills its invocation every time is counted and dropped at its last
  attempt, as before. A first-time alarm writes nothing to claim.
- **The alarm.** Per object, memory holds when the queue is next due, the stored alarm and the held
  lanes. They are read once a wake (≤ 3 head rows + held lanes + getAlarm). Then an enqueue updates
  the next due time, a request's tail reads nothing and calls setAlarm only when the time moves,
  and the drain's final claim gives the next time for free. While a drain runs, a request's tail
  leaves the alarm alone, so the runtime still retries a drain that dies. That replaces the old
  "claim keeps its own alarm ALARM_GRACE_MS after it". The drain treats the alarm that started it as
  spent (null), so its tail always re-arms. Domains call `QueueOps.forget(context)` after
  `deleteAll()`.

## The system rows suite (row-meter's, tests/system/rows.test.ts)

With rows.json's `grows` regenerated from empty: **12 growing uses before, 3 after**. The 9
next-alarm-scan uses are gone, and so is the push commit's coalescing UPDATE (+168 R over 24). The
3 left are the issue row's read (`SELECT i.number, i.is_pull ...`), not the queue's. Per use: every
alarm 2–4 W → 1 W, RepoDomain alarm 666 → 616 R, push commit 56 → 50 W, comment 33 → 30 W, issue
29 → 27 W, Tenant stream delivery 21 → 19 W. The ~600 R that nearly every use still pays is the
per-request migration read (floor-schema's). Summed over all uses: 232 → 211 W.

## What the suites found (and what each said about the design)

- **Place in line.** Workers' clock stands still within a request, so messages enqueued in one
  request tie on `scheduled`, and `messageId` decides. A message *brought forward* from a later time,
  or *replaced*, had kept its old messageId. That ran a CI run's pump ahead of its step and started
  a matrix job the step was about to cancel. Now both take a new message's place. Only a trigger
  joining a message already due keeps its place (ensure's "never sent to the back").
- **The test pool rolls storage back under live objects** (vitest-pool-workers' isolated storage),
  so the queue's memory outlived its rows: 47 auth tests saw no alarm. `packages/lib/test/
  queue-forget.ts` is a setup file in each workerd suite that forgets all queue memory before each
  test. Production has no such path: only the object's own `deleteAll` replaces its storage, and
  the Domains forget there.
- **A test that plays the queue's consumer** (reclaim's flood test claims and runs messages itself)
  raced the object's real alarm. Main's claim row had kept them apart; a claim in memory doesn't.
  That's the design's premise: the alarm is the only consumer. The test now deletes its object's
  alarm while it drives the queue.
- **Fixtures that run rows by hand** (ci-world's drive and runDue) deleted a row and lost its
  `latest`. They now re-queue it as the ack would.
- Expectations that pinned a row per trigger (protection's three identical re-checks, a CI dispatch
  beside a held one, a thousand duplicated dispatch rows) now pin one waiting per message. That's
  the change, not a regression.

## Departures from the design, argued

- **Arming reads one row per non-empty priority (≤ 3), not one.** Priority leads the index so a
  claim is one seek per priority. With `scheduled` leading, a claim would read every due row to
  sort by priority, which grows with a backlog. Arming is free from the drain's last claim anyway,
  and a request pays nothing, so the ≤ 3 R is per wake.
- **The key is (type, payload), not a caller-chosen key.** Callers whose payload differs per trigger
  (session/line and the like) keep a row per payload, as their receivers need. A caller that wants
  to merge across payloads already keeps a mark on its own row and ensures one payload-free message.

## Assumed, not checked

- That workerd/Cloudflare set `alarmInfo.isRetry` on the retry after an invocation dies of CPU,
  memory or eviction, not only after a thrown handler. If they don't, a message that kills its
  invocation is never counted. It's still retried by the runtime, but never dropped.
- That `ctx.storage.sql` is the same object for an object's whole life in an isolate. The memory
  is keyed by it, and every Domain passes `context.sql`, which is captured once. Tests that build
  their own context share it with the Domain only if this holds.
- That during an alarm handler `getAlarm()` may still show the running alarm's time. Either way, the
  drain marks it spent instead of asking.
- That a message running late on the push → Tenant feed path isn't something this change does. The
  alarm's time for work due now is the same as before, and only the writes that didn't move it are
  gone. I didn't measure latency, and test:web's "not caught up after 15 s" (gate-green) is about
  1 in 5 runs, so one green gate says little either way.

## The migration carries what waits (2026-12-17)

githost.ai keeps people's data now, so actor 0003 can't drop what's queued: purge windows, swap
deadlines, retention and sweep timers wait there. It builds the new table, copies the old rows in
grouped by (type, payload) the way the queue joins triggers (earliest time as `scheduled`, latest as
`latest`, the first's messageId, the most urgent priority clamped to 0 to 2, the most attempts, the
longest hold), then drops the old table and renames the new one. A row claimed when it runs had no
drain left, so it waits like the rest. No shipped migration is edited (0001 and 0002 are as on main).
It's destructive, so code from before it can't read the queue: whoever deploys it moves
config/rollback-floor.ts to that commit once it holds. Tested from the old shape in
apps/repo/test/queue-carried.test.ts.

## In-between times: the audit (2026-12-17)

The row keeps two times, `scheduled` (the earliest asked) and `latest` (the latest). A plain
`enqueue` of one payload for three distinct future times runs at the first and at the last, so
the middle one runs late, at the last. Running early is unchanged: the old queue ran every row, the
earliest included. So the risk is only lateness, and only for a caller that can have three or more
times waiting for one payload *and* doesn't re-arm itself for the middle one when it runs early.
`ensure` (earliest only) and `replace` (exactly this time) don't have the risk.

The audit found one bug in the queue itself, now fixed: a message that asked for itself (as it
ran) later than the `latest` it had kept lost that time. The ack now keeps both, the earlier first.
`replace` as it runs still sets the time exactly, as it does on a waiting row. Tested in
queue-piles ("runs by the later time it kept…").

Every plain `enqueue` with a non-now `scheduled` (about 100 sites), by pattern:

| Pattern | Types | Verdict |
|---|---|---|
| Id, attempt, generation, cursor or the time itself in the payload | packs/swap {jobId}, packs/receive-expire, export/expire, imports/expire, export/restore-expire, jobs/untaken, jobs/unanswered, session/stop, session/retire, session/prepare, session/line, session/listed, credential/retention {generation}, credential/ending {generation}, transcript/retention {generation}, credential/ending-notice {endsAt, warning}, credential/carry {after}, stream/deliver, replication/deliver, views/deliver {attempt}, agents/member-left {memberId}, heir/handoff {failed}, merge-queue/tick {base, due}, notify/team-page {seq, after, tries}, ci/abandon-*, ci/drop-parts, budget/*, pushhooks retries, record/releases/packs settle retries | Safe: one time per payload |
| One message at a time behind a flag or a mark set only when unset | tree/step, facts/write, views/agent-reach, outbox/send, decisions/issues/merge/pulls/watches sweep, overlap/sweep, overlap/fold, objects/expire, refs/expire-kept, watches/expire | Safe: the receiver re-arms from what's stored |
| Mark moved only earlier, receiver re-arms from data | ci/prune, retention/prune, reach/logins | Safe: times come in falling order; an extra run at a kept later time is idempotent |
| Receiver re-reads its stored due time and re-queues itself when early | repo/purge, session/waited, inbox marks (takeMark), watches/ring | Safe |
| Retries of the running message (asked as it runs, so a rerun) | repo/delete, repo/restore, boot/forget, *-actor SWEEP_RETRY_MS | Safe: at most two times |
| **Mark overwritten (can move later), receiver returns without re-arming when early** | **packs/collect, packs/orphans** (pack_work via `setWork`) | **Fixed**: `armAt` uses `replace`, so the message keeps the mark's time exactly. Tested in queue-piles ("follows a pack mark that moves later…") |

The pack_work users that already ensured and re-armed when early (packs/reclaim, packs/commits,
packs/index) were already safe. ci/expire-artifacts already used `ensure`.

## What a second reader and the repo suite found (2026-12-18)

- **A fresh request beside a failed one at the same due time** was lost if the failed one was then
  dropped: the migration left `latest` empty. It's set now, as a trigger joining a failed message sets it.
- **A later time asked for while the message runs** lived only in memory, so an invocation that died forgot
  it. `enqueue` and `replace` now put it on the row at once (`keepLater`, 1 W). `ensure` doesn't: its
  receivers re-arm from their own mark when they run early, and every message that re-arms itself would pay.
- **A message that asks for itself again kept its place in line.** Among messages due at the same time it
  ran first every time; the clock stands still through a drain that waits on nothing, so it could hold the
  others back until the drain's cap. The ack gives it a new messageId, at no extra write (the due index's
  entry is rewritten anyway).
  Two explanations before that one were wrong: the test's faked wake, then the test's drain racing a live
  alarm. Printing the rows, the alarm and the queue's memory at the moment the test gave up settled it.
- **A test that fakes a wake** (drops `context`, deletes the alarm) must also call `QueueSql.forget(sql)`:
  a real wake starts with nothing in memory.
- **Run the rows gate without ROWS_UPDATE too.** With it, the gate records growth instead of failing on it,
  and it hid that a push still grows with the pack list.
- **Opening a page marks its notices read,** so a walk that compares notices before and after has to open the
  pages on the old code first.

## Landing on a main that moves every minute (2026-12-18)

- A fetch, rebase and push takes about 45 s, so a push often loses the race. A script that repeats the three,
  straight after the checks pass, got it in. Stopping for every file both sides touched cost more rounds than
  it saved; what matters is whether main changed code that uses the queue.
- That filter must use ':(glob)apps/*/src/**' (above). The landing used the pathspec that matches nothing, so
  the question was only answered after the push.
- `gate; test` reports only the test's result. Join checks with `&&`.

## The second walk, on the landed commit (2026-12-18)

From data written by 26fd7dd4ef to 9fc2c64a57 exactly (GitHub run 50448152427), with the queue part (tools/upgrade-walk
queue.ts). 61 objects held 246 messages by themselves, 747 rows with what was planted; the migration on a copy of each
gave 257 messages, 0 at a wrong time. Served, 43 objects migrated: every planted case behaved, nothing ran early or
stayed overdue, the 18 never woken were untouched. Reads 2,272 of 2,275 the same, 700 pages fine, no SQL or alarm error.
Its one failure was the check's: ci/pump is queued only with replace, which takes the place of a later time planted
on it (as the old replace did). The check now leaves those types alone.

**The three kinds that write 2 more rows (packs/reclaim, record/compute, facts/write) aren't the queue's.** Measured on
both versions, a message asked for again while it runs: the queue's rows inside the message's count, written, went 4 to 2
(again for now), 4 to 3 (enqueue for later), 4 to 2 (ensure for later), 1 to 1 (not asked); the claim outside it 5/1
to 2/0. So the extra rows are the receivers' own in the recorded run, probably more work gathered. Not proved: the
counting serve's per-statement list (rows.top) for those three would show it.

## The backup test that came and went with it (2026-12-18)

"a repeat export linked 0 of 5 packs" failed on some runs with the queue change and on none seen without it. Logged
on both 26fd7dd4ef and 9fc2c64a57 (every message the queue ran): the exported repository's pack upkeep was the same
on both, in the same order, at the same moments to within 0.1 s: one repack for the seed's pushes, two swaps, covers
chained one after another. Upkeep is still swapping 2–3 s after the last push, when the two exports run, on both
commits; the seed waits for CI, not packs. So it was timing, not the queue. The test now exports until two in a row
match (backup-proof's fix). Each cover-swap starts the next cover at once; whether that chain ends is pack-upkeep's.

## An ask from another request while a message runs (2026-12-19)

The event log's `collab` check missed one of three quick review events, and the coalesced fan-out
(`replication/fanout`, no payload) was the suspect. From the code: an ensure that finds its message running
records a rerun in the queue's memory, and the ack turns that into a new message in place of deleting the row. A
wake that ends before the ack leaves the row, which runs again. What that rests on is that the drain and a request
see the same SqlStorage object (memory is keyed by it), with each reading `this.ctx.storage.sql` afresh.
apps/repo/test/queue-rerun-requests.test.ts proves it on a real Repo, and passed on GitHub 4 of 4. It checks that
storage.sql is identical across requests. It has a drain request claim and then await with input open while a
second request ensures, and checks the ack brings the row back as a new message. It also covers the ack with
nothing asked (the row goes) and memory lost mid-run (claimed again). So the queue doesn't drop it. Separately, in
the fan-out: fanoutNow in a request can run beside an awaiting queued fan-out, and the later to finish can set
`stream_fanout.done` back. That's a re-send, not a gap.

## The three kinds, statement by statement (2026-12-19)

The rows probe (rows per SQL statement inside a message kind, as `rowsq` spans beside the row meter's own)
ran on the old code (81e962da0b) and on main after the rows world was paced (bf55c4f83f), each through the
rows suite on GitHub. Rows written per message, old → main: packs/reclaim 19 → 19.5 (every statement the same
per run; the queue's part 5 → 4), record/compute 9.1 → 7.4, facts/write 3.4 → 3.7. The facts/write extra is
one ack of a rerun asked for while it ran (2 W, once in 12) and facts_state.queued written once more. What
moved per use is how many messages main's round runs (reclaim 1 → 2, record/compute 16 → 24, facts/write
7 → 12), more of them in one alarm. Nothing costs more per run, and nothing reads more with history.

Two things learned running it. On main the probe first returned nothing: the rows suite then stopped at a
ceiling (packs/commits 34 of 32 W) before the probe's step printed. And main's rows world was rate-limited
until row-meter paced it.

## Every dispatch exhaustive; an unknown type is kept (2026-12-19)

The class: a receiver's `switch (message.type)` with no `default` returns quietly for a type it doesn't
list, the drain acks it, and the message is deleted with no trace. Its type is in the Domain's union and
policies, so nothing else catches it.

Survey (main, 2026-12-19): 26 switches over message.type, 7 in auth and 19 in repo. 24 had no default.
Tenant's already had a `never` default, and runner-queue's threw a plain error. The Repo's prefix dispatch
cast into each aspect's switch and threw on an unknown prefix. About 40 receivers are if/else chains ending
in a narrowed `else`, or take one type: the compiler already keeps them whole, so they're unchanged.

With `default: return Queue.unknownMessage(message)` (parameter `never`) everywhere, the type check found
exactly one live loss: Account's switch had no case for transcript/leaked. transcript-guard's change fixed
that before this one landed. Nothing else failed to compile. Credential's last case fell through once a
default followed it, and now returns. Nothing was lost there.

Runtime (lib queue-ops): a type with no policy, or one whose receiver throws UnknownQueueMessage, is
*kept*, never dropped. It's postponed UNKNOWN_HOLD_MS (6 h), off its lane's hold so lane-mates run, and
its attempts aren't counted, not even on a retried alarm. Each look logs `NEVER RUNS …`, which live-ops'
post-deploy count reads. Keeping it rather than dropping it after a day is deliberate: a loud drop is still
a loss. So a change that retires a type on purpose carries a migration deleting its queued rows (queue.ts
says so). The Repo's prefix is typed as the union's aspects, so an aspect missing there doesn't compile
either. Watches catches inside its switch to re-queue, and rethrows UnknownQueueMessage instead.

Test: apps/repo/test/queue-unknown.test.ts. The check's source scan refuses `@ts-expect-error`, so the
missing-case check is a type assertion: `Exclude<union, listed>` is `never` only when every type is
listed.

## A must-not-be-lost message is kept past its attempts (2026-12-19, githost b928f2ed59)

What happened: once the dispatch fix delivered transcript/leaked, its receiver threw ("not ended yet")
when the holder's Account answered 404, and after 6 attempts the queue DROPPED it. The kind said
must-not-be-lost, but the drain dropped every kind alike at its last attempt. Two faults:
- The receiver: a must-not-be-lost receiver mustn't throw, and a 404 for an Account that doesn't exist
  is done, not failed. transcript-guard fixed that (c4a56f8016).
- The queue: now at its last attempt a must-not-be-lost message is kept (queue-ops failQueueMessage →
  QueueSql.postpone): off its lane's hold, so lane-mates run; tried again every STUCK_HOLD_MS (6 h),
  once each time; logged `STUCK …` at each failure, which live-ops counts beside NEVER RUNS. The
  retried-alarm path (its invocations died on it) keeps it the same way. may-be-dropped messages are
  still dropped and logged DROPPED. Test: apps/repo/test/queue-stuck.test.ts.

A detail that cost a run: lanes are the type's aspect, so a test's may-be-dropped message must be in
another aspect, or the must-not-be-lost one's hold delays it past the drains the test counts.

First live window (githost.ai, from e0d60709ce at about 10:57 UTC, through the credential rescan
and the agents-only ending; live-ops' count): 0 STUCK, 0 DROPPED, 0 must-not-be-lost held. The only
DROPPED that day came before the deploy, on code without either fix: one transcript/leaked for a
holder account that doesn't exist (101). live-ops watches on through the 6-hour retry window.

## Unindexed plans, the growing ones (2026-12-19, githost 01d078cc10)

Fixed (each entry left rows-plans.json):
- issues' `SUM(state='open')` for an unfiltered list → kept counts, issue_state_counts (issues/23), by
  triggers in the issues aspect itself. Triggers must live in the aspect that owns their table: the
  restore rebuilds an owner's tables and reapplies only "changer" aspects, and an aspect that makes a
  table of its own isn't one, so its triggers on another's table were lost (export.test caught it).
- reactions' GROUP BY → reaction_counts (issues/24), the same way.
- the ledger's `ORDER BY at, id` → index Ledger_order (ledger/3).
- the readable packs → one rowid range, `seq > ?1 AND (?2 OR judged = 0)`.
- issue dependencies' sorts → (blocked|blocking, added_at, other) indexes (issue-dependencies/2).
FTS5 pgsz 64000: reviews/11, involved/4. Measured with total_changes() (rowsWritten doesn't see shadow
tables), each change committed alone (storage.sync()), since FTS5 writes its pending terms at commit:
reviews_fts 10.8 → 9.2 rows per change, involved_fts 9.2 → 9.2 (short titles; the gain is in long text).
Left: the record_* rebuild swap (O(files) once, at a rebuild's end), comment-author's call; paging it
under a generation pointer is platform-head's suggestion.
Landing: main moved during every type check; a loop that merges, checks types on the exact commit and
pushes, re-pushing without a re-check only when main moved in files this change doesn't touch, got
it in on its second round.
