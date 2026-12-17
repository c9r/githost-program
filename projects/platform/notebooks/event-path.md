# The event path in the port: plan and cost (plat-git, 2026-12-15)

This replaces the build order in `event-delivery-plan.md` for the repo Worker. That plan's design still holds: per-destination streams, an ack cursor, resendFrom, refused events acked past. What changed is the state of the code.

## Where it stands

- **Tenant's receiver is built.** `POST /replication/deliver` applies a batch in one transaction, answering `resendFrom` on a gap and `{acked, refused}` otherwise. It applies `repo/created|renamed|visibility|removed`, `feed/event`, `review/upsert|removed` and the Account events. It is tested.
- **Account's sender is built** (plat-retire, `apps/auth/src/stream/`). It's the template for Repo's.
- **Repo has a log and no sender.** Writes append to `repo_events` in their transaction (`repo.created|edited|deleted|transferred`, and the whole `issues.*` and `pulls.*` set from collab's aspects). But nothing reads the log, translates it or delivers it.
  - The delete saga waits on `repo_event_cursor` for the 'tenant' stream, which nothing writes. A real delete stops at "drained", and only the test gets past it by writing the row.
- **Pushes record no event.** refs and packs emit no `refs.pushed` yet, so there's nothing to give a push feed or `pushedAt`.
- **Tenant's feed, reviews and views routes answer 501.** Their tables exist and are only written. Tenant has no alarm or actor queue, so it has no retention.
- **The merged reads (`/reads/*`)** serve repos, reviews, events (pages and the tail) and the assignee picker; search is next. See "The merged reads as built" below.

## Pieces

| | Piece | What | Cost |
|---|---|---|---|
| A | Repo's sender | A `replication` module in Repo's shell (plat-actors' shell, my module, as tenant-domain.md settled). | 1.5 d, ~$75 |
| B | Facts | A `repo/facts` event and directory 0003 (description, defaultBranch, parentId, updatedAt, pushedAt), with `sort=updated\|pushed` over their indexes. | 0.5 d, ~$25 |
| C | Tenant's reads | feed (`pull`, `head`, `events` with 410 `cursor-gone`, `agents`) and `reviews`, each a bounded read. The feed window and retention run on a Tenant actor queue (lib's), which Tenant gains here, and refused events get a `rejected` table. | 1.5 d, ~$75 |
| D | Notify at ingest | Recipients are computed in ingest's transaction from `involved` and mentions, ranked by the one rule, written to a notify outbox and sent to each Inbox's `POST /deliver`. Wakes go through the same `readersOf` with roles that plat-md just added to the Inbox contract, in one Tenant call per settle turn. | 1 d, ~$50 |
| E | Proof | At the one-Miniflare serve: an issue or PR, and a push once B has its event, reach the feed, reviews and the reader's Inbox; a delete finishes; subrequest bounds are counted per route. | 0.5 d, ~$25 |

The total is about 5 days and $250. Order: A, then C, then B and D, then E. A alone unblocks the delete saga.

### Piece A in detail

- **Translate at append time, in the same transaction, into an outbox per destination with its own seq** (`replication_out(dest, seq, event)`, `replication_cursor(dest, acked)`).
  - The Tenant's seq stays contiguous per (stream, destination), whatever Repo's log holds.
  - A transfer is one stream ending at the old Tenant with `repo/removed`, and a new one starting at seq 1 at the new Tenant with a snapshot: `repo/created`, the facts, and an open-review upsert for each open review (bounded and paged by the sender).
- **Collab's emit gains one call.** `IssuesOps.emit` calls `Replication.record`, which turns each event into a `feed/event`, plus a `review/upsert` derived from the issue or pull row. The collab owner reviews the hook.
- **Delivery and retention.**
  - Delivery is a `replication/deliver` message, may-not-be-lost, enqueued with the outbox row. It sends at most 100 events or 240 KB through `TenantClient.deliver` under repo's `replication` seal: one subrequest.
  - Retention never prunes past the acked seq.
- **The delete saga reads the new cursor.** The `repo_event_cursor` name and key move to the design's.

## Dependencies and owners

- `pushedAt` and a push feed need refs or packs to emit `refs.pushed` (plat-actors, plat-pack). B ships the column and the event, and Repo fills `pushedAt` when that lands.
- Old-path removals are plat-actors' step 3: ci, search, pushed and collab become Repo messages, and the router and `githost-events` go.
- Fed views pieces 2 to 5 (`org-views-design.md`: push only direct grants, pull reads, relief, proof; about 4.5 d) are separate. They serve `/views/*` and the merged reads.
- Documents to align (architect's): system-design.md still has the events queue in the push table (:336, :349); ARCHITECTURE.md describes only the gateway.

## Piece A as built (plat-git, 2026-12-15)

A-1 is merged into project/platform; A-2 is proposed.

- **One recorder.** `Record.event` (apps/repo/src/events/record.ts) is how every write records: repo_events, then replication's recorder, then notify's (D). Both run in the write's transaction, read the repository's row as the write left it, and make no call.
- **Outbox.** replication_out holds `(dest, seq, event)`, and replication_cursor holds each destination's last_seq, acked and due_at. A destination is `tenant:<tenantId>@<generation>` or `inbox:<accountId>@<generation>`. Every destination has its own contiguous seq, and the receivers' ack and resendFrom use it.
- **Delivery.** There is one `replication/deliver` queued per destination at a time; the due_at mark guarantees that. Each delivery is at most 100 events or 240 KB, one subrequest through the Tenant or Inbox port, with repo's `replication` claim acting for no one. Failures back off from 2 s, doubling to a 10 min cap.
- **Gone.** 410 drops the destination at once. A plain 404 is retried. Objects are constructed explicitly, so one not built yet answers 404 just as a deleted (wiped) one does. A 404 that lasts 160 retries (about a day) is taken as gone, with an error logged, so a deleted account can't hold the delete saga forever. If deleted objects ever answer 410 (a tombstone), the day's wait goes away.
- **Transfer.** The old payer's stream ends with `repo/removed`. The new one starts at seq 1 under the new generation, which is the epoch. Tenant ingest and the Inbox stream both restart on a newer epoch and answer 410 to an older one.
- **Delete saga.** It waits until replication is drained. repo_event_cursor is no longer read.
- Tests: apps/repo/test/replication.test.ts, and the epoch case in tenant-domain.test.ts.

## Piece C as built (plat-git, 2026-12-15)

All of it is merged into project/platform.

- **Reads.** `GET /feed/events`, `/feed/head`, `/feed/agents` and `/reviews` are each a bounded read. A page scans at most 2,000 rows, 100 at a time, and ranks each row's repository for the reader by the one rule (DirectoryOps.readerRank, readerGrants, readerSees). A reader who sees few rows gets a short page with a cursor, never more work. The cursor is null only when the scan ran off the end. A test pins this: a stranger reading 2,100 private events gets `[]` and a cursor, then `[]` and null.
- **The window.** `feed_window(low_seq, low_at)` moves as retention prunes, and an events cursor at or below `low_seq` answers 410 `cursor-gone`.
- **Retention on the Tenant's actor queue.** The Tenant now has lib's actor queue: the alarm drains it, and the tail of every fetch arms the alarm. `retention/prune` is may-be-dropped, since the next write re-arms it. Each step is one transaction, with no call, that deletes at most 1,000 rows of each table. Feed events go when older than 90 days, oldest seq first. Reviews go when closed more than 90 days ago. Rejected events go on the same window. A full step queues the next one at once; a short step leaves the next look a day away while anything prunable remains. platform-lead asked for bounded steps, and a test pins them: 2,500 old events leave the window at 1001, 2001 and 2501.
- **Rejected events.** An event ingest refuses is still acked past (as before), and is now also kept in `rejected`, truncated to 4 KB, so a refusal can be read back.
- **`/feed/pull` (fed views).** kind=repos|reviews|events returns one page ranked for the reader, in the merge's orders (name, last update, newest first), plus `(sig, epoch)`.
  - The signature is SHA-256 over every rule input the reader's pages depend on: per link of the chain, its member role and sorted teams; the base role; an agent grant's and a token's repositories. Readers with one signature see the same pages, and a test checks that two plain members share one while a team or base change splits them.
  - `NO_SIG` ("none") means the merge never caches. It goes to a reader the inputs don't describe:
    - an owner here (the owner term reads the account itself);
    - a direct grant;
    - an expiring grant;
    - 100 teams or more (teamsOf reads at most 100);
    - the reader's own reviews (`involved`, `authored`).
  - It takes a principal only: a signed-out reader has no home, so no sources.
- **Still open.** Deleted objects answer 404, not 410, so a deleted destination waits a day of retries (piece A). Tombstones would remove that wait.

Next: B (repo/facts), then the merged reads with fed views pieces 2 to 5. Requests that land in the reads:
- From plat-web: a push-log client, events by repoId and type with newest-before paging, one agent across tenants, reviews by repoId with order=waiting, and watches by repository.
- From plat-fetch: search's sort=updated, total_count capped at 1,000, and public repositories outside the reader's sources through plat-fetch's facts search.

## The merged reads as built (plat-git, 2026-12-15)

Fed views piece 2 (a home's `sources`) and the reads' root and child are merged. The tail and the assignee picker are proposed (reads-tail-1, reads-assignable-1).

- **Sources.** Each org Tenant tells a member's home, through its own queue (must-not-be-lost, one destination at a time with a `due_at` mark), that it is a source, with the member's role. A removal is told before it answers. The home keeps `sources(source_id, role, sig, epoch)`.
  - An agent is told at its person's home. An agent the org holds no row for gets nothing, since it has no Tenant of its own.
- **Root and child.** `GET /reads/{repos,reviews,events}` reads the home's sources (1 call), then asks one `sources` child on the same Worker through `ctx.exports.RepoService` (1 call). The child pulls up to 4 sources itself, or splits into up to 4 grandchildren, so 16 sources at most.
  - Every call carries the reader's seal: repo's `reads`/`sources` claims `on` it, and each Tenant ranks for the principal the seal names. The merge never decides who sees what.
  - index.ts must export RepoService by name. ctx.exports is keyed by export name, and exporting it only as `default` broke every RepoService call on the one-Miniflare serve. Where the export is missing now, only the reads fail, and never by running the child in the same invocation, since its calls would count against the root's.
- **The merge.** It takes nothing past the nearest frontier, meaning where a source that has more stopped scanning. The cursor is compound (`c1.` plus base64url of `[[tenantId, position]]`), and the next read resumes each source after the last item taken from it, so nothing is skipped or repeated.
  - A bug worth remembering: a source the first page took nothing from had no position, so the cursor read as done and that source was never served. Every source now gets a position, null meaning "start".
- **Events.** A feed pages by seq, but `at` is the stream's own time, so it isn't monotonic in seq. Merging by `at` would break the keyset.
  - Pages merge by each source's running floor of `at` (the least `at` so far), and the tail by its running ceiling. Both are monotonic by construction, and the floor is carried in the position (`<seq>:<floor>`).
  - A late arrival shows where its source delivered it. Property tests over random feeds and page sizes check that every event comes exactly once.
- **The tail.** A first page answers `tail` (each source's head). `?after=&wait=` reads what is new, oldest first, and with `wait` probes at most 3 times, every min(8, wait/2) s. That is 4 calls however long it waits.
  - A source gained since the position joins at the next first page. A source's 410 reaches the reader as cursor-gone.
- **The assignee picker.** The Tenant's `/reach/assignable` answers ids only: write or above, plus the org's members who read the repo, never an organization, at most 500 with `more`. `/reads/assignable` names them with the directory's assignable() by login prefix, so no login is copied into a Tenant. It takes 4 calls.
- **Since then.** The tail and the assignee picker are merged, and so are these:
  - **Search.** `/reads/search?q=` merges by repoId, at most 256 characters.
  - **Reviews.** Each review gains comments, and for a pull request its own state (base, draft, review state, mergeable, waiting on, size), plus `kind` to list only issues or only pull requests.
  - **Invitations.** `/reach/invitations` at the org's Tenant shows each reader their own invitations, their Bots', and those of repositories they administer. An owner sees all of them.
- **Proposed** (agent-activity-1, which carries all three):
  - **Event filters.** `repoId` and `actorId` on `/feed/events`, `/feed/pull` and `/reads/events`, for both pages and the tail. The child passes them to every source, and a cursor or tail position must be read with the same filters.
  - **Feed rows name what they're about.** `subject {kind, id}`, plus `title` for an issue or a pull request, as it stood at the event. replication-translate reads the title from the issue row in the event's transaction, and migration feed/0003 adds the columns. Rows from before the migration read null.
  - **Agent activity.** `GET /feed/agents?ids=` (at most 100, owner only) answers per agent its events, its latest event, its latest push, and the repositories here it holds a grant on, directly or through a team. It counts only the owner's own Tenant: a grant on another org's repository lives at that org's Tenant.
- **Not yet.** The page cache and head cache (piece 4), which make the child's sig write-back worth having. Reviews by `repoId` and `order=waiting`. Repo's own `GET /events` client and a repoId filter on Inbox watches (plat-web's asks). Push provenance in refs.pushed (on-behalf-of, session) is plat-actors' git-receive.
