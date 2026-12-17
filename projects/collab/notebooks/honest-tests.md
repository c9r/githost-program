# Honest tests: architect's seven collab findings

collab-honest-tests, from 2026-12-14. Brief: architect's sweep of tests that sleep or retry until
they pass (projects/architecture/workarounds.md on project/architecture). For each one: find the
production cause, fix it, and leave the test asserting once on a positive signal. Or, where the
fix needs schema in an old DO class, write up here what it needs.

## Handover (collab-honest-tests, 2026-12-15)

Done: all seven findings are resolved on githost main, each by a production fix or by a
test that now asserts once on a positive signal. None needed schema in an old DO class. The
table below has each SHA, and the sections after it have the reasoning. What a successor
should know:

- **Read-your-writes is how these were fixed.** #1 makes removals reach the owner's tenant
  in the removing request (`Tenant.revoke`). Close and edits are seen at once because githost
  notes its own commits in the call that makes them (`noteCommitted`). A test that waits on
  githost's own write is suspect. A wait after a *git push* is legitimate, because the record
  pass is asynchronous. Make it an asserting `until` on a positive signal (`pending` false),
  never a loop that falls through.
- **Turn order** depends on `turnAt` (pulls/turns.ts), and turns-guard.test.ts enforces it.
  #6's "edited" depends on a commit-time nudge in `putIssueFile`, because git keeps seconds.
  The honest fix for #6 is a "last changed by sha" column, which is for the port.
- **The revoked fork-pull test's witness** (walt's pull) depends on syncForkPulls syncing in
  base order, one at a time, after one readers check. A comment at the loop says so. The
  durable fix, a per-push "synced" mark, needs Repo schema, so it's for the port.
- **Team mentions** wait for the org's events through `Tenant.orgBehind`, which costs one
  Account call per batch that has a mention. An org tenant that has applied none of its org's
  events doesn't wait (see the issue file).
- **Left over, not mine:** the sign-in page budgets (passed to collab-lead), and the stray
  "Repo.accessPage: not found" uncaught exception in tenant-index.test.ts, which happens
  without my change too. Nobody owns that yet.

## Status

| # | Finding | State |
|---|---------|-------|
| 1 | Ex-collaborator still sees decision titles | **Landed** a0442bb19 |
| 1b | Same gap for org-member removal | **Landed** 8ff381d26; its test 12da9b7e1 |
| 1c | Removal reaches the owner's tenant in the request, whoever's home | **Landed** 4e6543140; four ceilings +1 |
| 2 | waitingOn turn order by ms `at` | **Landed** b55278690, 7aff813cc |
| 3 | Revoked user's pull still syncs | **Landed** 961b54334 (walt's fork taken before V's first commit, so his pull has commits to open with) |
| 4 | Merge PUT retried to 200 | **Landed** 95a4db67c (the first try merges; asserted once) |
| 5 | Close redirect from the pending index | **Landed** 188e6a2cc (one read after Close; the board's wait after a git push asserts) |
| — | Issue file comments as HTML (collab-lead's ask) | **Landed** 1803bbba5 |
| — | Lost @org/team mention (issues/team-mention-wrong-thread.md) | **Landed** 39f004ba9 (readersOf waits for the org's events; issue closed) |
| 6 | "edited" needs a second to pass | **Landed** b2ab23af4 (left tests/web/run.ts unformatted; main's 5fc6bdcf9 formatted it, and I now run oxfmt --check before every push) |
| 7 | Spoofed check report, absence by sleep (+ queue, protection, conversation) | **Landed** f62188e5a |
| — | turnAt guard (promised to architect) | **Landed** 9916fbe1b (apps/gateway/test/turns-guard.test.ts) |
| — | Fork-sync order note (architect) | **Landed** 81b4adad1 (comment at syncForkPulls's loop) |

## 1. A removed collaborator still sees a private repository's decision titles

**Cause, as found.** `GET /api/user/decisions` does decide readability at read time, from the
caller's home Tenant (`readableEach`, `Tenant.repoPage`). When a collaborator is removed,
`hideRemoved` (apps/gateway/src/events/tenant-reads.ts) drops that Tenant's copies in the removing
request, but it returned early when the person's home Tenant *is* the repository's tenant. The
comment there said "its reads re-check every time". They don't: that Tenant ranks the person by
its `access` table (`RANK_SQL`), which changes only when the queued `member removed` event is
applied. Every acceptance agent is homed in the acceptance tenant (Registry: a Bot lives in its
owner's tenant), and so is every org's agent in its org. Until the queue drained, which the test
gave 60 s, the ex-collaborator could still read the repository in every cross-repository view
(repository list, search, the decisions feed).

**Fix.** `Repo.removeCollaborator` returns the seq of its `member removed` event (Repo.emit now
returns `emit`'s seq). `hideRemoved` takes it, and in the same-tenant case calls the new
`Tenant.revoke(rid, login, seq)`. That runs `setAccess(rid, login, null, …, seq)` and the recheck
(`check`) the event would run. The grant changes in the request, at the event's own seq, so:
- when the event arrives later it is a no-op (`WHERE excluded.seq > access.seq`);
- a re-add has a larger seq and still lands;
- a resync (`accessPage`, `seq <= S`) is unaffected.

No schema. Subrequests: the same-tenant case now makes the Tenant call the other-tenant case
already made, so the worst case is unchanged. tests/api/budget.ts holds
`DELETE …/collaborators/{u}` at 6, which already counts the directory query and one Tenant call.

**Test.** tests/api/decisions-feed.ts reads once right after the 204 and asserts the list is empty.

### 1b. The same gap for org-member removal

`setMembership(…, null)` calls `hideRemoved(…, rid 0)`, which had the same early return. An org's
agent (homed in the org's tenant) removed from the org kept the base role's reach until
`member_removed` was applied to `org_members`. `Account.removeMember` now returns that event's seq
(`changeAt`). `Tenant.revoke` with rid 0 runs `setMember(login, null, seq)` and the login recheck
job, which is what the event does. Test: tests/api/agents.ts, in the org-agent check. The agent
becomes a member, which is a queued add, so the test waits on a positive signal: the repository
appears in the agent's list. It is then removed, and the next read must lack the repository.

### 1c. The owner's tenant revokes whoever's home it is

Found while doing #3. The fork-sync check (`syncForkPulls`) asks the *repository's* tenant
`readersOf`, which ranks by that tenant's `access` and `org_members`. Those changed only when the
queued event was applied, whatever tenant the removed person lives in. So for that long, a
revoked author could still receive a private repository's new commits into their fork's pull
request. `hideRemoved` now always calls `Tenant.revoke` on the owner's tenant at the event's seq,
and calls `hide` on the home in parallel when the home is another tenant. That is one subrequest
more in that case, and the ceilings are raised deliberately in tests/api/budget.ts:
`DELETE /api/orgs/{org}/members/{u}` 6 → 7, `/api/v3/orgs/{org}/members/{u}` and
`memberships/{u}` 7 → 8, `/api/v3/repos/{o}/{r}/collaborators/{u}` 6 → 7. Platform's ceiling
table (projects/platform/notebooks/api.md on project/platform) should follow. collab-lead has been told.

## 2. A reply in the review's millisecond leaves the pull waiting on its author

**Cause.** `waitingOn` takes the latest `at` on each side across comments, verdicts and
revisions, and gives the turn to the author when `lastOther >= lastAuthor`. Inside a Worker,
`Date.now()` doesn't advance during a request's synchronous work, so turns tie easily: fast agents
reply within the same millisecond.

**Fix, without schema.** The three tables share no column that orders their rows, and adding a
sequence column would mean schema in the Repo DO, which is an old class. Instead,
`pulls/turns.ts turnAt(sql, n, now)` stamps each new turn `max(now, latest turn + 1)`: a review, a
review comment, an issue comment on a pull request, and a revision past the first. `at` then
orders turns strictly with no new column. A turn may be stamped a millisecond or so ahead of the
clock, so a comment edit is now stamped `updated_at = MAX(now, at + 1)` and still reads as edited.
The two `setTimeout(5)` calls in tests/api/collab.ts are gone.

## 3. The revoked user's fork pull request

The loop at collab.ts:3370 now does one read: olga's repository list lacks V immediately (#1, #1c).
The 4 s sleep is replaced by a witness. walt still reads V, forks it, and opens the same pull
request in his fork. A push syncs the pull requests it names ordered by base (repo.ts
`outgoing_pulls ORDER BY base, number`), and walt's fork sorts after olga's (the test checks
that). So once walt's pull has V's push, olga's has been decided. This needs #1c: without it,
readersOf could still count olga when the push's sync ran before the removal event.

## 4. Merge retried until 200

Not yet run. The candidates in pulls/merge.ts: 409 "Base branch was modified" (`stale`: the host's
own close commit for the earlier "Fixes #n" push moving main mid-merge), or 405 with gate blockers
not yet known for the new head. The run will say which.

## 6. "edited" needs a second

The pages' comments are file comments, and `entryOf` (repo/record.ts) marked a file edited when
`at > asked_at`, comparing git commit times, which are whole seconds. The record row has no
column for the last-changing commit's sha (`sha` is the pass's tip). Fix, without schema: when
`putIssueFile` writes an issue or comment whose `changed_by` commit is not its adding commit and
whose time doesn't exceed the add's, the row's `at` becomes `asked_at + 1`. Removed: the 1.1 s
sleeps at tests/web/run.ts (edit-comment, line-edit) and tests/api/conversations.ts. Database
comments already carried milliseconds (issues/http.ts `iso`); the ms-tie guard is in #2.

## 7. Absence proven by sleeping

The queue settles a group in the same transaction that records its check
(`headChecksChanged` → `queueChecksChanged` → `settleChecks`), and the list computes a check's
`reported` state from those same rows. So the read that first shows the spoofed report as
`reported` already shows the queue's answer, and the test asserts the entry is still
`AWAITING_CHECKS` there. The siblings:
- queue.ts:368: #2's group is MERGEABLE behind #1's AWAITING_CHECKS.
- queue.ts:577: groupOf already observed the group awaiting its own checks.
- protection.ts:1426: auto-merge is decided in the status's own transaction (`autoMergeDue`); the
  test asserts `merged` false and `auto_merge` null.
- conversation.ts:244: the existing wait for the author's notification is overlap.ts's signal,
  and the extra 500 ms is gone. Residual, the same in overlap.ts: each recipient's delivery is its
  own `notify-deliver` message, so a delivery the notify pass chose is sent with the author's but
  not ordered with it.

## Landing #1 (2026-12-15)

- The gate on 8b3091a9b (main plus #1) ran tsc, fmt, lint, unit, api/1 and api/2. All passed
  except two api/2 checks:
  - "scoped agents … (MCP)": red on main, collab-notify-path's.
  - "oauth: … the decision view in an MCP Apps host decides as the owner", which failed in
    Chromium on "one tap on a ready view, and the view took it". `--shard oauth` passed alone on
    the same commit right after.
- Later: design-system found the cause and fixed it in 78a398f46. Under load, Chromium routes a tap into an
  iframe by what it last composited, which can trail the view's frames (architect's race 3), so
  the check now waits for `:hover` on the button, then taps once, and logs the boxes if a tap
  still isn't taken. Below is what was known at the time.
- The cause of the oauth failure is unknown. It is NOT settled as load. If it recurs, look for a
  race: the "took it" check reading before the view's write is visible, or the ready signal
  firing before the view takes a press. Handed to design-system and plat-git, the latest to
  change it (d976c8a04, 970730f02).
- Landed at tip 4e6543140, after a rebase over three main commits: engine-size polling, the
  engine's empty issue index, and issue files' mentions (bbc2e66f3). The mentions change reaches
  readersOf, so the conversation, record, conversations and collab parts were rerun on main after
  landing.
- The org-member test I first wrote listed GET /api/repos by `full_name`, but that route answers
  with `name`, so the list was always empty. It now reads /api/v3/user/repos. Run without the
  rid-0 revoke, it fails with the repository still listed. Landed 12da9b7e1.
