# api-green: api/2's red in merge queue, protection, collab, ci, path grants, releases

**Where it stands (2026-12-18, afternoon, Pacific):**
- api-green-1 is on githost main (releases' `changes`, the path-grants test).
- **The train (platform/train-1) carries the rest** and platform-head lands it: api-green-2 and -3, the
  export line for `owners_asked`, and the test data they need. Compared with platform/api-green-5 (the
  same work replayed alone on main) file by file, nothing of it is missing. It brings two migrations,
  both only adding: merge 0004 (`owners_asked`) and ci 0030. Both applied to an in-memory copy of main's
  ci and merge tables with made-up rows, leaving those rows unchanged; githost.ai's own data wasn't
  tried.
- **pull-update-branch** (one commit on the train) is `PUT pulls/:n/update-branch` and
  `gh pr update-branch`. Types, the parity record and formatting pass; its tests and real gh are
  running. It lands straight after the train.

- **The four MCP rows** (research/parity/mcp.md), judged against MECHANISMS.md with architect,
  parity-audit and views-work:
  - `promote` takes `number`; `subject` and the Repo's POST /record/promote (its only caller) go.
    Branch promote-by-number.
  - `view_mark_seen` needs no session: show_project answers `mark_seen` ({thing, at}) and the view
    sends it back. The tool moves only a project page's marker; the Inbox takes the earlier of the
    time and now, and never moves a marker back. The session's binding routes and sweep go; the
    `view_binding` table stays until this is live, and its drop migration says in a `-- carried:`
    line that it held only short-lived session state. Branch mark-seen-stateless.
  - `issue` doesn't get a file issue's board fields back: the file board goes once Projects replace
    it (MECHANISMS.md, removals.md), and `board` keeps them until then.
  - `similar` comes back, on `open_issue` and `issues`, from the Tenant's existing title index
    (reviews_fts). The index covers the whole Tenant and the repository filter applies after the
    match, so an OR of common words would read a share of all history. It's bounded by an fts5vocab
    read per term: at most 4 terms, none in more than 500 documents, rarest first, about 2,000
    entries at most (architect's rule). Being built on issue-similar, with rows counted on a large
    Tenant before it lands.

**Next:** land pull-update-branch, promote-by-number and mark-seen-stateless as their tests come
back; run api `collab` and `ci` on main once the train is there (they haven't run on the later
fixes); walk code owners and update-branch.

**Two mistakes worth knowing:**
- A new table must be named in apps/repo/src/export/export-tables.ts. `owners_asked` wasn't, and an
  unclassified table stops every export and restore. floor-queue found it; run export.test.ts and
  export-keys.test.ts with any new table.
- Replaying commits that touch tests/parity can bring back an old copy of someone else's row (A-484,
  since declined). Start those two files from main's and run scripts/parity-repoint.ts again.

**Not permissive:** the queue's landing read against the merge box's gates: nothing lands that the box
would stop.

api-green, 2026-12-17. Goal: test:api's api/2 shard green in these areas, each failure fixed where
the code or the test is wrong, or skipped naming the rebuild step that replaces it.
Measured on GitHub's machines with away.ts (`--shard ci`, `--shard collab`, `--shard releases,paths`)
on main bfcdcf7f04 plus api-green-1: 15 failures in these areas (one more, witnessed, is events-log's).

## What each was, and where it went

| Area | Check | Wrong | What | Branch |
|---|---|---|---|---|
| releases | drafts…: edited changes | code | `release` edited had no `changes`; now `name.from` and `tag_name.from`. The old body isn't in it yet: issues keep a replaced body as a version (events/words.ts), releases keep no versions | api-green-1 |
| path grants | a worker's child can't be wider | test | #105 (ab10fec575, after the test was settled) made grants not nest; docs/api/accounts.md says the child may be wider. Now expects 201 | api-green-1 |
| ci | artifacts: url | code | plat-fetch's 570aadd74e, never landed | api-green-2 |
| ci | concurrency: replaced job says why | code | plat-fetch's e5beeb704c, never landed | api-green-2 |
| ci | end to end: refusal names the check | code | plat-fetch's blocker-message-1 (0f5a5893bf), never landed | api-green-2 |
| protection | rule on a pattern; bypasser's box; code-owner hint | code | plat-fetch's held-fixes-2 (3586b627af), never landed | api-green-2 |
| witnessed | blocker names the reporter | code | plat-fetch's 913bbf822a (held-fixes-2), never landed (events-log's area) | api-green-2 |
| merge queue | rebuilt within 60 s ×2, dequeue order | test | "a failing group leaves" expected #b gone while #a, ahead of it, was undecided. Since 6471a5481d groups are cumulative and a failed one waits, UNMERGEABLE, for the one ahead. The other two are read as fallout from that one (its pulls stay queued): inferred, not shown. Not timing: they failed the same with settle-factor-1. docs/api/pulls.md "A failing entry" now says the rule | api-green-3 |
| collab | noreply authors: the account's id | code | REST commits' `author` was `{login, type}`, not GitHub's simple user; the directory's commitPeople now gives the id (and an agent's owner) | api-green-3 |
| collab, protection | CODEOWNERS asks the owners; team owner; code-owner hint | code | **the engine names owners without @ and apps/repo looked up only @-names**: every real owner unresolved (fixed, 234d549d29). Also the old gateway's code owners on a pull never came across: owners were worked out only under a code-owner rule, `code_owners` was never shaped, nobody was asked. Ported per docs/api/pulls.md "Code owners" | api-green-3 |
| collab | team owner met by a member's approval | code | an approval kept no teams, so an `@org/team` owner was never met; it now keeps the reviewer's teams, as can() answered them | api-green-3 |
| ci | end to end: job ran unisolated | test | expected the unisolated warning everywhere; GitHub's machines have bubblewrap. Now reads the log's Sandbox line | api-green-3 |
| ci | concurrency: replaced job says why | code | named the newcomer's spelling of the group; now the stopped run's own | api-green-3 |
| protection | rule on a pattern: url | code | url named the pattern, not the branch asked | api-green-3 |

## Found on the way

- **plat-fetch's fixes for most of this never landed.** Its notebook (api2-failures.md) said
  "landing" against each; the branches sat on :7711 unmerged when plat-fetch ended. Cherry-picked
  clean onto main; three parity rows needed re-pointing by hand (A-504, G-142, G-294).
- **The code-owner port** (api-green-3): merge/compute always asks the engine for owners now
  (`computeParams` owners: true), so every pull pays the directory and team lookups it already paid
  under a rule; merge/compute's declared cost goes 4 → 5 for the roles lookup that filters owners to
  writers. Asked once per head is a table of its own (merge migration 7, `owners_asked`), so a
  reviewer taken off isn't asked again for that head. The request is the author's
  (`review_requested` by the author, as GitHub shows it), and it asks a review decision of each,
  as a request by hand does (pulls-http.ts).
- **Assumed, unchecked:** that a draft is asked like any pull (GitHub waits for ready-for-review;
  docs/api/pulls.md doesn't say, and nothing computes on ready-for-review here).

## update-branch

- **One landing for two routes.** A fork's merge-upstream already moved a branch to what the engine
  made, under a push's gates. Its `hold` and `land` are now `merge/branch-land.ts`, and
  `merge/update-branch.ts` uses them, so the two can't drift.
- **Judged as a push:** contents:write on the head branch (a rebase as a force push, so a rule that
  bars those bars it), linear history, push protection, push hooks. The answers are GitHub's 422
  words; gh looks for "merge conflict between base and head".
- **A path-limited writer** is held to the pull's whole change against its base, as merging is. That's
  stricter than a push, which looks only at what differs from both sides: one can be refused an
  update that a push of the same merge would pass. Chosen because it reuses the merge's check.
- **Whose limits the result has:** those of whoever pushed the head, and of whoever pushed the base when it
  isn't the default branch, since an update brings that work in too.
- **Missing, and refused saying so:** a head in a fork (it's the fork's object to move; merge-upstream
  with another base branch is the likely way), and a refs/for proposal, which has no branch.
- **Not from memory:** GitHub's contract is from its OpenAPI description, and gh's from its source.
  The 422 texts other than the conflict's are recalled, not checked.
- **Heavy runs take a turn** (`tools/turn.ts`). Three of mine skipped it once, at a load over 220.

## Merge queue: the check timeout starts with the runner

- **What was wrong.** A group's timeout ran from when it was built. With the account's jobs all taken,
  a pull request could be dropped for checks that had never started.
- **Now** it runs from when the last of the group's required jobs gets its place, and doesn't run while
  one waits for a place or its concurrency group. The queue page says "Waiting for a runner". A required
  job that `needs` others counts its run's jobs until it's ready.
- **Alternative left:** a separate, longer limit on waiting. A group can wait as long as the account is
  full; nobody asked for a limit, and the queue page shows why it waits.
- **To see it happen:** set the account's jobs to 0 (`PUT /api/v3/admin/accounts/:login/places`), queue a
  pull request with a one-minute timeout, wait, then give them back. tests/system/merge-queue.test.ts does.

## Possible duplicates (`similar`)

- A route of its own, `GET /issues/similar?title=&except=`: open issues and pull requests titled alike,
  out of the newest 500, five at most. `open_issue` (MCP) answers with them; a failure there never fails
  the issue.
- Rarer shared words count for more. Files are compared only for a caller who can read contents, and what
  a caller can't read changes neither the answer nor its order.
- **Its cost was not bounded at first.** The files were joined whole and sorted before the limit, and the
  projects listed by walking every issue file. It now goes down the newest 1,000 numbers by their key and
  finds each file by its path; a test holds the rows read equal at 1,000 and 4,000 of each.
- **SQLite chose the wrong index, and the plan showed it.** A `SELECT DISTINCT project` was answered from
  the index on kind, which walks every issue file; `+f.kind` keeps it off that index. The first guess, the
  join's order, was wrong: ask for the query plan before guessing.
- **A test with one project hid a second growth.** Each file was matched against the list of all projects, so
  1,000 files in 200 projects read 204,501 rows where one project read 5,501. The architect asked; nothing
  measured it. Each file is now matched to its own project in memory.
- The web's New issue hint uses it on both forms, and `GET /record/similar`, which knew files only, is gone.
  The index `record_files_changed` then has no reader.

## MCP: naming work by number

- On main: promote by number (e5aca0dd0c), Mark seen without a stored view (96b3202303), `similar` (e203fee141).
- **An argument that's renamed still has to work under its old name.** A session that is open keeps the tool
  list it started with, so `promote` refusing `subject` broke agents mid-work. `older` in the tool's
  definition takes the old name, and any whole number is taken as text, since some clients send "111".
- **Promoting from a numbered issue makes a sub-issue**, in the same transaction. Where it can't be one
  (8 levels, 100 children) the issue still opens and the answer says why. From an issue file it can't: a
  sub-issue link joins two numbered issues, and a file isn't one.
- `POST /record/promote` stays: the issue page's own button posts to it. Only the tool changed.
- mcp's `view_binding` table has no use left; a later migration can drop it.

## A fork's pull request keeps its head

- The base stores the head itself (`fork_pull_heads`, an aspect of its own) when the pull opens and after
  each push it follows, at most 100 MB a pull. A burst of pushes is one or two copies.
- **After a merge it asks for a copy** where it used to mark the head held: with a squash the head isn't
  in the base, so marking it held was untrue and reclaim could drop it.
- Removing a commit for good drops the pull's stored head too, or the copy would undo the removal.
- **A removal and a running copy** can cross: the copy looks again, inside the transaction that stores the
  head, at whether the commit was let go, and stores nothing if it was.
- **A stranger can't fill the owner's storage.** Pulls whose author had less than write when opening share
  100 MB a repository, besides the 100 MB a pull. Past either, the pull reads from the fork and the row says
  why it has no copy of its own.
- **The engine refused every copy once the base had repacked:** a fork still lists the base's old packs, and
  adopt looked only at its present ones. Found by the system test, true of deleted forks on main as well.
  Adopt now reads the base's old packs too.

### When the fork is deleted (written, not on main yet: feat/deleted-fork-limits)

- **At the delete, not at the purge.** The first plan marked the pull, read from the fork for 90 days and
  stored at the purge. Dropped: a head is stored as its pull opens, so only the few that didn't fit are left,
  and a pull marked head-gone never read the packs held for it. So the base stores what each pull reaches at
  once, under a copy's limits, and gives every pack back, a public fork's too. Those used to be listed in the
  base for good, which was a way past the limits.
- **A restore** clears the marks and asks for copies again. Each telling carries the sequence number of the
  event that did it, and a base ignores an older one: a call that timed out can still arrive after the next.
- **A full plan** is tried again daily for the 90 days: a deleted fork has no later push to ask again.
- **Known gap:** a base that is itself deleted when the fork is restored isn't told, so once that base is
  restored, its pulls still say the fork is deleted.

## Who may merge

- The rule that the merger must be an approver left the code before this; the docs still promised it.
  Corrected on main (e77fdd791d). Parity row A-484 says why it's declined.
- Decided, so not to be reopened: a new base dismisses every approval (an approval was given to what the pull
  changed on its old base), and whoever merges needn't be an approver.

## Reads with no account behind them

- The pull request API asks which repositories its caller may read, to say whether a fork is private. That
  read refused anyone with no account, so a public repository's pulls were 401 signed out, and every
  repository's were 401 to a CI job's own token. Both now rank as the public there.
- A job's own private repository isn't listed for it in that read: the repository answers for itself, and a
  reader's standing there would be a second way in.

## A push in the timeline

- `head_ref_pushed` is githost's own. GitHub lists a `committed` for each commit; here the write that moves
  the head can't read commit messages, so a push is one line, with the head before and after.

## Two API tests that failed on timing

- A page of `/api/events` leaves out events GitHub has no name for **after** it's read, so a page back can be
  empty while `older` goes on. A reader follows `older` until it's null.
- githost's `overlaps` check joins a pull request a moment after it opens. A test that counts checks leaves
  it out by name, or waits for it.

## Teams

- Renaming was there in the organization's object and not in REST. Members, grants and branch rules hold the
  team's id, so they stay; a CODEOWNERS file names the slug, so it has to be edited, as on GitHub.
- A team has maintainers now, as on GitHub (main 2026-12-19): they add and remove members, set roles and
  rename it; deleting it and its repository grants stay the owners'. A maintainer can't rename to a slug
  another team has had, since a CODEOWNERS file may still name it. The team's page shows them its controls.
- An agent never holds a maintainer row: it manages a team only through the people it answers to
  (TenantAuth.maintainsTeam). REST used to turn every Tenant 422 into "is not a member"; only the
  not-a-member type does now, so the agent refusal reads as itself.

## Working here

- Landing: several green branches picked onto main's tip and pushed at once beat landing each, since main
  moves every few minutes. Parity rows conflict on line numbers only: take main's side and re-point.
- Two `away.ts` started in the same second collide on a git lock and one never runs. Start them apart.
- A restart of the platform drops runs still waiting in GitHub's line.

## Signed-out reads (2026-12-19)

- A signed-out caller now gets exactly what a missing repository gives from a private one, on every
  repository route: REST mapped the code service's `auth` refusal to 401, and the Repo's route guard
  answered 401 before it knew the visibility. A public repository's routes that want a credential still say
  401, in GitHub's words ("Requires authentication").
- The accounts shard reads every anonymous GET under `/repos/:owner/:repo` from routes.ts, against a private
  repository with a pull request and a wiki page and against a missing one, and compares whole bodies. Each
  route uses its own address, or the 60-a-minute limit for strangers runs out first.
- A CI job's call with no seal is a stranger like any other: 404 on a private repository.

## A deleted fork's pull requests (2026-12-19)

- The base keeps a fork pull request's head when it can. Where it has no copy, the merge gate has a
  `head_gone` blocker, files and commits answer 409 with the reason, and the pages say "Gone with the fork".
  The 409 comes from `readAction`'s catch, since the engine fails before anything cached answers.
- A migration that adds a column, where some objects may have it already, reads `pragma_table_info` first:
  ALTER TABLE has no IF NOT EXISTS. The migration runner refuses a gap in versions, so a number that can't be
  used is kept as a no-op.

## main's api/2 red, and hooks (2026-12-19)

- api/2 on main failed five checks. Mine: the anonymous 404 test (landed 0f63bd70fa) and two in collab, both
  the test's timing, not the product.
  - The v3 events list is the reads store's, which the Repo feeds after the write answers. One read right
    after a review request's removal sometimes missed it, so the test now waits for the events.
  - After a fork is deleted, the base adopts its pulls' heads one pull a step (forks/adopt). A head it
    hadn't stored while the fork was there isn't advertised as refs/pull/<n>/head until its step runs:
    measured at about half a second on GitHub's machine. GitHub has no such gap. It's left as it is for
    now; the test retries the fetch, as it already did at the open.
  - The other two went to hooks-lead (the pushed-hooks notice link) and delivery (messages).
- REST hooks read the body before the Repo decided who may, so signed out, POST /hooks {} answered 422.
  Now a body that doesn't read asks the Repo for the hooks first (the same hooks:admin): 401 or 404 before
  any 422, still 2 subrequests (landed 10494b06b6).
- The codespaces routes want a credential before they look at any repository, so signed out they say 401
  to a private repository and to a missing one alike. The signed-out check now asks only that the two
  answers be the same.
- A landing can fail on a check that main broke and fixed minutes later: look at main's newest commit
  before chasing it, then land again.

## Working here, later

- `land.ts --away` (program clone's projects/platform/tools) checks on GitHub and pushes the merged commit.
  Switching branches in the clone while it runs makes it refuse to push: run nothing else there meanwhile.
- `away.ts --ref <name>` resolves the name locally: a stale local branch of the same name (a subagent's
  worktree) gets tested instead. And its file list once came from the checked-out branch: check out what
  you test.
- A red that isn't yours on a landing: find the commit with `git log -S`, tell its author and gate-green.
