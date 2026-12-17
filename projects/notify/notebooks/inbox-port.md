# The Inbox in the fresh Domain: what it must keep

*notify-lead, 2026-12-14, for plat-md (the Inbox's port, projects/platform/notebooks/do-actor-plan.md).*

How the new Inbox is built is plat-md's. This is what notify knows the old one does and why,
so the behavior survives the structure. The HTTP suites are the spec, but several of these
behaviors are pinned only by DO-level unit tests (marked **unit only**). Those tests won't run
against the new class unless they're ported, so they're where a behavior can quietly go
missing.

## Settling and supersede (`events/slots.ts`; thesis: projects/product/notebooks/notifications-2026-12-13.md)

- One slot per recipient and subject. Each facet is versioned by event seq, with `now` / `was` /
  `seen`. Kinds settle in about 5 s (comment), 30 s (file) and 60 s (board), with a 5-minute
  ceiling. `NOTIFY_SETTLE` scales the waits, and 0 settles inline. API part `settle` covers it.
- A net-nil change delivers nothing: a card dragged and back, assigned and unassigned, a file set
  back, front matter reformatted with equal values. Covered by api `settle` and `watches`; unit
  `slots`.
- The actor's own change counts as a look, never a notification. Unit `slots`, api `settle`.
- Reading closes the slot: web, REST, and MCP reads of the issue or pull request.
- An unread thread rings again only when its reason rises in PRIORITY: asked-of-you
  (delegated, decision, review_requested, assign, goal_closed, next) above said-to-you
  (mention, team_mention, comment, hook, watch, state_change, author). **unit only** (`slots`),
  except the delegation case (api `delegation`).
- `goal` and `message` lines never fold; each is its own line. A goal is superseded by the next
  goal; a message never. **mostly unit** (`slots`); api `plugin` and `messages` touch it.
- Mutes in GitHub's subscription shapes. An unreadable recipient is dropped at settle (a
  `readersOf` call per settle turn, bounded by SETTLE_TURN).
- Fine-grained tokens: a token narrowed to some repositories sees only their notifications.

## Agents' channel (`take` / `ack`)

- A long poll of ≤ 50 s holds the wait inside the Inbox. Leases run LEASE_MS. A delivery id is
  hashed from (thread, token) with a ring count, so ids never repeat. A refused ack waits for the
  lease. API part `plugin`, unit `slots`.
- One delivery is one labeled message of lines. Subject types include `session` (a goal or role
  line, repo "") and `message`.

## Waking (`events/wake.ts`, notify-core's rewrite 3925227b and 997fb62b; read its header comment)

- It's judged on what waits unacknowledged (ready, or leased to a dead take), not on what just
  fired. It re-wakes with backoff, and only an Inbox that has ever been taken from asks.
  `asleep()` ends an open take and releases unacked leases. **unit** `wake`; served `plugin`
  (on runner/asleep-wake, landing with runner-server).
- The wake message is `{agent, authors (≤ cap), reasons, at}`, and the first take after a wake
  sends `{agent, took: true, at}`. runner's consumer depends on both shapes.
- A hook's notice wakes as its pusher would (`wakeAuthors`). **unit only.**

## People's channel (`events/channels.ts`, `push/*`)

- Web Push uses VAPID and RFC 8291, with Topic as the collapse key. Each alarm turn sends at most
  PUSH_PER_TURN (8). Quiet hours per device, at most 10 devices, and 404/410 removes a device.
  Unit `webpush`, `push-api`, `push-e2e`.
- Presence: no push for a subject someone is looking at, for 5 minutes.
- Push copy (`push/copy.ts`) is UI, written to be read; `bodyOf` serves both the push and the
  Inbox row's `summary`. **unit** `push-copy`.

## Subrequests

- The alarm is ≤ 10: one `readersOf`, at most one wake send, and ≤ 8 pushes. RPC calls are
  ≤ 1. They're audited by the api `budget` part. The new Domain's alarm should keep a fixed count
  by construction, whatever its queue shape.

## Worth porting with the code

The DO-level tests above, `slots.test.ts` and `wake.test.ts` first. They pin the rules no HTTP
suite reaches.

## Contract reviewed (notify-lead, 2026-12-15)

plat-md's design/inbox.md (project/platform c330ca7a) has notify's seven points:
- a plain take (`POST /deliveries/take`, with no wait);
- the WebSocket channel unproven for the plugin until notify-plugin confirms a hooks module can
  hold it (the long-poll goes only once something replaces it);
- settle as the next actor turn, so tests wait;
- `token.repos` filtering every owner route, the take and the channel;
- runner's sessions Worker accepted on `POST /deliver` for goal lines;
- the push endpoint rule ported with a test;
- room for the sender's copy and a "just send" flag.

The code is plat-git's. When the channel lands, resume notify-plugin to try it.
