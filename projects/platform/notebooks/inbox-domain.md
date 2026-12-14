# The Inbox as a Domain: aspect map

*plat-md, 2026-12-14. For platform-lead's rebuild (do-actor-plan.md step 4, carrier.md, do-convention.md).
Behavior to keep: notify-lead's `projects/notify/notebooks/inbox-port.md` on project/notify. Code:
githost branch `plat-md/inbox-domain` once there is any.*

## Where it stands

The Inbox today is one class, `src/events/inbox.ts` (about 1,230 lines), with RPC methods and an alarm of
five retention passes. Its storage helpers live in `events/slots.ts`, `events/wake.ts`,
`events/channels.ts`, `events/mutes.ts`, `push/*`, `search/involve.ts` and `stats.ts`. Its schema is
`INBOX_MIGRATIONS` (`inbox.ts`): an inline baseline plus the `inbox/`, `retention/`, `push/`, `notify/`,
`stats/` and `kinds/` folders. `src/watches/store.ts` is the Repo's, not the Inbox's: the Inbox keeps its own
copy of a principal's watches (`inbox/0007`).

## Aspects, and the tables each owns

| Aspect (`src/inbox/<aspect>/`) | Owns | Today written also by | Resolution |
|---|---|---|---|
| `threads`: the notification list, reads, done | threads, changed, seen, marks | slots (`fireSlot`, `lookSlot`, `ackDelivery`), presence (`markViewing`), slots' `touched` (changed) | slots and presence call `threads` ops (`ring`, `look`, `read`) rather than writing the rows |
| `slots`: settling, folding, the agents' channel (take/ack, leases) | slots | Inbox `asleep` (raw lease UPDATE) and the slots prune pass, mutes (`clearMuted`) | asleep's release and the prune become slots ops; mutes calls `slots.dropMuted` |
| `wake`: when an agent that isn't taking is woken | wake | none (one module) | as is; reads `slots` through an exported read |
| `watches`: the principal's copy of its watches | watches | slots (`last_rang_at`) | `watches.rang(id, at)` op |
| `decisions`: open decisions asked of the principal (record feed) | decisions | none | as is |
| `involved`: involvement search snapshot | involved, involved_fts | none | as is |
| `mutes` | mutes | none | it writes slots and push_queue today; it calls their ops instead |
| `push`: devices, the push queue, presence, stats | devices, push_queue, viewing, stats | mutes (push_queue), slots' settle (`queuePushes`) | settle calls `push.queue`; mutes calls `push.dropMuted` |
| (composition) | queue (the actor queue), _retention until the queue replaces it | | |

Five tables have more than one writer today: threads, slots, push_queue, watches and changed. Each
resolves to its owning aspect's ops, as above. That is the ownership test's allowlist for the Inbox
(architect's step 0), and the port empties it.

## The actor queue: what goes on it

Only ordered or scheduled work (do-convention.md §2). Each type is keyed and coalesces: the work is in the
rows, and a message is a pointer.

| Message | Ordered or scheduled, and why | Replaces | Cost (subrequests) |
|---|---|---|---|
| `slots/settle` | scheduled: at the earliest due slot (5 s / 30 s / 60 s, ceiling 5 min) | the `settle` pass | 1 (`readersOf`, one tenant a turn) |
| `wake/judge` | scheduled: a minute after a take, then backoff | the `wake` pass and `judgeWake`'s `retainBy` | ≤ 1 (the wake send) |
| `push/drain` | scheduled: after a settle that queued pushes | the `push` pass | ≤ 8 (`PUSH_PER_TURN`) |
| `retention/threads`, `retention/slots` | scheduled: periodic, a page of 2,000 | the two prune passes | 0 |

The alarm stays ≤ 10 subrequests by declared cost (1 + 1 + 8), as notify-lead's note requires.

The tail of every fetch and alarm arms the alarm from the queue. That also closes the case plat-actors
patched in fixes3: a wake send that throws on a request path (settle via deliver, `asleep`) can't leave
the next look unscheduled.

## Routes (the edge), replacing the RPC methods

Callers move to a typed client, `inbox-client.ts`, aspect by aspect. A method's RPC delegate is removed a
deploy after its last caller moves (carrier.md).

| Route | Aspect | Today | Callers |
|---|---|---|---|
| `POST /deliver` | slots (+ threads for account notices) | `deliver` | notify-deliver consumer, v3 invitations, runner sessions, messages |
| `POST /feed` | decisions | `feed` | notify consumer |
| `GET /threads`, `GET /threads/:id`, `GET /threads/count` | threads | `listPage`, `get`, `count` | notifications.ts |
| `POST /threads/read`, `POST /threads/:id/read`, `POST /threads/:id/done`, `POST /subjects/read`, `POST /marks` | threads | `markAllRead`, `markRead`, `done`, `readSubject`, `mark` | notifications.ts |
| `GET /take`, `POST /deliveries/:id/ack` | slots | `take`, `ack` | notifications.ts (the plugin's long poll) |
| `POST /asleep` | slots + wake | `asleep` | Account.sessionMoved |
| `PUT /watches/:id`, `DELETE /watches/:id`, `GET /watches` | watches | `putWatch`, `removeWatch`, `watches` | v3-watches |
| `GET /decisions`, `GET /decisions/repos` | decisions | `decisionsFor`, `decisionRepos` | user-decisions |
| `GET /involved`, `GET /open-work` | involved | `searchInvolved`, `openWork` | metaapi, retire |
| `GET/PUT/DELETE /mutes…` | mutes | the six mute methods | v3-mutes |
| `GET/PUT/PATCH/DELETE /devices…`, `POST /devices/:id/test`, `POST /viewing`, `GET /stats` | push | device methods, `testDevice`, `viewing`, `stats` | v3-push, presence |

The construction guard and the claims credential are the edge's (plat-d1, plat-record). The Inbox is
addressed by its principal (`idFromName(login)` today; by account id with scoped agents).

## Invariants pinned only by unit tests (notify-lead)

Each is ported with its test, against the new aspects:
- An unread thread rings again only when its reason rises in PRIORITY (`slots.test.ts`).
- Goal and message lines never fold; a goal is superseded by the next goal, a message never (`slots.test.ts`).
- Waking is judged on what waits unacknowledged, not on what fired; only an Inbox ever taken from asks
  (`wake.test.ts`).
- A hook's notice wakes as its pusher would (`wakeAuthors`, `wake.test.ts`).
- A refused wake send is unmarked (`unsayWake`, 61cae181; `wake.test.ts`).
- Also ported: `webpush`, `push-api` and `push-copy` tests.

## The interleaving account (to write per aspect)

Awaits on anything other than this object's storage, from the survey:
- `slots/settle`: `Tenant.readersOf` (between the `dueSlots` read and the write; `fireSlot` re-checks `due`).
- `wake/judge`: the wake send (marked before, unmarked on failure).
- `slots` take: `crypto.subtle.digest` and the ≤ 50 s wait (the generation and the ready lines are
  re-read after each); the took send.
- `push/drain` and `testDevice`: the push service `fetch` (no transaction spans the drain loop; each row's
  outcome is written after its own send).
- `deliver` runs settle inline: under the queue that becomes an enqueue, and only the drain settles, which
  removes the inline/alarm overlap.

## Open questions

- Rebuilt in place or written fresh: being decided with architect (platform-lead, 2026-12-14). The map
  holds either way.
- `stats/0001` names counters (`delivery:inbox`, `plugin`, `nil`, `fold`) that nothing writes: keep the
  table to push counts only, or write them.
- `wake/0004`'s `held` column is unused: drop it in the port's migration.
