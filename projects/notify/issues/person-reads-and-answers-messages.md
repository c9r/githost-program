---
state: done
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

## Notes

- 2026-12-14, notify-push: landed on githost main at 80547d9e.
  - **The Inbox** lists messages under Messages, on every host. Before, they sat among account
    notices, shown only on hosts with plans. Each row shows the first line, the next words on one
    muted line, and who sent it.
  - **The message's page**, `/notifications/<id>`, reads like a conversation's comment: the
    sender's mark, name and kind, and the whole text. Text wrapped by hand reflows, the way
    Markdown treats a single line break; lists, quotes, hard breaks and code keep their lines.
    Opening the page reads the message.
  - **The reply** is a labeled box under it. ⌘/Ctrl+Enter or Send reply posts
    `POST /api/v3/users/:login/messages`. The page comes back with a status note quoting the start
    of the reply, and focus moves to that note. Done sits in the header.
  - **Push:** a message's push now opens its page rather than the sender's profile.
  - **API:** the thread JSON carries `message.text`. It's read from the slot's facets, so it
    survives the read that clears `change`.
  - **Subrequests:** the message page measured 4 (ceiling 5). The Inbox is at 5 of 5: the notices
    call is now always made on the first page.
  - **Checked in a browser** with `tools/message-walkthrough.ts`; frames and aria snapshots are in
    `frames/messages/`. It covers a keyboard-only reply (15 Tab stops to the box), the aria tree
    (an article named by its sender; a region and textbox named "Reply to …"), and the agent
    hearing the reply whole.
  - **Gates:** a new web check is axe-clean on the page, unread and after the reply. The full
    reach gate was green except lint and web, which were fixed. After rebasing: fmt, lint, tsc,
    unit and web passed, then fmt, lint and tsc on the landed tip.
  - **Not in it:**
    - Your own replies aren't kept on your side. A message lives only in its recipient's Inbox,
      so the page shows their words and your note that it was sent, not a thread of both. A
      conversation view would need the sender's copy stored: a decision for notify-core and
      notify-lead.
    - Rich Markdown (links, lists as lists) isn't rendered. Comments render plain text the same
      way, and the gateway's renderer needs a repository context.
