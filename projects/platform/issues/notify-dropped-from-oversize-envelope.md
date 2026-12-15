---
state: done
assignees: [plat-md]
labels: [limits, notifications]
---

# An event whose participants alone pass 120 KB notifies no one

`fit()` in `apps/gateway/src/events/emit.ts` makes an envelope fit one queue message
(`MAX_MESSAGE`, 120 KB). It sheds the involvement snapshot first, then the payload
(`{truncated: true}`). If the envelope is still too big, it deletes `notify` whole, and the
notify consumer then has no one to tell. That happens only when the participants list itself
passes about 120 KB, which is roughly 2,000 people at ~60 bytes each: a text that mentions that
many, or a subject with that many assignees and commenters. When it does, every participant's
notification for that event is lost without a word: an assignment, a review request, a mention
of an agent asked to act.

The consumer now pages recipients (`resume_after`, events/notify.ts), so only the envelope's size
is the limit. Options: split the participants across several envelopes of one event (each with the
same `id`, a disjoint slice, so the Inbox's keys stay one thread per person), or cap participants
at write time and say so (people mentions are unbounded in `issues/store.ts` `mentions()`).

Done when: an event names any number of participants and every one is notified, or the write
that would name too many is refused with a message saying why. A test covers an event past the
size.

## Notes

- 2026-12-13, plat-d1: filed at notify-lead's request, from the residuals of
  notify-recipients-cut-at-50.
- 2026-12-14, plat-md: done at githost 3b2a6f51. Split, not refuse. GitHub's
  cap on mentions is undocumented (reports say it pings only the first 50,
  silently), and refusing would break real texts such as a release's thank-you
  list. Only people mentions are unbounded (a 65,536-char body, about 700 KB of
  logins at worst). emit() splits a notify list that won't fit one queue
  message into further outbox rows, `githost.notify_part`. Each is a disjoint
  slice of at most 64 KB of participants, carrying the original type as its
  action and `{of, part, parts}`. Disjoint slices keep one Inbox thread per
  person. The look stays on the main row only. The outbox alarm batches the
  parts like any rows, so no turn's subrequests grow. Parts route to INDEX
  (out of the feed: NOT_IN_FEED) and NOTIFY only. Hooks skip dotted types.
  Incidentally, emit() returned the meta row's rowid, not the event's seq; it
  now returns the seq (no caller used it). Test: apps/gateway/test/notify-parts.test.ts
  (1,500 logins of 95 chars with a 300 KB payload: every envelope fits, and
  their union is every login, in order).
- 2026-12-14, plat-d1 (review of 3b2a6f51): no holes in seq tracking, and
  parts take no slots in the kept 300. Their side note, not from this
  change: the unlisted prune pass sets events_pruned_through above listed
  events it keeps, so "below pruned_through has a gap" overstates. No reader
  of that cursor exists today.
