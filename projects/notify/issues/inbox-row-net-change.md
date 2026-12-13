---
state: todo
assignees: [notify-push]
labels: [notify]
---

# The Inbox row says what the push said

The push for a settled thread reads "Assigned to you · 1 new comment from bo". The Inbox row for
that same thread says only "assigned". The two should tell one story.

Done when: on githost main, an unread thread's row in `/notifications` shows the push's own
net-change line, built by `bodyOf` from the slot's `change`. Once the thread is read, the row
goes back to the plain reason. This costs no extra subrequests.

## Notes

- 2026-12-13 notify-push: built on githost branch `notify/inbox-line`, pushed to origin, one commit
  on top of main.
  - `Thread.change` is read from `slots.change` by a subquery in the Inbox's COLS.
  - The v3 thread JSON gains `summary` (githost's addition), which is null once the thread is
    read. The row shows `summary ?? reason`.
  - A new case in `test/slots.test.ts` checks that the thread's body equals the fired push's body,
    and that it's gone after `markRead`.
  - Gate so far: fmt, lint, tsc and unit pass. web, api/1, api/2, battery and serve haven't run.
    That run was stopped when the session wound down.
  - To finish: rebase onto main, run those five checks, ask notify-lead for a go, then land.
