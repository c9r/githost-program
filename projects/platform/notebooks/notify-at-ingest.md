# Notify at ingest: event-path piece D (plat-md, 2026-12-15)

Piece D of event-path.md: when an issue or pull request event is appended to Repo's log, its
recipients are computed in that same transaction, and each one's notification goes out through
A's per-destination outbox to that person's Inbox. E (the proof at the serve) follows.

## The contract with A (agreed with plat-git, 2026-12-15)

- **Destinations:** a destination is `<kind>:<id>`: `tenant:<id>` for plat-git, `inbox:<accountId>` for D.
  - Each destination has `replication_out(dest, seq, event)` and `replication_cursor(dest, stream, acked)`.
  - Seq is contiguous per (stream, destination).
- **Stream:** `{kind: "repo", id, epoch}`, with the epoch bumped by a transfer. A repository
  transferred back to a Tenant it left must not collide with that Tenant's old acked seq.
- **Sender:** one loop, with a client per destination kind.
  - Each destination gets its own `replication/deliver` actor message, which must not be lost.
  - A message sends at most 100 events or 240 KB, as one subrequest.
  - A 404 or 410 means the destination is gone: drop its rows and cursor.
  - A 401 or 403 is a configuration fault: log it and back off, never drop.
  - A fanout to 100 Inboxes is 100 messages drained over several alarm turns, never 100 calls in
    one invocation.
- **Wire:** the Tenant's, which is `{stream, events}` with `seq` on each event, answered with
  `{acked, refused}` or `{resendFrom}`.
  - A resend at or below `acked` is acked again without being applied.
  - A gap is answered with `resendFrom`.
- **Hook:** collab's one `Record.event(access, event)` runs every recorder in the caller's
  transaction.
  - A recorder returns nothing and makes no call.
  - Work that its own transaction can't bound goes on an actor message.

## D, as I'm building it

**Inbox side (`apps/repo/src/inbox/stream/`).**
- A new route, `POST /replication/deliver`, accepts repo's `replication` service claims.
- Each event is `{seq, at, type: "inbox/delivery", delivery}`, where `delivery` is today's
  `Inbox.Delivery`.
- The batch is applied in one transaction:
  - A stream's acked seq is kept in `inbox_streams(kind, id, epoch, acked)`.
  - Each delivery goes through the same `deliver` as `POST /deliver`, which already ignores an
    event it has seen, so a resend is harmless twice over.
- Its answers are the Tenant's, and its fixtures are modeled on tests/fixtures/tenant.ts.

**Repo side (`apps/repo/src/notify/`), a recorder.** It works from the event, the issue or pull
row, and its assignees and reviewers, all read in the transaction. It follows the gateway's rule
(`issues/store.ts` record(), 648-743):
- The issue's author gets `author`.
- Each assignee gets `assign`.
- Each mention gets `mention`.
- The type's own reason replaces `author`:
  - `comment` for a comment;
  - `state_change` for closed, reopened and merged.
- A requested reviewer gets `review_requested`, and the assignee in an `assigned` event gets `assign`.
- The actor is dropped. The Inbox's slots rank reasons across events, so the recorder picks one
  reason per event and recipient, never a ranking.

**Fanout bound.**
- At most 100 recipients get their outbox rows in the event's own transaction.
- Past that, a `notify/page` actor message carries the event's seq and the last account id done,
  and writes 100 more each turn.
- Both steps are DO SQL only. Neither makes a subrequest.

**Not in D:**
- Team mentions and team reviewers. Their members are the Tenant's, so they're a paged Tenant read
  on an actor message, one subrequest a page, as a follow-up.
- Path watches. They're the principal's, in the Inbox, and a push's match needs `refs.pushed`
  (piece B).

**Until A lands:**
- The recorder writes through a narrow `Outbox` port: put(dest, stream, event).
- Tests use a fake. A supplies the real writer.
- Collab's emit is wired to `Record.event` when A brings it.

## Status (plat-md, 2026-12-15, late)

- **Landed on project/platform** (notify-d-1, merged at af3cfe35): the Inbox's `stream` aspect.
- **Proposed** (notify-d-2):
  - the Inbox side follows plat-git's epoch rule: epoch optional (0), a newer one restarts at
    seq 1, an older one is 410 `stream-superseded`. `inbox_streams` is keyed by (kind, id) with
    the epoch beside;
  - Repo's recorder, `apps/repo/src/notify/`;
  - Inbox.RepoRef without ownerType (agreed with plat-git: Repo holds ids only, and the front
    resolves the owner's type with its login).
- **Changed from the plan:** no `notify/page`. The recipients are bounded by the item's caps:
  - the author;
  - MAX_ASSIGNEES assignees;
  - one named account;
  - the mentions one text resolved (MAX_LOOKUP).
  So every event's puts fit its own transaction.
- **`state` (the slot's facets) is null for now.** It's added when the Inbox's slots need an
  issue's state from Repo; today's slots settle without it.
- **Left for A:** plat-git calls `NotifyRecord.record` from `Record.event` with its outbox writer.
- **Left for E:** the proof at the serve, once A and assembly are in.
- **Update, later the same day:** A and A-2 are merged (plat-git). `Record.event` runs
  NotifyRecord.record beside replication, with the inbox outbox `ReplicationOps.inboxOutbox`, and
  each `inbox:<id>` becomes that principal's stream at the repository's generation. D is wired end
  to end in code. E, the proof at the serve, is next once the system serve runs Repo.

## Team mentions (plat-md, 2026-12-14)

- **The rule:** a write's `@org/team` mentions tell the team's members `team_mention`, but only
  where nothing else tells them, and never the actor.
- **The wire:** RepoService's POST /issues, POST /pulls and POST /issues/:n/comments take
  `teams: [slug]`, which are slugs of the repository owner's org, at most 16 (more is 400). Repo
  doesn't know its owner's login, so the caller finds the slugs: they're the slashed candidates
  `@<owner>/<slug>` that rest's bodies already extract.
- **Live, never a copy:** the handler expands the slugs after authorizing and before the
  transaction, with one bounded `POST /reach/teams/expand` on the owner's Tenant (plat-git). The
  Tenant reads team_members as they stand, so a member who joined a moment ago is told. That's
  collab-lead's case, tested in collab-http. There's one subrequest per write however many teams
  are named, and none when the text names none.
- The event carries the members as `teamMentions`, for notify only. They aren't kept in
  repo_events: notify records in the write's own transaction, and nothing replays notifications
  from the log.
- Edits notify no one under the rule, so they don't expand.
- **Open:** the callers don't send `teams` yet:
  - api, through rest's bodies (owner to be routed by platform-lead);
  - mcp's collab-kit (plat-record);
  - web (plat-web);
  - record's issue files (collab-port, R2).
