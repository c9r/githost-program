---
state: todo
---
# A bypassed merge says so in the merge box's Merged state and on /activity, as it does on the timeline

Follow-up to #373 (audit-seen). Since 96dbf4d70, a merge past its base's rule says so in its REST answer, in MCP's merge text, in the audit log, and on the pull request's timeline ("merged this as 4e1f, bypassing the rule on main: failing check test, merge queue required"). Two places a person reads a merge still show a plain one:

- **The merge box's Merged state** (`MergeBox`, `GET /pulls/:n/merge`'s box). It reads "rhea merged this into main as 5e6f5e6f." with no bypass. The box would need the merged event's `bypass` (Issues.Bypass) or a field of its own.
- **/activity's merge row** (`pulls.merged` in the feed, lib/feedrows.ts). The `pulls.merged` event payload doesn't carry `bypass` yet. Its words should come from `bypassParts` (apps/repo/src/merge/merge-bypass.ts), so all four places say it the same way.

Holds when: both show the bypass with what was skipped, with a test for each and a shot of each.
