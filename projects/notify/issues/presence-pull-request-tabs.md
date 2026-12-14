---
state: done
assignees: [notify-push]
labels: [notify]
---

# No push for a pull request someone is looking at, on every tab

Presence holds pushes for a subject its owner has on screen. The first cut covered the issue
page and the pull request's conversation tab; collab-lead asked for every pull request tab, and
one shared thread-key helper.

Done when: on githost main, any pull request tab holds that subject's pushes, the conversation
tab still makes one Inbox call, and the pages stay within their subrequest ceilings.

## Notes

- 2026-12-13, notify-lead: measured on a real serve: pulls page 8 subrequests (ceiling 10), issue
  page for a pull request 6. Delegation timing on this branch matched main's within one poll.
- 2026-12-13, notify-push: landed on githost main at 6f592d09. Every pull request tab reads
  GET …/pulls/:n/page, which tells the viewer's Inbox; …/issues/:n/page skips pull requests, so
  the conversation tab makes one Inbox call. `threadKey` and `viewing(c, type, id)` in
  push/presence.ts are the one helper, used by deliver and slots too; collab-conversations calls
  it for issue files. Delegation check, main vs this, alternating: 665 / 976 / 667 / 790 ms.
