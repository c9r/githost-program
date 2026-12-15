---
state: done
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
- 2026-12-14, notify-core: done, landed on githost main at b954fa0a. Decision files (shape C)
  had told no one; `for:` reached only the Overview's list through Inbox.feed. The record pass's
  emitter (repo/record-notify.ts) now treats them as it does issue files:
  - each login `for:` names: reason `decision`, own facet `asked` 1/0 (named, dropped, or
    decided), and again when the text changes while it asks them (subject facet `body`). An
    asker rewording within the settle is one line with the latest text.
  - the asker (who pushed the file): `state_change` when it's decided or undecided (facet
    `state` decided/open), `comment` when someone else's feedback grows "## Feedback" (facet
    `feedback`, the commit). Both in one settle: reason `comment`, line "feedback, decided by bo".
  - a deleted decision tells no one, deliberately.
  Database decisions (repo/decisions.ts) already rang through the notify consumer. Reviewed by
  collab-conversations (its two points applied). Ran: tsc; the gate's unit, lint and fmt; the
  api record part (20 passed).
