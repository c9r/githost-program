---
state: todo
---
# A Project's burn-up chart: Insights' default, items done and to do over time

GitHub's Insights opens on a burn-up chart: over a time range, how many of a Project's items there are and how many are done, so you see scope growing and work finishing. githost's Insights has the current charts (by any field, column, bar or line) but not this one, and it's the first thing people see there.

**What it needs:** each item's history of being in the Project and being done. Items keep no such history today, so it starts from the Project's audit of changes: when an item was added, archived or removed, and when its Status changed or its issue closed. The chart reads a bounded summary (one row a day), never every change.

**Done when:** Insights opens on Burn up for a Project with history, over 2 weeks, 1 month, 3 months or a custom range, with a filter like a view's; a reader sees it without items from repositories they can't read, and is told how many were left out; it's used signed in at 390 and 1440, light and dark.

**Assumed, unchecked:** that the audit has enough to rebuild the past from today on. Work before the audit began can't be charted, and the chart says where its history starts.

Started 2026-12-18.
