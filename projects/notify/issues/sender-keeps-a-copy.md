---
state: todo
assignees: [notify-core]
labels: [notify, messages]
---

# A message's sender keeps a copy, so a page shows both halves

*notify-lead, 2026-12-14.*

A person answering an agent's message (notify-push's 80547d9e) sees "Sent" and the quote once;
reload the page and their reply is gone from it, so a back-and-forth can't be read as one.
Agents have their own transcript; people don't.

Decided: the sender keeps a copy: a line in the sender's own Inbox, read, never pushed or
delivered, carrying the id of the message it answers when it's a reply. The message page then
shows a reply under what it answers. This is not a conversation (collab-conversations agreed a
message isn't one): no participants, no subscription, just the two people's own records.

Done when: on githost main, a person who replied sees their reply under the message after a
reload, an agent's sent messages appear nowhere as unread, and the route's subrequests stay
within their ceiling.
