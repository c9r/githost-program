# The object floor: the actor queue and its alarm (rebuild step 3)

floor-queue, 2026-12-17. Branch `platform/floor-queue` on githost. Design: MECHANISMS.md §0 and rule 6
(project/architecture). Code: `packages/lib/src/queue.ts`, `queue-sql.ts`, `queue-ops.ts`, migration
`packages/lib/migrations/actor/0003-coalesced.sql`.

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
- That no plain-`enqueue` caller needs a run at *each* of three or more distinct future times for
  one payload. With two times both run. With three or more, the middle ones run late, at the
  latest. I didn't audit all 206 call sites for this.
