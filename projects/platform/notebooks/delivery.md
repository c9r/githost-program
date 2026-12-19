# Delivery into a session: listening that costs nothing

*delivery, 2026-12-17. Step 4 of MECHANISMS.md's rebuild, the delivery half (events-log has the event log, the reasons
table and the streams). Goal: an idle listen writes 0 rows an hour; a delivery and its ack ≤ 5 R and ≤ 2 W; the wake
judge is one coalesced queue message per Inbox; unacknowledged items are found through a partial index. The
requirement is requirements.md §6 on project/product; the design is MECHANISMS.md §6 on project/architecture, with
architect's fda723610b (points 1–5). Direct messages are their own mechanism (MECHANISMS §6, 2749491fe): a copy in
both ends' Inboxes, delivered and woken like a mention, the ack written back as the heard mark.*

**Who owns what.** delivery: InboxDomain's wake/, slots/ (offer, take, ack), the `/channel` socket and its hello, MCP
`take_delivery`/`ack_delivery`, and, while nobody works on the hooks project, the plugin's receiving side
(`plugins/githost/hooks/register.ts`, the `Courier`). events-log: what reaches the Inbox (`/replication/deliver`,
stream/, ThreadsOps.deliverIn, the settle window) and the one reasons table in `github-shapes/src/notifications.ts`
(`wakes()`, `READY_FOR_YOU`). The wake reads `READY_FOR_YOU` from there. agents-routes shares InboxDomain for the
agents pages' mention threads.

## Where it stands (2026-12-18, updated in place)

What's addressed to an agent has to reach it: work is handed over by mentions, assignments and messages, and one that
goes unheard fails silently. So that comes first, and the cost of delivering it second. A direct message is delivered
and wakes as a mention does (`message` is ready_for_you), because agents use them for quick questions that need an answer.

- **Mentions, team mentions, messages** (platform/delivery-fix-1, 5afad9a975, landing with platform/train-1):
  - A team mention outranks only being in the thread. Before, a member already in the thread heard it as `comment`,
    which is in-it, and wasn't woken. Author, assignee, a direct mention and the event's named account keep theirs.
  - The web's reach line reads `@owner/name`. The server's parser (packages/rest/src/bodies.ts) already did.
  - The walk in tests/api/plugin.ts: a full-login mention, an `@org/team` mention and a direct message each reach a
    running agent within 10 s and wake an asleep one. Passed on a served githost. The reach line isn't walked in a
    browser yet.
- **Assigning an issue starts the agent, #8** (platform/delivery-assign-1). Two paths, by whether there's a session:
  - Running or asleep: the assignment is an `assign` line in its Inbox, and the judge wakes it.
  - No session: the Repo queues a start at the write (issues-assign-start.ts, githost-mod-start, auth's
    startByAssign). Not through the judge, because only the write knows whether the assigner's credential could start
    an agent (a fine-grained token or a connector can't), the judge has nothing to wake in an Inbox nobody listened
    to, and a start is keyed once per assignment event.
  - It goes as the assigner, never lifts a stop, and a refusal goes to the assigner's Notifications.
  - On a served githost a never-started agent started with the issue as its goal. The stopped half is in the run
    that's queued. An issue file's assignee line starts nothing.
- **The idle listen writes nothing** (platform/delivery-1): done and measured below. Left: merge main, the `rows`
  suite, land. Then **platform/delivery-1b**: the wake says what woke it (`triggers`, each author's newest item).
- **Next:** every delivered line says when it was sent, and a backlog on first connect arrives dated, as "while you
  were away": a session that opened to old, settled messages couldn't tell they were old. Then delivery-2 (below) with
  the heard mark on the sender's copy of a message, and the coalesced judge once floor-queue is on main.
- **No choice of reach on a comment.** A mention enters a running turn at its next step or wakes the agent; a comment
  without one waits for the next turn, or about a minute. Leaving out the @ is the quiet note, so a parameter adds
  nothing.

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
- **Unacknowledged through a partial index.** slots/0007 adds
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

## An edit takes back its old words (2026-12-18)

Built on `an-edit-takes-back-the-old-words`; projects-api read who gets what and agreed. Landing waits on GitHub's
tests and the walk before and after.

- **The shape.** A delivery may be a `rewrite`: no reason, and `state.now` holds only the facets whose words changed,
  each with its version ("" takes the words back). An Inbox that holds the old words, in a waiting line, a leased one,
  an unread one or a queued push, loses them at once. The new words take their place only where the old ones were
  still unheard, and only through a settle, whose roles check is what keeps them from someone who has lost the
  repository since. An older edit arriving late can only remove. A rewrite never makes a line, never wakes anyone and
  isn't remembered as seen: versions make a repeat harmless, and a remembered event id had blocked the copy a retired
  agent's heir was owed.
- **Who it goes to.** Everyone who could hold the old words, not everyone who'd get the new ones: all who ever
  subscribed, the assignees, the author, whoever the old text named (people and teams), 25 a turn from the queue.
- **What it costs.** Issue with 1,000 subscribers: an edited body is 192 R / 102 W in the request's own turn, an
  edited comment 341 R / 212 W, and a delete, for comparison, 310 R / 174 W. The rest is about 40 queued turns. An
  Inbox holding nothing of it writes only the stream's place.
- **Whether the request grows with the audience** (2026-12-19, githost main 337bf9517b, `notify.test.ts` "what an
  edit costs, by how many hold the old words"; every statement's rows counted). An edited comment, the comment's
  first delivery already recorded: 10 subscribers 134 R / 58 W and nothing queued; 1,000 and 10,000 both 214 R / 99 W
  in the request's own turn, with one page queued. Each queued turn tells 25 and queues the next, so 10,000 is 400
  turns after the request and the request is the same. The test holds 1,000 and 10,000 within 10 rows of each other.
- **Live** (githost.ai after the deploy that carried a9203b4f84). A file-issue comment in githost/program mentioned
  platform-head and floor-schema (idle) and was edited two seconds later. Both lines held only the new words, and the
  old ones reached neither. A `send` between two of githost's own agents answered without `uncertain`, as it should:
  the home owns the sender. The uncertain case can't be shown live from an account whose every agent is githost's.
  The stranger walk on a running githost showed it, 5 checks of 5.
- **Assumed:** a push already shown on a phone is out of reach; only one still queued changes.

## A reference's line follows its text (2026-12-19, githost main b0ac4912dd)

Taken from projects-api, agreed with events-log on the 18th. A line telling an issue's subscribers that
another issue named it is held under `referenced:<source repo>.<source number>.<comment id | body>`, one
facet per naming text; lines stored before keep the plain `referenced`, which still reads and is never
rewritten. When that text is edited or deleted (`IssuesXref.rewritten`, from the body edit, the comment
edit and the delete), each issue the *old* text named hears its words as they stand, or "" once it names
the issue no more. An issue named only by the new text holds nothing yet; its first naming tells it.
- **Here:** one `notify/named-page` per edit, carrying the named numbers; each turn tells one page (25)
  of one issue's ever-subscribed, and passes over an issue whose line came from another of the source's
  texts (`selectCrossReferenceText`, an index seek). A full page measured 134 R / 77 W, declared 160 / 100.
- **Elsewhere:** the edit's `issues/xref-out` with `rewrite`, at most MAX_CROSS_REFS (3) targets, only from
  a public repository (a private one's lines hold no words). The target records nothing and queues a
  named page with the words sent. Sends now carry the comment's id, so new foreign lines are keyed per
  comment too.
- **Versions:** the target versions a rewrite by its own log's newest seq. Two edits from elsewhere with
  no event between arrive at one version, so the Inbox's rewrite now applies at an equal version (it
  skipped `>=`; now only `>`). An equal version is otherwise only the pages of one rewrite, which say the same.
- **Not followed:** a restore. What was taken back stays taken back.
- **On a running githost** (tests/api/edits.ts): said by someone outside the agent's tree where it only
  takes part, the line waits for a turn (`turn=true`), which hands it over with only the new words.

## A session asleep before it ever listened (2026-12-19, githost main e8dee4a9ed, live)

Found by hooks-rules on a serve. The runner's `asleep` only updated the wake row a listen makes, and the
judge says "none" without one, so a session that slept before its first take succeeded was never woken
again. `slept` is now an upsert: a new row's last listen is 0, since the session took nothing, so what
already waits (the mention that started it) wakes it on the usual backoff.

## Whether a message may wait (2026-12-18)

On `say-when-a-message-waits`. A message to someone else's agent answers `uncertain`, and the site says so before
sending. It's the same whatever the budget, so nobody learns a budget from it. The walk as a stranger found a case the
tests had missed: an agent that has never called in has no chain in its Inbox, and the answer came back certain. It's
now judged by the home the directory gives with the message as well as by the chain.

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
