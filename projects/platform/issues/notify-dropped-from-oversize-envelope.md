---
state: todo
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
