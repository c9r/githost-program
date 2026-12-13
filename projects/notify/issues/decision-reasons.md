---
state: todo
assignees: [notify-core]
labels: [notify]
---

# Decisions asked of you notify on the slots

"Asked of you: a decision" is the owner's daily reason. Decisions reach the Inbox through
collab-decisions-feed's `Inbox.feed`; they should settle and supersede like every other reason
(an asker rewording within the settle is still one push, carrying the latest question), and
feedback on a decision reaches its asker.

Done when: on githost main, a decision `for:` someone, and feedback to its asker, arrive as one
settled notification each, with a reworded decision folding into one, tested.

## Notes

- 2026-12-13, notify-lead: githost-product asked for this ahead of the long-poll; it waited for
  the feed, which is now on main.
