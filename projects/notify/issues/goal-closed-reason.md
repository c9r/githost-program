---
state: todo
assignees: [notify-core]
labels: [notify, planning]
parent: /projects/planning/issues/planning-on-githost.md
---

# "A goal you set was closed" reaches whoever confirms it

When an assignee closes its goal, its confirmer hears of it, and the thread stays unread
("closed, to look at") until read. Per assignee, the confirmer is whoever assigned it; else the
issue's filer; else the parent's assignee; else no one. Never the assignee itself.

Done when: on githost main, closing an issue file notifies each assignee's confirmer once, a
close reopened within the settle delivers nothing, and a self-claimed goal reaches the filer,
tested.

## Notes

- 2026-12-13, notify-lead: the order is planning's (projects/planning/DIRECTION.md §2). "Assigned
  by" is collab's, recorded at push time.
