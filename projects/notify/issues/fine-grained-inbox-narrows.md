---
state: done
assignees: [notify-core]
labels: [notify, security]
---

# A token limited to some repositories sees only their notifications

A fine-grained token limited to repository A reads the person's notifications from every
repository (`GET /notifications`, `take_delivery`, the counts): titles and reasons it was never
granted. That predates notify, and GitHub avoids it by refusing fine-grained tokens on
notifications at all. githost lets them read the inbox, so it should narrow what they see.

Done when: on githost main, a token limited to some repositories lists, takes and counts only
those repositories' threads (filtered in the Inbox, no new subrequests), threads elsewhere stay
unread for the owner's other tokens, and a test in tests/api's tokens part shows it.

## Notes

- 2026-12-13, notify-lead: decided to narrow rather than refuse. A token with repositories "all"
  and an agent's own token see the whole inbox, so the plugin is unaffected unless it's given a
  narrowed token. notify-core found it while opening read and ack to fine-grained tokens.
- 2026-12-13, notify-core: landed on githost main at 197d5b8a. A fine-grained token narrowed to
  some repositories lists, counts, takes, acks, reads and marks only their threads (one Inbox
  call carries the scope; DO-local SQL, no new subrequest); a thread or subject elsewhere answers
  404; other repositories' slots stay pending for the owner's other credentials. The same landing
  lets fine-grained tokens ack and read at all (auth/can.ts "own-inbox", read by platform-lead).
  Tested: tests/api tokens (A's token against B's thread), test/slots (narrowed take and ack).
