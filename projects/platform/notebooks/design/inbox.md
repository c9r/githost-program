# Inbox: the target

*plat-md, 2026-12-14, for system-design.md. The target, not today. The aspect map, queue design
and ported invariants are in ../inbox-domain.md (approved by lead), and this builds on them; what's
new here is placement, claims per route, and the wait without a long-poll.*

## Which Worker defines it, and why

**repo**, the core services Worker. (Open question 1 below.)
- Its own code needs one secret: the VAPID private key, to sign Web Push. A DO runs with its
  defining Worker's env, so the definer holds VAPID. It must not be auth, which keeps only
  credentials and the principal key. It must not be a public front (api, mcp, web, git), which
  handle untrusted input.
- Its callers are the fronts (api's notifications, mcp's take, web's list and count) and
  background work (the notify-deliver consumer, Account's asleep). The fronts bind it
  cross-script, and the consumer runs beside it in repo.
- Each Inbox is one principal's, keyed by account id, `"i" + accountId`. Nothing in it is
  per-repository. It sits in repo because repo is where the core's DOs and their consumers live,
  not because it hangs off a repository.
- **repo never calls auth** (platform-lead, 2026-12-14: auth → repo only, so pushes and reads
  don't depend on auth being up). The Inbox's calls to Account, listed:
  - **the wake** (`wake/judge`): already a Workers Queue send (`githost-wake`, 1 subrequest), never
    an Account call. Its consumer, which calls Account's `wakeCheck`, then at most one author's
    Account for its chain, then the RunnerQueue, **moves to auth**. auth → repo for the RunnerQueue
    is the allowed direction.
  - **"took"** (the first take after a wake, which clears `unheard`): the same queue and the same
    consumer, in auth.
  - **settle's readers**: `Tenant.readersOf`, which is a Tenant read in repo, not Account.
  - Nothing else. Account calls *into* the Inbox (construct, delete, `asleep`), which is
    auth → repo.

## Aspects and the tables each owns

As in ../inbox-domain.md, each table with one writer: `threads` (threads, changed, seen, marks),
`slots` (slots, slots_state), `wake` (wake, wake_state), `watches`, `decisions`, `involved`
(involved, involved_fts), `mutes` (mutes; landed in piece 1's draft), `push` (devices, push_queue,
viewing, stats, push_state), `retention` (retention_state), and the composing `inbox` (inbox:
accountId, login, createdAt) with the actor queue.

**New: `channel`**, the agents' channel for take. It owns no table: it holds the open WebSockets,
and `slots` holds the leases. See "The wait" below.

## Routes

Each route is checked at the Inbox's own edge (inbox-auth.ts): the sealed principal claims from
auth, or service claims naming their issuer, purpose and `for`. "Owner" means principal claims
whose account is this Inbox's.

| Route | Purpose | Accepts | Bound |
|---|---|---|---|
| `POST /` | construct (migrate, insert) | service, issuer auth, purpose `inbox.construct` (account creation) | 0 |
| `GET /`, `DELETE /` | read; delete (deleteAll and alarm) | owner or service; service, issuer auth, `inbox.delete` | 0 |
| `POST /deliver` | a notification arriving | service, issuer repo (notify-deliver consumer, invitations, messages) or auth (account notices), `inbox.deliver` | 0 (sets marks) |
| `POST /feed` | open decisions | service, issuer repo, `inbox.feed` | 0 |
| `GET /threads`, `GET /threads/:id`, `GET /threads/count` | the list, one thread, the unread count | owner | 0 |
| `POST /threads/read`, `/threads/:id/read`, `/threads/:id/done`, `/subjects/read`, `/marks` | reading and done | owner | 0 |
| `GET /channel` (WebSocket upgrade) | the agent's take channel | owner (an agent principal) | 0 |
| `POST /deliveries/:id/ack` | ack a taken delivery | owner | 0 |
| `POST /asleep` | the agent's session went asleep | service, issuer auth (Account), `inbox.asleep` | 0 |
| `PUT/DELETE /watches/:id`, `GET /watches` | the principal's watches | owner; `PUT` also service, issuer repo | 0 |
| `GET /decisions`, `GET /decisions/repos` | decisions asked of them | owner | 0 |
| `GET /involved`, `GET /open-work` | involvement search, open work | owner; service, issuer auth (Account's retire) | 0 |
| `GET/PUT/DELETE /mutes…` | mutes (paged list, 100) | owner | 0 |
| `GET/PUT/PATCH/DELETE /devices…`, `POST /devices/:id/test` | push devices; a test push | owner | test: 1 |
| `POST /viewing`, `GET /stats` | presence; counters | owner | 0 |

Every request route makes no outside call except the device test. All outside work runs on the
queue, behind marks. So the fetch path's subrequest bound is 0 (1 for a device test), and the
alarm's is 10 by declared cost (settle 1, judge 1, drain 8).

## Typed client (`inbox-client.ts`) and its callers

`create`, `get`, `delete` (auth's account lifecycle); `deliver`, `feed`, `putWatch` (repo's notify
consumer and collab); `asleep` (auth's Account); `threads`, `thread`, `count`, `read`, `done`,
`marks`, `ack`, `mutes`, `devices`, `viewing`, `stats`, `watches`, `decisions`, `involved`,
`openWork` (api, mcp and web, each mapping its protocol onto them). The channel isn't a client
function: mcp forwards the WebSocket upgrade to the DO unchanged.

## The wait: Hibernatable WebSockets in place of the 50 s long-poll

Architect's workarounds item 6 (platform-lead: plan it in, don't port the long-poll).
- An agent's plugin opens `GET /channel` through mcp, which forwards the upgrade to the Inbox DO.
  The DO accepts it with `ctx.acceptWebSocket` and hibernates while nothing is ready. Nothing is
  held open per waiting agent: not the front's invocation, and not the DO's memory.
- When `slots/settle` makes a delivery takeable, its handler sends one frame ("ready", with the
  delivery) on each of the principal's sockets, read with `ctx.getWebSockets()`, then acks
  nothing: the agent acks over HTTP (`POST /deliveries/:id/ack`) as today, so taking stays
  idempotent and leased in `slots`.
- A socket that drops loses nothing. Leases are in `slots`, and the plugin reconnects and is sent
  what's ready on connect.
- `wake/judge` reads "is anything taking" from `ctx.getWebSockets().length`, in place of today's
  recent-take timestamp. That's the same rule (waking is judged on what waits unacknowledged, and
  only an Inbox ever taken from asks), with a better signal.
- The cost: the WebSocket message handler arms the alarm inline (backend-actor: no finally there).
  Hibernation's own limits apply: an auto-response for pings, and 32,768 sockets per DO, far past
  an agent's sessions.

## Queue

Unchanged from ../inbox-domain.md: `slots/settle`, `wake/judge`, `push/drain` must not be lost,
and `retention/prune` may be dropped. No sagas, marks with class bits, the no-op check, and bits
cleared in the first transaction. One change: settle also sends the channel frames, which aren't
subrequests (a WebSocket send from the DO to its own accepted sockets).

## Storage and its single writer

DO SQL only, written only by this Inbox's aspects (the ownership test's allowlist empties with the
port). No D1, no KV, no R2.

## Secrets its own code reads

`VAPID_KEYS` (push's signing key), plus repo's own service-claim private key for the calls it
makes: `Tenant.readersOf` in settle (the wake is a queue send and needs none). It verifies with auth's
and the issuers' public keys, which are plain vars.

## What moves, and what's dropped

- **Moves:** `src/events/inbox.ts` (RPC methods, five-pass alarm) becomes the aspects above.
  `events/slots.ts`, `wake.ts`, `channels.ts`, `mutes.ts`, `push/*`, `search/involve.ts` and
  `stats.ts` move into their aspects. `INBOX_MIGRATIONS` becomes each aspect's `.sql`, starting
  fresh at 0001 (nothing is deployed).
- **Dropped:** the long-poll take (GET /take with a ≤ 50 s wait); the `_retention` pass table (the
  queue replaces it); `deliver`'s inline settle; the RPC delegates; the per-name address
  (`idFromName(login)`), replaced by the account id.

## Open questions

1. **Inbox in repo, or a notify Worker of its own?** repo would hold VAPID beside the git core's
   keys. A small notify Worker (Inbox, the notify-deliver consumer, VAPID) keeps Web Push's key and
   outbound sends out of the core. That costs one more Worker's config, and it's on the
   notification path only. I lean repo, for one fewer Worker. The deciding question is whether
   lead wants the core Worker making outbound calls to the push services.
2. **mcp forwarding a WebSocket upgrade** to a cross-script DO. Check that the front's invocation
   ends at the 101 and isn't billed for the socket's life. I believe it isn't, but it should be
   checked on the first deploy.

## Who's asking (plat-md, 2026-12-15)

From notify's who-reaches-an-agent.md (project/notify), decided with lead and runner-lead:
- A delivery line carries the asker's `relation` to the agent (`person`, `tree`, `teammate`,
  `reader`) and their repository `role`; the wake message carries `writers`.
- Settle still makes one Tenant call: `readersOf`, extended to return each actor's role on each
  repository. teammate means the actor and the agent can both write there.
- `person` comes from the directory read (the agent's owner), with no call.
- `tree`: repo can't ask the Account. Recommended (to notify-lead, pending their answer): the
  Account pushes its agent's upward chain (bounded by depth) to the agent's Inbox by queue when it
  changes, and the Inbox marks lines from it `tree`. Peers and reports are then teammate or reader
  on the line (they hold to the turn's end) but still wake through the consumer's own tree check.
- The code is plat-git's (the Inbox body and the Tenant port).
