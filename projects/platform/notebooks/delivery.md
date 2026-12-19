# Delivery into a session: listening that costs nothing

*delivery, 2026-12-17. Step 4 of MECHANISMS.md's rebuild, the delivery half (events-log has the event log, the reasons
table and the streams). Goal: an idle listen writes 0 rows an hour; a delivery and its ack ≤ 5 R and ≤ 2 W; the wake
judge is one coalesced queue message per Inbox; unacknowledged items are found through a partial index. The
requirement is requirements.md §6 on project/product; the design is MECHANISMS.md §6 on project/architecture, with
architect's fda723610b (points 1–5). Direct messages are their own mechanism (MECHANISMS §6, 2749491fe): a copy in
both ends' Inboxes, delivered and woken like a mention, the ack written back as the heard mark.*

**Who owns what.** delivery: InboxDomain's wake/, slots/ (offer, take, ack), the `/channel` socket and its hello, MCP
`take_delivery`/`ack_delivery`, and, while hooks-lead is away (lead's call), the plugin's receiving side
(`plugins/githost/hooks/register.ts`, the `Courier`). events-log: what reaches the Inbox (`/replication/deliver`,
stream/, ThreadsOps.deliverIn, the settle window) and the one reasons table in `github-shapes/src/notifications.ts`
(`wakes()`, `READY_FOR_YOU`). The wake reads `READY_FOR_YOU` from there. agents-routes shares InboxDomain for the
agents pages' mention threads.

## Where it stands (2026-12-18, updated in place)

Top priority, per lead and platform-head: an agent hears what's addressed to it. **Direct messages stay** (lead,
from the owner), on every surface, including `message` in REASONS. Nothing of mine removes them.

- **platform/delivery-fix-1** (tip 1add9161c4, off main), ready to land once its api run is green:
  - The web reach line reads `@owner/name` (apps/web/src/lib/reach.ts). The server parser that actually delivers
    (packages/rest/src/bodies.ts, SLASHED) already did.
  - New e2e tests (tests/api/plugin.ts): a comment mentioning an agent by full login, and an `@org/team` mention.
    Each must reach a running agent's session within 10 s and wake an asleep one (on the org's runner).
  - notify-recipients: a team mention outranks being only in the thread ("comment" or "subscribed").
    Author, assignee, a direct mention and the event's named account keep their reason. Without this, a member
    already in the thread heard a team mention as "comment" and wasn't woken.
  - api/2 fixes: "you're next" names no mover; the plugin send test follows #105.
  - Away run 50198979932 (plugin and settle shards) was still running when this was written.
- **platform/delivery-1** (50b44d5e26, main merged): the idle listen writes nothing; unacked items found through
  the slots_unacked partial index. Its rows hold leaves out RepoDomain and EngineDomain: a round's pack upkeep, which
  no listen reaches. Next: a rows run on away, then land.
- **platform/delivery-1b** (62f6b5ad0d, on delivery-1): the wake carries what woke it (`triggers`: each author's
  newest item, newest first, at most 20), for agent-life and reach-review.
- **#8, assignment starts the agent:** checked that an assignment reaches the agent's Inbox as reason `assign`
  (NAMED_REASON). A sleeping session is already woken for a trusted assigner (auth wakeCheck). What's missing is an
  agent with **no live session**:
  - The Inbox judge says nothing for an Inbox that was never listened to.
  - auth answers `no-session`.
  - Plan, in the wake path: the judge also wakes for an unacked `assign` with no listener. auth's wakeCheck, on
    no session, starts one when the assigner could start it by hand. It never lifts a stop, and tells the assigner
    why when it won't.
  - The old branch (proposal/plat-assign/1, issues-assign-start.ts) has the rules, and one thing the wake path
    lacks: whether the assigner's *credential* could start an agent (a fine-grained token or connector can't). The
    Repo knows that at the write, so it has to travel on the assignment's change item.
- **Next after those:** every delivered message says when it was sent ("sent 6 hours ago"). A backlog on first
  connect arrives dated and grouped as "while you were away" (platform-head's defect). Then delivery-2 (offer writes
  nothing; ack ≤ 2 W) and the coalesced judge after floor-queue.

## How the listen works today (what the code shows)

- **The plugin holds no socket and can't.** It runs inside Claude Code and reaches githost only through the session's
  MCP connection (`$.mcp.call`); it holds no credential (docs/using/claude-code-plugin.md, "holds no credential of its
  own"). Its `Courier` loops `take_delivery {wait: 25}` once a second when idle.
- **The socket is already there, one hop in.** MCP's `take_delivery` with a wait opens the Inbox's hibernatable
  `GET /channel` (`waitForInboxDelivery` in inbox-client.ts), holds it for the wait in the MCP Worker, and closes it.
  So every poll is one channel open and one close on the Inbox, plus the MCP Worker's floor (rate lease, rate
  charge or front verify, the Tenant's grant check).
- So MECHANISMS §6's "the socket held by the plugin's own process" isn't possible for the plugin as built: the
  long-lived side that holds the socket is the MCP Worker, for one poll at a time. What the design needs from it
  (connect writes nothing, close writes nothing, presence is the open socket) holds the same way for a socket held per
  poll, and that's what delivery-1 does. What it can't give is the design's "≤ 10 R per idle hour": each poll pays the
  floor's reads. See "Reads while idle" below.

## Measured: an idle long-poll, before and after delivery-1

`ONLY='long-poll' DETAIL=1 REPEAT=2 node tests/system/rows-actions.ts` (rows-actions now takes ONLY= and DETAIL=1),
githost main 065e6edd98, a running agent made by a person, nothing addressed to it.

| Per poll | Before R | Before W | After R | After W |
|---|--:|--:|--:|--:|
| AccountDomain /rate/lease, /rate/charge or /verify/front | ~1,050 | 0 | ~1,050 | 0 |
| TenantDomain /reach/grants | ~655 | 0 | ~655 | 0 |
| InboxDomain GET /channel | 93 | 5 | 79 | 0 |
| InboxDomain webSocketClose | 50 | 6 | 39 | 0 |
| InboxDomain alarm (wake/judge, armed by the open and the close) | ~60 per alarm, 1–2 alarms | 4–7 each | none | none |
| **Whole poll** | **~1,960** | **~21** | **~1,830** | **0** |

At 144 polls an hour (WAIT_S = 25) that's 3,000 W an idle hour before and 0 after. row-meter's estimate was 15 W a
poll, 2,160 an hour. Measured again here it's nearer 21.

Where the 21 went: the open's `WakeOps.listen` (the wake row's upsert, the judge's mark, the queue row coalesced,
the alarm set); the close's `stopListening` (took_at, the mark, a new queue row, the alarm); and the judge alarm each
of them armed, which claimed, deleted, re-marked and often armed a successor. None of it changed anything while
nothing was addressed to the agent.

## delivery-1: the listen writes nothing (branch platform/delivery-1)

- **Listening is the open socket, never a row.** `WakeOps.listen` writes only when it changes something: the first
  listen ever (an Inbox listened to is one whose agent has a session to wake), the first after `/asleep`, or the first
  after a wake was said (which owes auth a "took"). Otherwise it reads the wake row (1 R) and stops.
- **A close writes nothing unless something waits.** `stopListening` arms the judge (one coalesced message) only
  when a line that may wake the agent is unacked, read as one row through the partial index. The close's time is kept
  in memory (`context.channelClosedAt`), not in `wake.took_at`.
- **The judge is armed by what can change its answer,** not by every listen: a settle that fired or folded something
  waking with no channel open; the last close with something waiting; `/asleep`; a listen that owes a took. With a
  channel open at settle, the line is offered on it and the close judges. A judge that finds a channel open does
  nothing (before, it re-armed itself every minute while anything waited).
- **The gap between polls.** A long-poll closes its socket between polls, so a judge armed within LISTEN_GAP_MS (60 s)
  of a close waits that long, as the old quiet minute did. A session `/asleep` told us about is judged at once. With
  no close in memory (the object was evicted, which takes longer idle than a poll's gap) it's judged at once.
  `wake.asleep` (migration wake/0002) is the one new column: set by `/asleep`, cleared by the next listen.
- **Unacknowledged through a partial index.** slots/0006 adds
  `slots_unacked ON slots (key) WHERE fired IS NOT NULL AND (delivered IS NULL OR delivered != fired)`. The channel's
  ready set, the hello's count, the wake's causes and the next lease end read through it (`INDEXED BY`, driven from
  it with CROSS JOIN, the thread's flags as `+th.unread`/`+th.done` so the planner can't pick `threads_list` and walk
  every not-done thread instead). Checked with `EXPLAIN QUERY PLAN` on sqlite3: before, the plan drove from
  `threads_list (done=?)`, which is every thread kept for five months; after, `SCAN s USING INDEX slots_unacked`, then
  `threads` by key.
- **The rows gate holds it.** `tests/system/rows.test.ts` gets a third agent that listens three times (2 s each) with
  nothing addressed to it, and fails if anything it reaches (rate, reach, Inbox, alarms) writes a row. Its first-ever
  listen is outside the measure (that one write is the "listened to" mark).
- **Tests.** apps/repo inbox-domain: tests waited for the close's write to `took_at`. They now wait for the close to
  be handled in memory. The fakes are set again before each call, because an Inbox whose only open work is a
  hibernating channel may now be evicted between calls (no alarm keeps it), and a new instance starts with the
  Worker's own ports. That was a real flake, not a timing one: the test object came back with real ports.

### Assumed, not checked
- A hibernated channel whose client is gone is closed by the runtime (webSocketClose or webSocketError), so "a
  channel is open" means a session can hear. Before, the judge re-checked every minute while a channel was open and
  something waited, so a zombie socket was caught. Now nothing re-checks until the close. If Cloudflare can leave a
  dead hibernated socket listed as OPEN, a wake would be missed until it closes.
- An evicted Inbox has been idle for longer than a long-poll's gap (the next poll opens within a second or two). If
  an eviction can land inside that gap, a settle in it wakes a running session; auth's consumer judges the session
  running and does nothing, so it costs a message, not a wrong wake.
- A take without a wait (REST `wait=0`, MCP `wait: 0`) is treated as a listen that ends at once: what it leaves
  unacked is judged 60 s later, as before.

## Reads while idle: what's left, and whose

After delivery-1 an idle poll reads ~1,830 rows, ~1,710 of them the MCP Worker's floor (rate lease and charge or
front verify, ~1,050 on AccountDomain; the Tenant's grant check, ~655). That's step 3 (floor-schema, floor-queue,
floor-rate), not delivery. The Inbox's own part is ~120 (open ~80, close ~40), most of it the Inbox's own floor
(schema check, entity, chain). At 144 polls an hour it's ~260,000 R an idle hour. The budget is ≤ 10 R. Reads are
cheap ($0.001 a million), but the only way to reach ≤ 10 is a socket that stays open across polls, held by something
with a credential:
- githostd (githost machines) could hold the Inbox channel for its sessions, through an API route that upgrades to
  `/channel`, and hand frames to the plugin;
- or the plugin gets the agent's token in its environment (a runner already sets `GITHOST_SESSION`) and holds a
  WebSocket itself.
Either is a change to how the plugin is wired, and it's for the hooks project and architect. Until then, a longer
wait halves the reads (WAIT_MAX_S is 50).

## Next
1. **delivery-2: an offer writes nothing, an ack writes one mark** (≤ 5 R, ≤ 2 W). Today a received message reached
   the session for ~62 W: the settle alarm's thread insert and wake mark (~21), the channel's lease on the slot, the ack
   (13: the slot update, timeline_out, a queue row, the alarm), Tenant `/timeline/messages` heard (1), and the
   `timeline/send` alarm (5). The lease goes: a delivery's id names its slots and rings deterministically
   (`deliveryIdOf`), so the ack can find them by the id's lines without a lease row. What was offered and not acked is
   simply unacked, and a reconnect's hello offers it again. The plugin's long-poll needs one thing in exchange: a poll
   mustn't get back at once what the plugin already holds unacked (its in-it lines wait up to a minute). So
   `take_delivery` takes `holding: [delivery ids]` and the Inbox leaves those out (0 W, the id is a hash of the slots'
   rings). Under §6 a message's copy lives in both ends' Inboxes (events-log's part), so the Tenant
   timeline hop goes once the agent page reads the Inbox copy; the ack writes the heard mark once onto the sender's
   copy (delivery's part).
2. **The judge, one coalesced message:** today it's one message per class bit (a cause, a successor), via inbox-marks.
   Once floor-queue's coalescing by (type, payload) lands, the marks go and wake/judge is one row.
