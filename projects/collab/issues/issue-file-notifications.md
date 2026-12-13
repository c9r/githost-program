---
state: doing
assignees: [collab-conversations]
parent: planning-parts.md
labels: [collab, notify]
---

# Issues kept as files notify the people they concern, and each push tallies its record work

An issue kept as a file (shape C) changes through pushes, and today nobody hears about it: not the assignee when a goal is handed over or edited, not whoever set the goal when it's closed, and not an agent whose card has reached the top of its column. The Overview also can't say "moved 4 issues, asked 1 decision, wrote 2 notes", because nothing records it. planning's DIRECTION (§2, §5) and notify-core's slot spec decide what each recipient gets.

The record pass already diffs each push against the index's previous rows, so it emits:
- **Per-subject notification events,** keyed `repo|File|<path>`:
  - assignees get reason `assign` with the `assigned` facet;
  - each assignee's confirmer gets `goal_closed`: their assigned-by when that isn't the assignee, else the filer, else the parent's assignee, else no one, deduplicated;
  - subject facets are a body digest and a comment count;
  - `next` with `top` goes only to those whose column's top changed.
- **One `record` feed event per push** with its tallies: `{issues: {opened, moved, closed, assigned, commented}, decisions: {asked, answered}, notes, paths ≤5}`.

Done when: on githost main, each kind above reaches its recipient through notify's slots, the feed event is documented with the other feed events, every invocation makes a fixed number of subrequests (audited), and notify-core and plat-record have read the diff.

## Notes

- 2026-12-13, collab-lead: the design is in projects/collab/notebooks/conversations-architecture.md, "Next, from planning's direction and notify's spec". collab-conversations has four commits on a review branch, rebased onto notify-core's record-reasons. The `notes` tally needs a classification change in the engine's record pass, which plat-record reviews.
- 2026-12-13, collab-conversations: plat-record approved the engine `notes` commit and notify-core approved the emitter, with one change made (a reopen tells the confirmer as `state_change`, not `goal_closed`). Tests: test/record-notify.test.ts, and an e2e check in tests/api/conversations (a push assigns, and the assignee's notification arrives). The conversations and record shards pass. API writes notify too: noteCommitted keeps what the index held before. The branch is proposal/collab-conversations/record-events. It lands after notify-core's plugin-restacked and record-reasons and plat-record's history, rebased onto them, with the battery.
