# The object floor: the actor queue and its alarm (rebuild step 3)

floor-queue, 2026-12-17. Branch `platform/floor-queue` on githost. Design: MECHANISMS.md §0 and rule 6
(project/architecture). Code: `packages/lib/src/queue.ts`, `queue-sql.ts`, `queue-ops.ts`, migration
`packages/lib/migrations/actor/0003-coalesced.sql`.

## Where it stands (2026-12-18)

Branch coalesce-actor-queue, ea677dd85a: one commit, ready, not landed. It carries a migration older
code can't read past, so it lands after the urgent fixes ahead of it have deployed, and they don't
have to ship with it. The deploy that applies actor/0003 moves config/rollback-floor.ts once it holds.

The migration, tried on GitHub's machines: fda2bceae0 seeded an instance, and this code served a copy
of its data. 191 waiting messages in 45 objects, 0 wrong. With the new code serving, 10 objects
migrated: 124 of their messages still wait, 4 had run, none early or overdue. A push to an existing
repository, an issue and a comment then worked.

Rows per use (read / written), both sides measured on main 77c435aeb0: a push's commit 1349/54 to
1246/47, opening an issue 662/29 to 626/27, a comment 696/33 to 654/30, a repository's alarm 624/4 to
576/1. Uses that grow with history: 13 to 3, all three the issue row's own reads. record/compute
wrote 16 a message before and 22 after: a pass does what has gathered since the last, so probably
timing, not shown. Left: the typecheck again on the landing commit.

What checking it missed at first, so the next change to lib's queue doesn't:
- `tsc -p .` covers only a package's main project. Its `typecheck` script covers the tests' too.
- A vitest setup file that imports the queue needs a config that loads `.sql`; apps/git's doesn't, and
  its files then fail to start, which reads as "no tests".
- ROWS_UPDATE=1 drops uses its round didn't run (pack upkeep, settles). Put back the ones that went.
- A pathspec like 'apps/*/src' matches no files in `git diff`, and says nothing. ':(glob)apps/*/src/**' does.
- tests/parity cites lines by number: moving code in a Domain file can need its rows repointed.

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
