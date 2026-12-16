# Removing a commit for good (design)

port-backup-auth, 2026-12-15. For rev-authority and platform-lead to read before anything is built.

## What it's for

Someone pushed a secret, changed it at whoever issued it, and rewrote history without it. They want the
old commit gone. They know one SHA. The page asks for the **first** commit that had the secret: an earlier
one is an ancestor of the one they name, and stays (rev-authority). They can't be expected to know what keeps a commit in githost, so
they say "remove this commit", and githost lets go of it everywhere it can and names what it can't.

Today they can only remove kept tips. That isn't enough: reclaim keeps all of these (`ROOTS` in each
aspect's `-sql.ts`; `reclaim.test.ts` "A root of every aspect that owns one" checks each):

| What holds it | Until | What removal does |
|---|---|---|
| A branch or tag | it moves | **Names it.** Only a person decides what a branch should be. |
| A kept tip | 90 days, or removed | Removes it. |
| An open pull's head or base | it's pushed to, or closed | **Names it.** Force its branch, or close it. |
| A closed or merged pull's head, base, merge | never | Lets go (below). |
| A merge queue entry | it lands or leaves | **Names it,** with its pull. |
| An open decision's head | it's decided | **Names it.** |
| A draft release at a commit | published or deleted | **Names it.** |
| A fork that has it | the fork lets go | **Names forks the person can read.** Always adds "forks you can't see may still have it", without looking: a count for one SHA would tell them what's in somebody's private fork. (rev-authority) |

## The shape

1. **Ask.** `POST …/commit-removals {sha}`, and a page in settings. It starts one engine job and answers
   202 with the removal's id.
2. **Look.** The job gets every root, each with what it belongs to, and answers which of them reach the
   commit. One walk over the commit graph marks the commit's descendants, so it doesn't cost a walk a
   root. The roots and the answer are R2 objects, as reclaim's are: no list of them is held in the object
   or crosses a request.
3. **Show.** The page lists what will be let go and what's in the way. Nothing has changed yet. While a
   branch, tag, open pull, queue entry, decision or draft holds it, the button isn't offered: letting go
   of a hundred merged pulls while `main` still has the secret costs their diffs and gains nothing. Anyone with a copy can open a pull from a fork and so be in the
   way: beside an open pull, the page says that closing it clears it.
4. **Confirm.** `POST …/commit-removals/:id/confirm`, offered only once everything in the way is known and
   gone. It agrees to a rule, with the total: "812 closed pull requests will lose their diffs". A queue step lets
   go of a fixed number of closed pulls and kept tips at a time, in the foreground, in rounds until none holds
   it, then asks for reclaim (`askReclaim`). If a branch, open pull, queue entry, decision or draft turns up
   in a later round, it stops, and says what was already let go as well as what stopped it. (rev-authority)
5. **Check.** When reclaim settles, the same job runs again. The removal ends **gone**, or **still held**
   with by what: something may have been pushed meanwhile. It never says gone without looking.

**Between 4 and 5 the page says it's still here** (plat-pack, 2026-12-15): "Nothing points at this commit any
more, but anyone who can read the repository and knows its id, or the id of one of its files, can still
fetch it until storage is rewritten." A fetch by id refuses commits and tags no root reaches
(clone-carries.md, step 3) but not files, since checking those costs a scan for each fetch. So the removal
isn't **gone** when no root reaches the commit: it's gone when the check also finds it in no listed pack
(`stored: false`).

**When reclaim can't run.** Past `MAX_ROOTS` roots, `reclaim()` gives up with a warning in the log and
leaves nothing due, so the commit stays and the person's ask stays open. The page must say "this
repository has more refs and pulls than removal can handle, so the commit is still here", never "under way"
(rev-authority, 2026-12-15).

Every request and step makes a fixed number of calls, whatever the repository's size.

## The same secret under another SHA (platform-lead's case)

A rebase or a cherry-pick leaves a second commit, no descendant of the first, with the same file. So the
look also asks about content, and "gone" is about that too:

- It takes the files the commit brought in: each blob in its diff from its parents, with its path.
- It walks from the roots that *don't* reach the commit, and says which of those blobs they still hold,
  by path, with one holder of each ("`config/prod.env`, also in pull request #41"). That's one walk of
  all objects, about what a scan costs.
- **It tells, and doesn't decide.** A history rewritten properly still has every harmless file the commit
  brought in, so finding one isn't a failure. The person knows which file had the secret. The page asks
  them to look for it in the list, and each holder links to removing that commit too.
- The check after reclaim asks the same, so the removal ends with both answers: the commit is gone, and
  which of its files are still here.
- **What it can't see:** the secret in a file that differs by even one byte is another blob. The page says
  so: "We looked for exact copies of these files, not for the secret itself."
- A commit that brought in more files than a fixed most (to be set when measured) is checked up to that
  many, and the page says how many it didn't check.

## A pull that has let go

It keeps its title, conversation, reviews, and who merged it and when. `commits_removed_at` is set, it
stops being a root, and its Commits and Files tabs say its commits were removed, by whom and when. Its
branch can't be restored, and it can't be reopened. Its SHAs are left out for who can't write.

## Review comments hold copies

A comment's `diff_hunk` is the diff's own text, so it can be the secret itself. Clearing goes **by the
comment's commit, not by the pull** (rev-authority): a branch forced clean no longer holds the commit, so
its pull is never let go, and its old comments still have the text. Every hunk whose
`original_commit_oid` reaches the removed commit is cleared, in any pull, open ones too, in three places:

- `comments`;
- `pending_comments`, somebody's unsent review;
- `pulls_versions.prior`. Hunks do get in there: restoring a version reads `diffHunk` back out of it
  (`pulls-ops.ts`, where a discarded review's comments are put back).

So the engine's job takes the comments' commits as well as the roots, and says which reach the commit.

## Who may

An administrator of the repository, in a session they signed in to. Never an agent or a token: it can't
be undone (rev-authority). It's recorded as a kept tip's removal is, with who and when. The record can't
say which SHA, so it says how many pulls and tips let go. The removal's own row holds the SHA while it
runs, readable by administrators, and drops it when it ends.

## What it doesn't reach, and the page says so first

- **Anyone who already fetched it.** Change the secret where it was issued. That comes before all of this.
- **Words people wrote:** a title, a comment, a merge message, an issue that quotes it. They can edit those.
- **CI logs and artifacts** that printed it. They're deleted by run.
- **Backups.** An export taken earlier has it. A site administrator can also take the repository's
  database back to an earlier moment, which brings the hunks back.
- **Forks.** A fork's owner removes it there. While a fork lists the old pack, the bytes stay stored, but
  the base stops serving them.

## Not checked, and would change this

- That marking descendants over the whole graph is cheap enough on our largest repository. The scan
  already walks every object, so I expect this to cost less than a scan. The look for copies is a walk of its
  own, about a scan's cost. Both to be measured first.
- That a route can tell a signed-in session from a token at the Repo. If not, the api front must.
- That the base stops serving an object once its own packs are rewritten while a fork still lists the old
  one. It follows from reclaim-ops.ts's comment on forks; there's no test I know of.
- Whether the search index or the read caches keep file text past the rewrite.

## Order

The engine's job, with its measurement on the full-size copy. Then the removal in Repo with its tests.
Then the page and docs. The engine part needs a new image, so it should share one with plat-pack's work
on what clones carry.

**Dropped:** letting a kept tip's removal also let go of pulls. It would take away merged pulls' diffs as
a side effect of something people do for other reasons.

## Measured so far (port-backup-auth, 2026-12-15)

With git itself, on this Mac, in two clones. It isn't the engine, and the machine was busy:

| Clone | Commits only | Every object |
|---|---|---|
| program: 10,144 commits, 63,275 objects | 0.2 s | 0.6 s |
| githost: 142,706 objects | not taken | 2.3 s |

The engine's own `reaches` job (branch `proposal/port-backup-auth/reaches`, benchmark `reaches_bench`), release build, on
GitHub's runners, packs already on disk:

| Repository | Roots | Objects | Which roots hold it | With the look for copies | Reclaim's scan |
|---|---|---|---|---|---|
| githost | 89 | 90,057 | not taken apart | 0.3 s | 0.7 s |
| git/git | 4,492 | 868,078 | 1.4 s | 27 s | 28 s |

- The 1.4 s is an earlier run that asked about a merge with no files, so the second walk ended at once.
- 27 s is the dear case: none of the commit's 3 files was elsewhere, so it read every tree. It stops early when
  it finds them all.
- Peak memory for the whole benchmark, the scan included, was 795 MB on git/git and 239 MB on githost. That's
  a ceiling for the job, and it counts pack pages mapped from disk.

**What follows.** The two answers differ 20-fold on a large repository, so the page shouldn't hold the first
for the second: show what's in the way at once, then the copies when they're found. The job reports once
today, so it becomes two jobs, or one asked twice.

Still to take: the full-size copy of our own record, on this machine, and the time to fetch packs from R2.

## Decided while starting on Repo (port-backup-auth, 2026-12-15)

**More holders than one answer names.** The job's report is one queue message (128 KB), so it names at most
500 holders and gives the total. The removal goes in rounds: look, let go of what was named, look again,
until nothing it may let go of is left. A round is one job (1.4 s on git/git) and a fixed number of rows, so
no list has to be kept in R2 as step 2 says. The page shows the total and what kinds of things they are.
Confirming agrees to the rule ("let go of every closed pull and kept tip that holds it"), not to a list.
A branch, an open pull, a queue entry, a decision or a draft met in a later round stops it, and is named.

- **What's in the way is asked first, alone, and completely** (rev-authority). With 500 closed pulls named first, a
  branch that still has the secret would only turn up after their diffs were gone. So the first job's roots
  are only those that can be in the way. The page names up to 500 of them and the total.
- It's the same engine job with a different list of roots, so the engine needs no change. So is asking which
  comments' commits descend from the removed one.

**A comment on a commit that's already gone.** Comments' commits (`review_comments.original_commit_oid`) aren't
roots: an old revision's commit can have left storage. The job then can't say whether it descended from the
removed one, and answers `broken`. Its hunk may still hold the secret, so "can't tell" must not be read as
"clear". Recommended: the page says how many such comments there are, and offers to clear their diff text too.
It isn't done unasked, since most of them have nothing to do with the secret. While any are left the result says
"gone, except N comments we couldn't check", never just "gone" (rev-authority). Those on a path the removed
commit touched should come first, with links to their pulls. That's an order and not a filter, since a rename
gets past it. It needs the engine to name those paths, which it doesn't yet.

Where things are: `pulls.head_oid`, `base_oid` and `merged_oid` are the roots (`PullsSql.ROOTS`). The diff
text is in `review_comments.diff_hunk`, `pending_comments.diff_hunk` and `pulls_versions.prior`.

**What the engine's answer can and can't say** (from rev-engine's review, 2026-12-15).

- It says what the id is. A tag, a tree or a file gets no "what holds it", since an empty list there would read
  as gone. The page takes a tag's commit, and refuses the rest.
- *Stored* is by the listed packs, not by what's on the engine's disk, which keeps a rewritten pack until it's
  told to forget it. So the check can run before that. But the engine may go on **serving** the commit from
  its disk until then (fault 2, plat-pack), so "gone" also waits for that fix.
- `files_unread` and `copies_unread` count trees that aren't stored. Above 0, the page says the look for copies
  was incomplete.
- **The check at the end can't look for copies** (this corrects step 5 and "The same secret under another SHA"):
  by then the commit isn't stored, so nothing says which files it brought in. The copies shown at the end are
  those of the look made before confirming. A copy pushed in between isn't seen. If that matters, the
  removal can keep the files' ids and the job can take them.

**State, 2026-12-15, after the restart (port-backup-auth).**

1. *The engine's job:* **on main, d92006b13** (rev-engine passed it; tested at a608b6ad2). Nothing calls it yet.
2. *The removal in Repo:* `proposal/port-backup-auth/removal`, not reviewed. Written and tested here:
   - `packs/holders.ts`: the roots in two lists (in the way; may be let go), tested to be exactly reclaim's.
   - `packs/removal-ops.ts`: **ask** (one removal looks at a time) and **look** (the repository's one pack job,
     kind `reaches`, with the IN_THE_WAY roots and the look for copies; waits for a running job, whose end sends
     it again). **state** answers looking, shown (the engine's answer), refused or failed. Table
     `commit_removals` (packs migration 0008: renumber at landing). `copyRoots` takes the list of roots.
   - Tests: `apps/repo/test/removal.test.ts`. A test has to take the queued look off the queue, or the
     object's alarm runs it between visits.
   **Rule (rev-engine):** `kind: null` is also the answer for an id that never existed. So the first look must
   have found it as a stored commit, or the removal is refused; only then can the check end as "gone".
3. *Next there, in order:* the total of what it may let go of, for the confirmation (a second look, the
   LETS_GO roots, no files); confirming in rounds;
   the check at the end; comments' diff text; the route, page and docs.
4. *Waiting on others:* sh-sysdog's full-size proof of a kept tip's removal (fault 1 is on main, 4991d7bab; fault
   2 is plat-pack's). When plat-pack's "not our ref" refusal lands, tighten `tests/system/kept-removed.test.ts`
   on git's 500.

## The rest of "remove this commit", decided (port-backup-auth, 2026-12-16)

State of `proposal/port-backup-auth/removal`: main has been merged in. holders.ts covers exactly what stays (reclaim's `STAYING_QUERIES`): made objects are in LETS_GO, with a test. A look whose report doesn't parse now ends the removal failed rather than leaving it looking.

**The last step is reclaim's own.** Once nothing that stays reaches the commit, the removal asks for reclaim, and the rewrite deletes it.

States, in order (`commit_removals.state`; the table's CHECK widens in 0008, since it hasn't landed):
1. `looking` → `shown` (built). The look covers IN_THE_WAY only, with files. If anything holds it (`holding_total > 0`), the page names what does, and the administrator clears those and asks again. Nothing goes until that look is clear.
2. `counting` (next). A second `reaches` job with the LETS_GO roots and `files: false`. `holding_total` is what confirming lets go of. The named oids are mapped back to kinds by SQL (kept tip seq, pull number, made object) for the page. → `ready`.
3. `confirmed`, `POST …/confirm` (members:admin, recorded with who). It agrees to the rule ("let go of every closed pull, kept tip and made object that holds it"), not to a list. Then rounds, one `reaches` job each, over **all** of STAYING_QUERIES. For each named holder: if it's in IN_THE_WAY (a branch pushed since, a pull reopened), stop, as `stopped`, naming it. Otherwise let it go: delete the kept tip (recorded as a removal, as removeKept does); delete the made object; and for a done pull, clear its roots and its diff text (see below). Repeat until `holding_total == 0`. Then ask for reclaim → `removing`.
4. `removing` → `gone`. Once reclaim's rewrite has swapped (`ReclaimOps` knows), a last `reaches` job with no roots and no files must answer `stored: false`. The look must have found it stored as a commit first (rev-engine's rule). Until plat-pack's serving fix (fault 2) is on main, the page says "gone from storage". While comments couldn't be checked, the result says "gone, except N comments we couldn't check".

**Letting go of a done pull** needs PullsSql support that isn't written: null `head_oid`/`base_oid`/`merged_oid` for that pull, and mark its diff as removed so the page says so rather than erroring. Its `pulls_versions.prior` and `review_comments.diff_hunk` for that pull are cleared too, since they're copies of the diff. Not done yet: decide whether this is per pull or per comment.

**Comments** (`review_comments.original_commit_oid`) not reached by anything: one more `reaches` job with those as roots tells which descend from the commit. Those comments' `diff_hunk` is cleared. `broken` ones are counted and offered.

**Who may**: members:admin to ask, confirm and see the look (rev-authority's conditions in "Who may" above). The API route is `…/archived-refs/removals` (POST ask, GET state, POST `:id/confirm`), with web on the ref log's page.

Cost: each round is one job of about 1.4 s on git/git, with a fixed number of rows each, so subrequests stay bounded per request.

**Where port-backup-auth stopped (2026-12-16, before a renewal).** The removal branch is pushed at 5da3cae3a and is clean. Nothing of step 2 (`counting`) is written yet. The plan for it:
- In migration 0008 (not landed, so edit it in place):
  - widen `state`'s CHECK with `counting`, `ready`, `confirmed`, `stopped`, `removing`, `gone`;
  - add `count_job_id TEXT`, so the look's answer stays on `job_id`'s row;
  - widen the one-at-a-time index to every state still under way: `looking`, `counting`, `confirmed`, `removing`.
- `PacksSql.selectRemovalLooking` becomes "the removal under way".
- `RemovalOps.swapped`: a shown look with `holding_total == 0` goes to `counting` and sends packs/removal. `look()` then starts the LETS_GO job with `files: false` and sets `count_job_id`. That job's swap → `ready`.
- `state()` returns `ready` with the look and the count, plus the named holders mapped to kinds.
- Tests go in `apps/repo/test/removal.test.ts`, which shows how a test takes the queued message off the queue.
Also pending for this agent after the removal: platform-lead's fault 2, what a restore should bring back (agents' budgets and ledger, sessions, goals, transcripts, runners, credentials, inboxes), decided with reasons.

**The count is built (port-backup-auth, 2026-12-16, renewed session).** On `proposal/port-backup-auth/removal`, not reviewed:
- Migration 0008, edited in place: the full state CHECK; `job_id` is now *the step running* (null between steps), with `look_job_id` and `count_job_id` keeping the answers; the one-at-a-time index is `ON commit_removals ((0)) WHERE state IN ('looking','counting','confirmed','removing')`. `ready` blocks nothing, since it waits for a person.
- `removal-ops.ts`: `look()` runs whichever step the row is at (`STEPS`: looking → IN_THE_WAY with files, counting → LETS_GO without). `swapped(sql, jobId, now)` moves looking → shown | counting (and sends it) | refused | failed, and counting → ready | failed. "Clear" means `holding_total == 0 && broken_total == 0`: a root the look couldn't tell about is shown, not guessed past.
- A count that finds the commit no longer stored fails ("the commit was gone by the count"), since the look had found it.
- `state()` reads the row's state. `ready` carries `look`, `count`, and `letsGo`: `holders.ts named()` maps `count.holding` (at most 500) to kept tips, done pulls and made objects, one `json_each` scan each (`RefsSql.selectKeptAt`, `PullsSql.selectDoneAt`, `ObjectsSql.selectMadeAt`). A root gone since names nothing.
- Tests: `apps/repo/test/removal.test.ts`, 5 tests. The test's `answer()` takes a step the swap sent off the queue in the same visit; otherwise the object's alarm runs it first.
Next: confirming and its rounds.

**Confirming and the rounds are built (port-backup-auth, 2026-12-16).** On the removal branch, not reviewed:
- `RemovalOps.confirm(context, id, by, now)`: only a `ready` removal, recorded in `confirmed_by_*`/`confirmed_at`. It returns 409 while another removal is under way.
- Each round is a `reaches` job over reclaim's STAYING_QUERIES, without files. At its swap (`round()`):
  - a broken root stops the removal;
  - when nothing holds the commit, reclaim is asked for → `removing`;
  - when a named holder is in the way (`holders.inTheWay`, one scan per IN_THE_WAY query), the removal stops, naming it, and nothing in that round is let go;
  - otherwise `letGoOf` lets each named holder go, `rounds` and `let_go` are counted, and the next round is sent;
  - more than 20 rounds stops the removal.
- **Done pull, decided per pull**: `pulls.let_go_at` (pulls migration 0018). ROOTS, OPEN_ROOTS and DONE_ROOTS all exclude a pull once it's let go. `PullsSql.letGo` clears `review_comments.diff_hunk` and `pending_comments.diff_hunk` for the pull, and deletes its `pending/*` versions (the only kept versions holding diff text; their bytes come off stored bytes). head/base oids stay: they're ids, not content, and nulling NOT NULL columns read everywhere buys nothing.
- **A trap that cost a test run:** reclaim-ops imports removal-ops, so a module-level `STEPS = {queries: ReclaimOps.STAYING_QUERIES}` was `undefined` at load. copyRoots then defaulted to ROOT_QUERIES. `stepOf()` now reads the lists when a step starts.
- Tests: removal.test.ts has 7 tests, and reclaim, export, objects, pack-jobs, pulls and refs are green.
- Open: should `removing` hold the one-under-way slot until the end check? It does for now, so a second removal waits for reclaim. Revisit with the end check.
Next: the API route (`…/archived-refs/removals`), then the end check, a let-go pull's diff reading as removed, comments, page and docs.

**Routes, the end check and the reviews (port-backup-auth, 2026-12-16).** Branch `proposal/port-backup-auth/removal`, not landed:
- **Routes.** Repo: POST `/refs/kept/removals` `{commit}`, GET `/refs/kept/removals/:id`, POST `/refs/kept/removals/:id/confirm`, all members:admin. The client is `@githost/repo/removal-client`, and the types are in `packs/removal.ts` (`@githost/repo/removal`). API: `/api/v3/repos/:o/:r/archived-refs/removals[/:id[/confirm]]` (rest `askRemoval`, `removalOf`, `confirmRemoval`), CALLER_CALLS + 3 at most. The answer names what's in the way (`holders.inTheWay`: refs by name, open pulls by number, and merge-queue/decision/release entries by kind) and what confirming lets go of (archived refs by archive name, pulls, made objects), plus copies, who confirmed, rounds and how many were let go.
- **Who.** Every removal is recorded with an account. A subject with none (a service acting for no one) gets 403 (rev-authority). rev-authority passed who-may at f20440001.
- **The end check.** In `removing`, the check runs once `ReclaimOps.settled()` (ASKED cleared). It's a `reaches` job with no roots: not stored → `gone`; still stored → `failed`, naming borrowed packs if the repository is a fork. rev-engine confirmed that building "gone" on reclaimPick holds for a repository's own packs. Forks that borrow a pack, and earlier clones, keep their copies, and the `gone` doc says so.
- **The race the system test found.** A round let go of kept tips and asked for reclaim, and reclaim dropped the commit before the next round, which then failed it as "gone by the round". Fix: from **confirm**, the commit itself is a root for reclaim (`PacksSql.REMOVAL_ROOTS`), but it's in no staying list. The concluding round releases it. A stop or failure drops it.
- **rev-engine's fixes**, all in: a let-go pull can't be reopened (422); a count with broken roots stops; a clear round with a moved root looks again, within MAX_ROUNDS.
- **Proof** for rev-authority (holes 16 and 28): `tests/system/commit-removed.test.ts`, which is running.
- **Left:** a let-go pull's diff reading as removed (its files/commits reads now hit missing objects); comments outside let-go pulls; the page; the docs; landing.
- **Seen on githost.ai, not mine:** r24 (githost/program) stopped repacking. Its reclaim record has `collect` stuck after a rewrite restarted on a moved root, and an index job is past its deadline. jobs-ops `repack()` skips while `selectCollect` is set. Flagged to plat-pack, sh-cfdeploy and plat-git.

**Comments, the 410, the page, and the system test passing (port-backup-auth, 2026-12-17).** Branch `proposal/port-backup-auth/removal`, merged with main, not landed:
- **Clearing.** After the rounds, a `clearing` step is a `reaches` job over `PullsSql.COMMENT_ROOTS` (each comment's commit that still has a hunk). Hunks on commits that reach the removed one are cleared in comments, pending comments and `pulls_versions.prior`, and unreadable ones are counted as `comments_unchecked`. rev-git's MUST: clearing shared the rounds' counter. It now has its own (`clears`, MAX_CLEARS 200 steps of 500 commits), and past it the unnamed commits are counted as unchecked, a lower bound. Not reached: a comment on a commit that doesn't descend from the removed one, whose excerpt diffs against a base that does. The docs say so.
- **A let-go pull** answers 410 for its diff, files and commits (code-ops `pullSides`) and 422 on reopen.
- **A bug the system test found:** a let-go pull still advertised `refs/pull/N/head`. An old clone pushing the removed commit was told the server had it and sent nothing, so the push failed with "missing object", and a mirror would ask for objects that are gone. The advertisement (git-sql `selectAdvertised`), objects-own's tips (`PullsSql.selectHeads`) and reclaim's `visibleQueries` now skip let-go pulls.
- **Main's visible roots.** Main's copyRoots now copies the advertisement's roots (visible) ahead of every job's own. For a removal's look, count and clearing, refs would then answer for what's let go, so visible passes run only for whole copies (ROOT_QUERIES, STAYING_QUERIES).
- **Migrations renumbered at the merge:** packs 0009-commit-removals, pulls 0019-let-go (main took 0008 and 0018).
- **The page.** On the ref log, "Remove a commit…" (administrators) leads to `log/removals`: what removal can't reach comes first, then the id. `log/removals/<id>` shows each state: in the way (with links), what confirming lets go of, copies of its files, Confirm, progress, gone. Server-rendered, with "Check again" rather than a self-refresh. ui.test covers it with mock states. design-head has settings-ink reading it at 390/1440, light and dark. **Don't land before those notes arrive.**
- **Docs:** docs/api/archived-refs.md, "Removing a commit".
- **Proof:** `tests/system/commit-removed.test.ts` passes. The commit goes from confirmed to gone in about 11 s; then API, web, raw, archive, compare and git fetch serve nothing of it to anyone; the clean history clones and passes fsck; the pull stays closed; and every invocation stays in its subrequest bound.
Next: settings-ink's notes, land with land.ts, then fault 2.

**Landed (port-backup-auth, 2026-12-17): githost main `67768bcd0feadf4fd95e4812d301e2b20e12f103`.** After settings-ink's second read: "what held it" is said as a group where only the total is left, and a ref in the confirmation is set as a ref. rev-wire's nit is in too: fallback reasons are sentences. land.ts caught format and two lint errors, all fixed. Left with others: `CoverOps.dropAll(sql, "a removal released", now)` in `RemovalOps.release()`, which rev-engine adds when cover-2 lands (a cover built before a removal would otherwise still stream the commit). Next (mine): agents in the accounts export and the "people: N-1 rows" re-export failure (sh-sysdog's drill, program#366).
