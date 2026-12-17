# web-collab: web's collaboration pages onto repo's clients

web-collab, from 2026-12-14. Scope: issues, issues/new, issues/[n], issues/[...path]; pulls,
pull/[n], pull/[n]/commits, pull/[n]/files; decisions/[...path]; projects, projects/[...path] and its
board; queue/[...branch]; watch. plat-web reviews the code, design's port-review checks sameness,
platform-lead merges.

## Shape (follows plat-web's /26–/31; plat-web approved the mapping layer)

- `apps/web/src/lib/repo/collab.ts` holds the pieces every collab page uses:
  - `onRepo(s, what, call)` makes one repo call, with the viewer's seal through `withSeal` and one budget spend.
  - `people(s, ids)` names everyone on the page in one `namedByIds` batch. An owned agent becomes a Bot `owner/name` with `agent_owner`.
  - `accountIds(s, logins)` turns the filters' logins (accounts and agents) into ids in one batch.
  - `pullOf`, `subjectOf`, `labelOf` and `milestoneOf` map repo's values onto web's existing page types, so the markup stays still and port-review sees a diff of data. Moving pages onto repo's own types is a refactor for after the switch (plat-web).
- Lists page by repo's keyset cursor (`?cursor=`) in Pagination's cursor mode, with Newest and Older. "Newer" is gone: I asked collab-port for a `before` cursor and `prev`, and told port-review the drop is deliberate. Neither old list showed a page count, and both states' counts come from the list's own `counts`.
- The stand-in (test/mock/repo.ts) answers /pulls, /issues, /labels and /milestones for atlas (r7). empty-repo (r8) has an empty view and empty lists, and the object reads its name from `ctx.id.name`. The directory seeds ada's agent builder-1 (id 2^40+1).

## Ported

| page | subrequests | proposal |
| --- | --- | --- |
| pulls | 4 | web-collab/1 (9ce61ba7a, plat-web approved) |
| issues | ≤7 | web-collab/1 |
| issues/[n] | ≤10 | web-collab/2 (217ba9b0f, on /1) |

## Writes (web-collab/2)

`issueAction` (lib/collab-forms.ts) takes an `IssueWrites` port. `lib/repo/collab-writes.ts` implements it on repo's issues client: a write resolves a body's @mentions and the assignees' logins in one directory batch, then makes one repo call. The pull pages, still pending, use `gatewayIssueWrites(api, …)` until they port, and then that adapter goes. Repo's client takes no `teams` yet, so team mentions aren't passed.

Bodies: `bodies()` runs rest's `bodiesHtml` with IssuesClient.linkFacts and a `markdown` read added to lib/code/reads.ts. It costs at most 3 subrequests.

Timeline: decision events aren't drawn, because the gateway never listed them. The window's total still counts them.

The pending gate reads `locals.api` even inside comments, so don't name it in prose.

## Gaps added (CEILING raised; asked of platform-lead 2026-12-14)

| gap | why | owner |
| --- | --- | --- |
| pull-revision | Pulls.Stored has no head-push count | collab-port |
| pull-queue | GET /pulls items carry no queue entry | collab-port |
| recent-pushes | GET /log serves newest first, but refs-client has only logAfter | plat-actors |
| issue-files | the record's reads are in proposal (collab-port/9–11) | collab-port |
| assignable | a repo's collaborators (Tenant), then directory assignable() | plat-git |

The pulls' head checks reuse `commit-checks`.

Closing, when merged: pull-queue and pull-revision (collab-port/14), recent-pushes (plat-actors refs-log-before: RefsClient.logBefore), assignable (plat-git reads-assignable-1: ReadsClient.assignable). issue-files is waiting on collab-port/9–11 (RecordClient). Once recent-pushes closes, the pulls page grows to
about 8 subrequests (readRefs 2, plus open heads 1).

## Next

pull/[n] (readPullPage + merge client), commits, files (code client), issues/[n] (readIssuePage),
issues/new; then decisions, queue (merge-queue client), watch; projects and board wait on the
record aspect (collab-port/11), so they may go in with gaps.

## Where it stands (web-collab, 2026-12-15)

Every collaboration page is off web's PENDING list on project/platform: issues and issue files,
pulls and pull/[n] with its commits and files, decisions, projects with the board and overview,
the merge queue, watch. Merged on project/platform: /4–/13 (the last, /13, in 33942d039: pull/[n]
draws its queue entry from PullVal.queueEntry; the dequeue check prefers the entry's enqueuer, as
main's viewer.ts; the board stand-in has a reader, builder-1's seal, and an empty Review column).

Open: `pull-queue` stays on /pulls only (web-home's page), owner plat-git, closing when Reviews'
pull items carry the queue place. port-review is framing the reader and empty-column boards.
The stand-in gives the queue rule only to #2; repo gives it to every pull into main (noted in the
mock), so the other pulls' tests can still merge directly.

What I learned this round:
- Repo's record history comes oldest first (record-sql.ts reverses); the engine tracks state,
  assignees, labels and rank by those fixed names (issues.rs HISTORY_KEYS), not the schema's.
- Check a write's preconditions (blob, schema) before the first write; when a second write fails
  after a saved one, say what was saved ("Commented, but…"). A refused write re-renders with the
  typed text kept (409), which the blob check makes safe to resubmit.
- WaitInput: `author` is the full login and the only thing compared; `authorShown` is display.
  The stand-in has an agent session (AGENT_SESSION, ada/builder-1) for viewer-as-agent cases.
- web's per-page budget is 16 including the middleware's identify; pull/[n] is at 15, so the
  merge box's queue entry waits for collab-port /39 (queueEntry on PullVal) rather than a read.
- src/lib can't be unit-tested from node where it imports extensionless runtime modules; use a
  ui case.
- review-serve serves the last build: build web after switching branches.

Gaps: closed issue-comment-total, queue-pulls; narrowed pull-queue (who queued, the group: /39
closes it) and pull-revision (a review's revision; the feed's synchronize events).
