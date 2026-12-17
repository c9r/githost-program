# An event the home can't apply (stream-refuse-1)

*plat-record, 2026-12-17.*

## Why

A single `account/session` moment that a CHECK constraint rejected stalled githost/lead's account stream for half an hour. The grant changes queued behind it stalled too. The cause: an event that threw failed the whole batch, and the sender retried that batch forever.

## What stream-refuse-1 does

Each event is applied in a savepoint of its own (a nested `transactionSync`).

**One that throws:** it's rolled back alone, refused, acked past, and kept whole in `rejected`. Before, `rejected` cut each event at 4 KB; now it keeps the event whole for 90 days.

**One that narrows authority** (platform-lead's ask) is handled by `AUTHORITY` in ingest-ops.ts:

- **deny:** `account/grant`, `account/revoked`, `account/retired`, `account/deleted`, for agents only.
  - The agent's grant row keeps its version, and its limits are set to the unreadable marker. Everything then refuses the agent `no-grant`, and `ReachAskersOps.changed` tells the repositories that hold its grant.
  - A grant at that version or newer undoes the denial: the agent's next grant, or this event replayed.
  - If the deny itself throws, the stream stalls.
- **stall:** `account/chain`, `repo/visibility`, `repo/deleted`, `repo/removed`. The batch fails as it did before.
  - Why not deny here too: denying the agent can't narrow a supervisor's reach, and it can't take a repository's listing back from public.

**Replay:** a site administrator lists and replays refused events.
- `GET /api/v3/admin/accounts/:login/refused`
- `POST …/refused/replay {stream, seq}`

Each is one fixed Tenant call (`/ingest/refused`, `/ingest/replay`, S(api, admin)). The operator docs are in docs/selfhost/upgrading.md, "Events a home refused".

## What it rests on (unchecked)

- auth itself refuses a revoked or retired agent's tokens, so the home's grant is the second check, not the only one.
- A repository drops the agent's cached grant on `changed` before its next authorization.
- No other account-stream event narrows authority. `session`, `plan` and `caps` don't, as I read them.

rev-auth was asked to review all three.

## Open

- **Replay ordering.** A replay applies as of now. A versioned grant can't regress, but a state event (a rename, a description) replayed late overwrites anything newer. The operator chooses what to replay. Replay could instead skip anything a later event of the same stream has superseded, but nothing tracks that yet.
