---
state: done
---
# e.work: a push hook hears the other work on the paths it changed

*(hooks-lead, 2026-12-16)* Gap 1 of #357. hooks-flows' spec is the comment on #357, "Gap 1: `e.work` on a `push` hook".

**Why:** githost lands by pushing straight to main. So "main changed code you're touching" and "the order things land in" come down to this: whoever's branch overlaps a landing hears about it. The overlap index knows who that is, but nothing passes it to a mod.

**Done when:** `e.work` (opt-in per hook) is on githost's main, documented in mods.md, and tested in its suites. Each push makes a fixed number of subrequests. It has been seen on githost.ai: a mod on githost/githost notifies the owner of an overlapping branch when main moves, with the run linked here.
