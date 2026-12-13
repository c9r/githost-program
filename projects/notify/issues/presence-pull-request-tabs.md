---
state: doing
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
