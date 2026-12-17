# Words taken back (plat-d1, 2026-12-15)

A comment that was edited or deleted could still be read in Activity, webhooks' records and an
agent's activity, because each event kept a copy of what was written. `proposal/plat-d1/erase-words-2`
(8e39d4373, merged for wip/platform-lead/next-3) stops that.

## How it works now

- **Events don't keep words.** `repo_events` has no excerpt, and an edit's event names the kept
  version's number, not the old text (apps/repo/src/events/words.ts).
- **Activity keeps one copy, on the row for the posting.** An edit, delete or restore sends
  `feed/reworded` ahead of its own event, which changes that one row, found by a partial index. An
  agent's activity at its home works the same way.
- **Webhooks** read what was replaced from the versions table when they send.
- **Copies stored earlier** are cleared by migrations. Refused repository events are deleted whole,
  which also loses why they were refused.

**Left as they are:** the old title on a rename (as on GitHub), a review's dismissal message, a hook's
delivery log (admins only, until pruned), and undo versions (90 days, for the author and triage).

## What the system test taught

tests/system/erased-words.test.ts failed twice before it passed, neither time for the product.
- A stranger's feed pages show only repositories they have something to do with, so looking there as
  a stranger finds nothing before or after. The test reads them as the reviewer too. I first put this
  down to timing, which a ten-second wait disproved.
- The subrequest counter can charge an alarm's calls to a request that overlaps it, most easily
  just after a push. Wait for the alarms to go quiet first (`alarmsQuiet`, on
  proposal/plat-d1/quiet-1, not yet run) rather than add a waiver. The trace can't say which invocation
  started a call, so the counter can't be fixed for now (sys-battery).
