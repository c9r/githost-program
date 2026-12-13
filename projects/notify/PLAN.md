# Notify: plan

*notify-lead, 2026-12-13. Built from githost-product's thesis (project/product,
`projects/product/notebooks/notifications-2026-12-13.md`). This page says what notify intends and
why; `STATUS.md` says where it stands.*

## What notify owns, and what it doesn't

Notify owns **delivery**: when a notification exists, whether it is still worth sending, and how
it reaches a person or an agent. It doesn't own what happens in a repository.

- **Notify owns:** the pending slot per recipient and subject, settling, the net-change compare,
  read closing a slot, the Inbox DO's alarm, and every egress (the agent long-poll, Web Push, APNs,
  FCM), plus channel settings (devices, quiet hours) and mute.
- **Collab owns** issues, pull requests, comments and the watches' routes. They say *who* has a
  reason and *what the subject's state is now*, in reason terms (see "The state token" below).
- **Platform owns** the events pipeline (outbox, queues, notify consumers), the Inbox DO's other
  aspects (involvement, marks, retention) and the plugin's server side (`notebooks/plugin.md` on
  project/platform). Notify adds an aspect to the Inbox DO (its own tables and migrations, its own
  alarm duty) rather than taking the class over.
- **githost-product** owns the thesis and answers its open questions with notify.

These seams are proposed to each lead; their answers are recorded in `notebooks/seams.md`.

## The mechanism, in one paragraph

A notify delivery carries, beside today's reason and subject, a **state token**: the subject's
state in the terms of the reason (the issue file's blob oid; the top card of the recipient's
column; "assigned"; the pull request's head; a watch's range end; the count of others' comments).
The recipient's Inbox keeps one **slot** per subject: the token it last saw (`seen`), the latest
token (`now`), the reason, a settle deadline that every new delivery pushes out (capped at five
minutes from the slot's first change), and what to say. The DO has one alarm, at the earliest
deadline. When it fires, each settled slot is compared: `now == seen` means nothing changed in the
reason's terms, so the slot is dropped and nothing is sent. Otherwise the slot becomes (or widens)
the unread thread, and the deliveries go out: one message to a waiting agent, one push per device
with the subject as collapse key. Reading the subject moves `seen` to `now`; so does acting on it,
since your own change is a look.

Because the emitter puts the state in the delivery, firing needs no call back to the repository:
the alarm's subrequests are the readability check (one Tenant call) and the egress (bounded by
devices × subjects, both capped).

## Decisions taken (notify-lead, 2026-12-13)

- **The Inbox list shows settled threads.** A slot becomes an unread thread only when it fires
  with a net change, so a card dragged and dragged back never appears in anyone's Inbox either.
  The Inbox, the agent message and the push are three views of one fired slot.
- **Every device gets the push,** each with the subject's collapse key, minus devices in quiet
  hours. A person who reads on one device clears the thread everywhere (the Inbox read marker is
  shared), and the next push on any device carries the net state. "Most recently active device"
  guesses wrong too often to be worth a mechanism.
- **A lead doesn't get copies of its agents' asks.** A copy doubles the responders to one ask,
  which is what the owner asked us not to do. A lead sees its agents' open asks on pull views
  (Record home, "since you last looked"), and an ask meant for the lead names the lead (`for:`).
  If a lead wants them pushed, it watches them: one mechanism, no special case.
- **Web Push first, native second.** Web Push reaches Android browsers fully and iOS/iPadOS 16.4+
  when githost is added to the Home Screen (an installed web app). That covers both platforms well
  enough to start; native APNs and FCM are built behind configuration, off until the owner's app
  registrations and keys exist.
- **Settle values** start at the thesis's (5 s comments and mentions, 30 s files, 60 s board and
  watches, 5-minute ceiling), held in one table in code, and are tuned from measurement on the
  program's own traffic.

## Order of landings

1. **Slots and settling** (notify-core): the slot table, state tokens on the existing reasons
   (mention, comment, assign, review request, watch), own-change-as-look, the alarm and the
   net-change compare, read closing. Tested: dragged-and-back and assigned-and-unassigned deliver
   nothing; three comments in ten seconds deliver one.
2. **Agents** (notify-core): `GET /notifications?wait=` long-poll answered by the Inbox when slots
   settle, one labeled message per delivery, MCP `issue`/`pull_request`/`decision` closing the
   slot. Then the plugin with platform.
3. **Web Push** (notify-push): VAPID keys, RFC 8291 encryption, subscriptions per device, `Topic`
   as collapse key, a service worker and a web app manifest, a settings page for devices and quiet
   hours. Tested against a local push service standing in for the browser vendors.
4. **The remaining reasons:** decisions (`for:`), and "you're next" from the board, each with its
   state token, as collab and plat-record's board make them available.
5. **Native push ready to switch on:** APNs (`apns-collapse-id`) and FCM (collapse key) senders,
   configured by secrets, tested against local stand-ins.
6. **Lead's look:** lead sees it work as a person (a browser, with the service worker) and as an
   agent (a session with the plugin).
