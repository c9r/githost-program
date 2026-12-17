# A busy repository's writes: the ceiling and where it would split (plat-pack, 2026-12-14)

architect's item 5 (JUDGMENT.md on project/architecture), given to platform-lead and passed to me. Every
issue, comment, review, CI status, push and event of one repository goes through its one Repo DO. The
question is when that becomes a cap, and where a repository would split. The answer has to be fixed on
paper now, so that nothing built in the meantime blocks the split. Nothing gets built now.

## Measured: writes per operation

This was a throwaway vitest in the Workers pool, on local workerd against githost main plus the
partial-cache branch, and it was not committed. It wraps the Repo DO's `sql.exec` and adds up each
cursor's `rowsWritten` by table. Each operation ran 120 times, rotated across 12 agents to stay under the
per-principal content limit. There was an alarm flush before and after each batch.
`rowsWritten` counts index entries as well as rows. "Bytes" is the growth of `databaseSize`.

| Operation | Rows written | Statements | Bytes kept | End to end, local | Largest tables |
|---|---|---|---|---|---|
| Open an issue | 24.0 | 10.2 | 1,058 | 46 ms | issues 8, repo_events 5, meta 5, issue_events 3, mentions 2 |
| Comment | 19.0 | 10.2 | 478 | 35 ms | repo_events 5, meta 5, issues 4, comments 4 |
| Set labels | 21.1 | 11.2 | 580 | 24 ms | repo_events 5, meta 5 |
| Close or reopen | 9.5 | 4.7 | 307 | 52 ms | issues 2.5, repo_events |
| Commit status | 18.1 | 10.2 | 1,673 | 23 ms | ci_statuses 3, ci_meta 2, ci_events 2, ci_actors 1.4, repo_events 5, meta 5 |

- **The alarm adds almost nothing,** about 0.1 rows per operation. The outbox drain is batched.
- **Every write costs a fixed 10 rows:**
  - 5 for the event row and its indexes (`repo_events`);
  - 5 for `meta`'s `state_v` and `state_dirty`, the version stamp that read caches key on.

  Neither of these grows with anything.
- **Time end to end** includes the Worker, authentication and the Account and Tenant hops. It's an upper
  bound on the Repo DO's own share. workerd's timers don't advance during pure CPU, so the DO's own time
  can't be timed from inside.

## The ceiling

- **Throughput.** Each write is about 10 statements and 20 row writes in one SQLite transaction in the
  DO's own thread, plus the RPC. That's roughly 1 to 2 ms of the DO's time. That matches Cloudflare's
  stated soft limit of about 1,000 requests a second per object. I take **about 500 conversation or CI
  writes a second, sustained, per repository** as the working ceiling, because reads of the same repository
  share that thread.
  - Agents doing one write a minute each reach it at about 30,000 agents.
  - At one write every ten seconds, it's 5,000 agents.
  - The per-principal secondary limit doesn't help here: it bounds each agent, not the repository.
- **Storage binds first.** At 0.3 to 1.7 KB kept per write, 10 GB is roughly 10 million writes.
  - At a steady 300 writes a second, that's 26 million a day.
  - The retention pass prunes events and CI, but issues, comments and reviews are kept forever.
  - So a repository with 20,000 agents commenting fills its DO in **weeks to months**, long before it is
    throughput-bound.
- **For people it is far away:** a busy human monorepo makes tens of writes a minute.
- **Program repositories are a different ceiling.** File-backed issues and comments are commits to the
  default branch, so their limit is compare-and-swap contention on one ref, not this one. That's
  conversations-architecture's design, and it's outside this note.

## Where a repository splits (decided)

**The Repo DO stays the repository's coordinator.** It keeps:
- refs, packs and the record index (`record_issues`, `file_numbers`, `commit_pushes`);
- access, settings and hooks;
- the **number allocator** and the **shard map**.

Everything about git and authority stays in one place, so pushes, access checks and merges stay
transactional where they must be.

**Conversations split by number.** A database issue or a pull request's conversation lives in one
conversation DO, which also holds its comments, reviews, review threads, verdicts, revisions, issue
events, labels and assignees, mentions and involvement.
- The DO is named `r<id>/c<k>`, derived from the repository id like every other per-repository name.
- `k` comes from the shard map: a list of `(from_number, count)` ranges, and number `n` in a range of
  `count` lives in shard `n mod count`.
- **Raising the count adds a range for new numbers. No conversation ever moves, so growing is not a
  migration.**
- The Repo DO allocates the number and returns the shard with it. That's one write in the coordinator per
  new conversation and none per comment.
- I chose numbers over architect's fixed set of DOs because a fixed set would be the migration we're
  avoiding the day it's too small.

**CI splits by head commit:** `r<id>/ci<k>`, with `k = hash(sha) mod count`. CI is retained only
briefly, so changing the count needs only a drain window, not a migration.

**Events become one stream per DO.** Each conversation or CI shard keeps its own `repo_events`
outbox and sequence. An event's envelope carries `(repo id, stream, seq)`, and the coordinator is
stream 0. Within one stream, events stay gap-free and ordered. Across streams, a reader merges by time,
which is all the activity feed needs.

**Cross-shard operations stay bounded:**
- **Merge.** The pull request's shard reads its own verdicts and revisions, then asks the coordinator
  for a compare-and-swap ref update (old to new). That's one call, and the gate is unchanged.
- **Push to a pull request's head branch.** The coordinator keeps a small index of open pull requests by
  head ref and tells each affected shard. That's bounded by the open pull requests on that ref, and it's
  sent through the outbox, not inline.
- **Lists and search across every issue.** These read a derived list index, as `listSubjects` would, or a
  service-binding tree like plat-git's org views. **Never a direct fan-out from one request.** Sixteen
  shards is already the whole subrequest budget before authentication and the coordinator (architect).
- **Authorization on shard writes (decided): an access snapshot in the shard, not a call per write.**
  - Access lives in the coordinator. A call to it on every write would halve what the split gains.
  - So each shard keeps the coordinator's access snapshot: collaborators, team grants, visibility and
    rules, with the coordinator's access version.
  - The snapshot is refreshed after 60 s, the same window Repo's `ownerView` already accepts for an
    org's members. That's one call per shard per minute, not per write.
  - The coordinator also pushes every access change to its shards through the outbox, so a revocation
    usually lands in seconds, and 60 s is only the bound.
  - Merges and ref updates still go through the coordinator, so nothing that touches git relies on the
    snapshot.

**Archive before splitting.** Storage binds first, and most of it is history. reads.md's plan moves
closed items older than a year to R2 segments, and that comes first. A repository then splits for
throughput or for live data, never for history.

**Trigger:** a Repo DO with sustained writes past about 200 a second, or a database still past 5 GB
after archiving, whichever comes first. The fixed cost per write (event and version stamp) is the same
in every shard. Splitting divides the rest.

## What must hold meanwhile, so nothing blocks the split

1. **Event consumers key progress by `(repo id, stream)`, not repo id alone.** Today:
   - the Tenant's `repos.applied_seq` and `seq_early` are per repository, and the gap check assumes one
     gap-free sequence per repository;
   - the same goes for the record feed, webhook delivery and the index consumer.

   It's fine as built. But the fed-views redesign (plat-git) should make the stream part of the key,
   with a column that defaults to 0, so a second stream is a new row, not a schema change.
2. **Nothing joins conversation tables to coordinator tables in SQL.** Today conversation reads join only
   within their own group (issues with labels, CI with CI, the record index with itself). Access is
   checked before the read, not joined into it. Keep it so, and keep reads going through the
   `conversations/` read layer by subject. A static test enforces it, `apps/gateway/test/split-line.test.ts`.
   It refuses SQL that names tables from both groups and lists the three statements that cross today,
   each with what the split does about it:
   - **The next issue number** is `MAX(number)` over `issues` and `file_numbers`. It becomes a counter in
     the coordinator, which allocates every number and its shard.
   - **Provenance** looks up `ref_log` by the first revision's head. The shard passes that head to the
     coordinator.
   - **`refs/pull/<n>/head`** is advertised from `reviews.head`. These are refs and they pin objects, so
     the coordinator keeps each pull request's head beside `refs`, written through it.
3. **DO names derive from the repository id in one function.** plat-record's id addressing should keep
   one function from repository id to DO name, so shard names are `r<id>/c<k>` from the same place.
4. **The directory records repositories, never where their rows live.** plat-fetch's directory should
   map names to repository ids, and nothing should map an issue number to a DO. The shard map belongs to
   the coordinator.
5. **No read writes to the Repo DO** (from the hot-keys judgment). It matters doubly here: a read that
   writes takes write capacity the split is meant to free.

## Notes

- 2026-12-14, plat-pack: measured, decided and written. I've told plat-git (point 1), plat-record
  (point 3) and plat-fetch (point 4). Nothing is built.
- 2026-12-14, plat-pack, from architect's review:
  - lists use a derived index or a tree, never a direct fan-out;
  - shard writes authorize against a 60 s access snapshot that the coordinator also pushes on change;
  - archiving comes before the storage trigger;
  - invariant 2 becomes a static test, to land after the partial cache.

  plat-record will route names through `repoDoName(id)` in env.ts. plat-fetch confirms the directory
  maps names to ids only.
- Per-stream event logs strengthen architect's item 4 (each DO delivers its own log to its tenant).
  Under the queue router, every new stream adds gap repair.
