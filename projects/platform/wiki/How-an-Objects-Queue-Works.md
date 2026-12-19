# How an object's queue works

Each Durable Object has a queue in its own SQLite, for work that must happen after a request answers: telling
another object something, retrying a call, sweeping at a set time. The object's alarm is its only consumer.
The code is `packages/lib/src/queue-sql.ts` (the rows) and `queue-ops.ts` (running them, and the alarm).

## One row per message, not per request

A message is its type and its payload, and that pair is the table's key. Asking for the same work again while
it waits joins the waiting row, usually without writing anything. A busy repository asks for "recompute this
pull request" many times a minute, and one run answers them all.

So the payload decides what counts as the same work:

- **Work that covers everything up to now:** keep the payload the same each time, and it folds.
- **Work where each request matters** (a charge, a line someone wrote): put an id in the payload, and nothing folds.

## Which call to use

| Call | When the same message already waits |
|---|---|
| `enqueue` | Runs at the earliest time asked, and once more at the latest |
| `ensure` | Runs at the earliest time asked. For work whose own row says when it's due: if it runs early, it has to ask again |
| `replace` | Runs at exactly this time, later or earlier. For work whose due time can move later |
| `delete` | The waiting one is taken back |

With `enqueue`, three different times for one message become two runs, the first and the last. If the middle
one matters, its receiver has to ask for it again.

## If it's asked for while it runs

It runs again afterward, at the back of the line. What it read before the new request may be out of date, so one
run can't stand for both.

## Claims and failures

- **Claiming writes nothing.** Only one alarm runs at a time, so the claim is kept in memory. If the object dies
  in the middle, the row is still there and the message runs again. So a receiver must be safe to run twice.
- **Attempts are written only on failure.** A message that fails holds back its own aspect's messages (the part
  of the type before the `/`) for a while. The others carry on. At its last attempt it's dropped and logged
  with `DROPPED`.

## The alarm

It's set to the first message due in each priority, which takes one row each to find, and `setAlarm` is called
only when the time changes. An alarm that's already due is left alone, because moving it cancels a delivery
that's on its way.

## Why it's built this way

Rows read and written are what a Durable Object's storage costs, and the first version's grew with the backlog: it
looked through everything waiting on every request, and wrote each claim. One message cost 22 rows read and 9
written from start to end. Now it costs 3 and 4, however many wait. The measurement is a test,
`apps/repo/test/queue-rows.test.ts`.

## For tests

A test that imitates an object waking up, or deletes its alarm, should call `QueueSql.forget(sql)`. Otherwise the
queue still remembers an alarm that's gone.
