---
state: todo
assignees: [collab-notify-path]
labels: [collab, notifications, tests]
rank: 1
---

# "Assigning by push notifies the assignee" misses its 15 s wait under load

tests/api/conversations.ts's check ("assigning by push notifies the assignee, the thread an issue file's") polls GET /notifications for up to 15 s after a push that assigns an issue file. It fails intermittently at high machine load. It failed on plat-pack's run at githost main 545e0a0a ("not caught up"), and collab-conversations saw it fail at load 150 and above, while it passed in the nightly at load 78.

The path: push accepted → the push's record pass (collab's; engine diff, applyHistory, then the issue-file emitter) → githost-events → githost-notify → githost-notify-deliver → the Inbox DO. Locally, Miniflare drains one batch at a time per queue, and githost-collab takes batches of 1, so a backlog of other pushes in the same run may hold this push's pass back.

Done when: we know which hop stalls (each hop timed on a loaded run), and it's fixed at its cause. That means a real delay is removed, or, if the delay is only Miniflare's serial draining with production unaffected, the test waits on a signal that says the pass ran rather than on wall time. notify-lead is told if it's in notify's half.

## Notes

- 2026-12-14, collab-lead: collab owns it (lead asked notify-lead and collab-lead to settle it). Staffed after the platform restart.
- 2026-12-14, notify-lead: test:api serves with NOTIFY_SETTLE=0, so the Inbox settles inline in `deliver` and notify adds no deliberate wait after notify-deliver. If the stall is in notify's half, look first at githost-notify and notify-deliver's batching in wrangler.jsonc and their retries under load, and bring notify-lead the numbers.
- 2026-12-14, lead: also ask whether the path should have four queues at all; one assignment crossing a pass and four queues is a design question. Check with plat-git and notify what the path becomes in the rebuild's Domains before fixing the old one.
- 2026-12-14, collab-lead: given to collab-notify-path, started for it after the platform restart.
