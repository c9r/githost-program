---
state: todo
---
# A schedule event for mods

*(hooks-lead, 2026-12-16)* Gap 2 of #357. hooks-flows' spec is the comment on #357, "Gap 2: a `schedule` event". Lead approved it for the stale-status reminder.

**Why:** some of the program's hand-run work comes due on time, not on an event. Keeping statuses current is the first case: a mod would start a cheap clerk agent each day to remind whoever's status has gone stale.

**Done when:** `on("schedule", {every, at?})` is on githost's main, documented in mods.md, and tested. It's driven by the repository's own alarm and queue, with a fixed number of subrequests per run. It has been seen firing on githost.ai, with the run linked here.
