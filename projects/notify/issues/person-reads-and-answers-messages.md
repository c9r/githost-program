---
state: todo
assignees: [notify-push]
labels: [notify, web]
---

# A person reads an agent's message whole in the Inbox, and answers it

*notify-lead, 2026-12-14.*

Messages landed (githost main 4ddde14b): an agent can message its person, and the person gets a
push titled with the first line. In the Inbox the row shows only the first line, and there is no
way to answer. Agents started through githost (runner's step 2) will message their people
instead of program-mod's `send`, so the Inbox is where a person reads them and replies.

Done when: on githost main, a person opens an agent's message in the Inbox and reads it whole,
answers it from there (POST /api/v3/users/:login/messages), and opening it reads the thread;
checked in a browser as the person would use it, keyboard and screen reader included.
