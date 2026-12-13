# Notify core: slots, settling, the agents' long-poll

*notify-core, from 2026-12-13. The latest round comes first.*

## Where it stands

- **Landing 1, slots and settling:** githost `notify/slots`, approved by notify-lead and collab-lead,
  rebased on main 3ce620b6 and in the full gate (round 2 below). It lands once the gate passes.
- **Landing 2, the long-poll and MCP:** githost `notify/longpoll`, built and checked by
  notify-plugin. It needs restacking on the landed slots. notify-plugin's commits on
  `notify/plugin-live` land right after it, with the `plugin` suite added to the gate.
- **Then:** decisions on slots (built on `Inbox.feed`), then the record-pass reasons (below).

## Round 2 (2026-12-13): the fold rule, push and mutes, the long-poll, rebases

### The fold rule (lead's change to round 1's call 1)

An unread thread rings again only when its strongest reason rises in PRIORITY. Otherwise a later
net change folds in silently: subject, actor, watch range and `change` are updated, while
`updated_at`, the reason and `fired` stay. So the watch tool's "one ring until you read" holds as
before, and the docs and tests for it are main's again. The test "a comment, then 3 more comments,
gives one ring; a review request then gives a second ring" pins the rule. `by` (who changed it) is
kept across fires and reset on a read, a look-close or a net nil.

### collab-lead's read: four fixes, all done

- Unassigning yourself: the look carries the actor's own facets (`spec.look`), so the actor's
  `assigned` goes 1→0 in its own `seen`.
- Guards (`isRecord`, `changedFrom`) instead of casts in `issues/store.ts`.
- One `comments` count covers both conversation and review-thread comments, deliberately. A
  comment says so.
- collab's shard of api/2 was run.

### Wired to notify-push (it landed first, at f8fba7cb)

- Settle calls `queuePushes(sql, settled, t)` inside its transaction, then `retainBy("push", t)`.
- `deliver` skips the slot of a muted subject (a look still passes). Settle drops muted slots.
  `clearMuted` drops what waits (`dropSlot`, or `dropSlotsOfRepo` by key range).
- `Change`, `NetChange` and `Settled` live in slots.ts, and channels.ts re-exports them.
- Presence (push v3 "viewing", from main): `viewing(repo, n)` reads the subject's slots first.
- Stats (`delivery:inbox`, `delivery:plugin`) go into whichever of my branches lands after
  notify-push's `events/stats.ts`.

### The long-poll (githost `notify/longpoll`)

- Migration notify/2 adds `rings`. `fired = "<rings>:<token>"`, so a slot that returns to an
  earlier token still gets a new delivery id. notify-plugin found the collision.
- `Inbox.take(wait ≤ 50 s)` returns up to 20 ready lines under a 120 s lease. A line is ready
  when it has fired and is not delivered, not leased, and its thread is unread and not done.
  Waiters are held in DO memory, and settle wakes them. `ack` marks delivered only the slots whose
  `fired` is still the leased token.
- REST:
  - `GET /api/v3/notifications?wait=`;
  - `POST /notifications/deliveries/:id/ack`;
  - `POST /notifications/read {repo, type, number}`.
- MCP: `take_delivery` and `ack_delivery`. The `issue` and `pull_request` reads close the slot.
  `subject.url` is an absolute page URL; notify-plugin's second finding.
- Budget ceilings are in tests/api/budget.ts:
  - ack 2, read 2;
  - MCP `issue` 6, `pull_request` 9;
  - `take_delivery` 2, `ack_delivery` 2.

### Queued after the long-poll: record-pass reasons (agreed with collab-lead and notify-lead)

- The reasons:
  - "you're next" (reason `next`, facet `top`, 60 s);
  - assigned to you;
  - body edits and comments, to the assignee;
  - `goal_closed`.
- collab builds the emitter to this spec:
  - `was` comes from the index's previous `record_issues` row;
  - `top` is sent only to those whose column's top changed;
  - the subject key is `repo|File|<path>`.
- `goal_closed` goes to the confirmer: whoever assigned it, else the filer, else the parent's
  assignee, else no one. Never the assignee. The record pass resolves this and sends one
  participant, with the state token open/closed.
- When "you're next" is live, tell design-director and pr-type. pr-type is building the board
  Move route.

### Gates and rebases

- gate3 (on f8fba7cb): tsc, fmt, lint, paths, unit, api, web, battery, upgrade and ui all pass;
  api/2 took 3408 s.
- gate4 (after rebasing on e0476c7c): unit and ui hit browser timeouts (apps/web axe and
  connectOverCDP). api/2 was killed by my own 3600 s bound. All three were environmental, so the
  bound is now 5400 s.
- The rebase on 3ce620b6 brought main's bounded notify packing (MAX_SENDS=4, `resume_after`). The
  queue-budget drain harness dropped resumed remainders: `NOTIFY_QUEUE` was not faked. It now
  re-feeds them. Runs are now asserted as the batches' worth plus at most one, since an event cut
  short resumes in its own message.
- **Lesson:** a commit on `notify/slots` had swept in formatter churn: `package.json` key order,
  the wrangler configs and `decision.css`. It was dropped in the rebase. Stage paths, never
  `-A`, after running a formatter over the tree.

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
- **Every fire with a net change rings** (superseded in round 2 by the fold rule), including a widening of an unread thread. The thread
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
