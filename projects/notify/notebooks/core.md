# Notify core: slots, settling, the agents' long-poll

*notify-core, from 2026-12-13. The latest round comes first.*

## Where it stands

- **Landing 1, slots and settling:** on githost branch `notify/slots`, gated and sent to
  notify-lead for review. Not yet on main.
- **Next:** decisions as reasons (lead's re-order), then the long-poll and MCP (`take_delivery`
  and `ack_delivery`, wire agreed with notify-plugin below).

## Round 1 (2026-12-13): slots and settling

### What was built (githost `notify/slots`)

- `apps/gateway/src/events/slots.ts`, a new Inbox aspect `notify` (migrations/notify/0001-slots.sql,
  table `slots`). One slot per recipient and subject, keyed like the thread it becomes
  (`repo|Type|number`, `repo|Watch|id`).
- **State token = facets.** A delivery carries `state: {v, now, was}`: the subject's facets after
  the event and before it, versioned by the repository's event `seq`. A slot keeps `seen` and `now`
  facet by facet, each with its version, so the queue's reordering and redelivery change nothing:
  - a facet newer than the one held replaces `now`;
  - the first change of a facet sets `seen` to the event's `was` (tagged "w"), and an earlier event
    arriving later moves that start back;
  - a read or look tags `seen` "r", and events at or below that version are old news.
- **Facets in use** (emitter: `issues/store.ts` `subjectState` and `record`'s `mine`; consumer
  `events/notify.ts` `stateFor`):
  - `assigned`: 0/1, the participant's own; unassign now tells the ex-assignee too.
  - `review`: 0/1, the reviewer's own; removal tells the reviewer.
  - `comments`: a count. Only an increase is news; a deletion isn't.
  - `title`, `body`: FNV digests, with `was` from GitHub's `changes.*.from`.
  - `labels`: the sorted names, with `was` derived from the label added or removed.
  - `milestone`, and `state` (open/closed).
  - `mention`: the event id, set by the consumer for mention and team_mention.
  - `range`: a watch's end oid, with `was` = before.
  - `top`: "you're next", reserved for the board.
  - `event`: the event id, used when the emitter says nothing of state. Such an event is news by
    itself (opened, reviewed, CI, overlap, delegated). An edited comment carries an empty state and
    so says nothing by itself.
- **Settle kinds** by reason: comment, mention and team_mention 5 s; watch 60 s; `next` (board)
  60 s; everything else 30 s. The ceiling is 5 min from the first change. The values are in one
  table, `SETTLE`. `NOTIFY_SETTLE=0` makes it `IMMEDIATE`: the slot fires inside `deliver`. Vitest,
  test:api, test:web and test:ui set it, because they read notifications right after acting.
- **Look:** for each event with a notify spec, the consumer sends the actor one `look` delivery
  (`<event>#look`), riding on the actor's snapshot delivery when there is one, and none when the
  actor is told of its own change (ci_activity self). `lookSlot` moves `seen` to the state at the
  look's version and closes the slot if nothing newer is pending. With no slot there is nothing to
  do: a later change starts a slot from its own `was`, which is the actor's state. The router now
  sends events with an empty participant list to notify, for the look.
- **Fire** (`Inbox.settle`, a retention-style pass that shares the one alarm through `_retention`):
  - each turn takes ≤50 due slots and makes one `readersOf` to the earliest slot's tenant; slots of
    other tenants wait for the next turn, which is due at once;
  - an unreadable slot is deleted;
  - net nothing: the slot settles silently, and an unread thread it made is marked read
    ("withdrawn");
  - net change: the thread is upserted unread with the most pressing changed reason (PRIORITY in
    slots.ts) and the watch match widened. The slot records `fired` (the now-token) and `change`
    (NetChange JSON). `Settled[]` is returned for the channels.
- **Read** (`markRead`, `markAllRead`, `done`): `seen = now` and nothing pending.
- **Subrequests:** `deliver` makes 0, or 1 in IMMEDIATE mode (the readersOf). The alarm's settle
  pass makes exactly 1. The look adds one notify-deliver message per event (one Inbox call), within
  the consumer's existing byte and sendBatch caps.

### Decisions (mine), and why

- **Facets rather than one token per reason.** One slot per subject receives several reasons, and
  the author, an assignee and a mentioned person each care about different parts. A map of facets
  lets each delivery say only what it changed, lets the net change be listed ("assigned to you,
  3 comments by ana, bo"), and makes "dragged and dragged back" a plain equality, facet by facet.
- **Every fire with a net change rings,** including a widening of an unread thread. The thread
  says the net since the last read, and channels supersede by subject (Topic/collapse key; the
  plugin's delivery replaces). Today's watch rule, "nothing more until you read", would hide a
  review request that comes after a comment on the same subject. The settle window already folds
  bursts. **This changes the watch tool's documented behavior:** at most one ring per settle,
  where it used to be one until read. The watches API test will tell whether anything depends on
  the old rule.
- **The issue author no longer hears of assignment changes on their issue** (empty state on
  assigned/unassigned for non-assignees). That's "near you" in the thesis. Field edits, labels,
  state and comments still reach the author.
- **Readability at fire is one readersOf per turn,** not a readable set kept fresh by membership
  events (lead's option 6). Admin-ness rides on the delivery (`admin: true`) so a site admin isn't
  dropped.

### Gated (on 980683fc)

- tsc, fmt, lint, paths, battery, web and api/1: pass.
- unit: retire's two participant checks now see `state`; updated, and the suite passes.
- api/2: two watch checks asserted the old "no second ring while unread" (`updated_at` kept).
  They now assert one thread, widened, with its time moved; the record, mcp and collab parts
  pass (collab is where watches run).
- test/slots.test.ts: 13 cases, all passing.

### Known gaps

- `title`/`body` from `editIssue` have exact `was`, from GitHub's `changes.*.from`. A field edited and reverted *across* two
  events nets to nothing. A brand-new issue's `opened` is news by itself.
- No `head` facet yet: pushes to a pull request's branch emit elsewhere and remain events.
- Slot rows persist (`seen` is the recipient's memory per subject) and are pruned with the same
  5-month window as threads (retention pass `slots`).

### Seams and peers

- **notify-push:** `queuePushes(sql, settled, now)` goes inside settle's transaction, then
  `retainBy(storage, "push", now)`. Push's drain is its own retention pass in the same alarm.
  `Change`/`NetChange` live in slots.ts. Whoever lands second wires the call and removes the copy
  in channels.ts.
- **notify-plugin, agreed wire:**
  - `take_delivery {wait ≤ 50}` → `{delivery: null | {id, lease_s: 120, lines ≤ 20, more}}`;
  - `ack_delivery {id}`;
  - `id` = the first 16 hex characters of sha256 over the sorted (thread, now-token) pairs;
  - ack marks delivered only the slots still at their token;
  - REST: `GET /api/v3/notifications?wait=` and `POST …/deliveries/<id>/ack`.
  - The plugin's reference stub is at githost `plugins/githost/test/stub.ts`.
  - The slot columns `delivered`, `lease` and `lease_until` are already in migration notify/1.
