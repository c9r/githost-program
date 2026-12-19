# Pack maintenance, bounded and incremental (pack-upkeep, 2026-12-17)

*The first worked case of "upkeep is incremental" (MECHANISMS.md rule 7, on project/architecture). It covers what
changed in githost's pack reclaim, why, what was measured before and after, and what's still open. The code read it
starts from is `research/storage-reads-and-writes.md` on program main, first section. The design it changes is
`design/repo-packs.md` and `design/repo-packs-reclaim.md` in this folder.*

## The problem, as found

The research had it right. On githost/githost, reclaim ran a scan or a rewrite about every 20 s, and three things
compounded:

1. **Every job cleared `pack_job_roots` and copied every root back in** (`copyPages`: `DELETE FROM pack_job_roots`,
   then `INSERT … SELECT` of every ref, kept tip, pull head/base/merge and more, in pages). A job wrote each root
   twice, plus its index entry. Roots grow with history: kept tips are kept 90 days, and every pull ever keeps its head,
   base and merge.
2. **A rewrite refused because a root moved was started again at once** (`swapRewrite`: `markReclaim(sql, now)`).
   Each restart paid (1) in full. The engine's side was already incremental (reclaim.rs `collect` walks only what the
   moved roots reach beyond the rewrite's set); the Repo DO's side wasn't.
3. **A scan was made due at once after any swap** that left a mark unscanned (`next`: `marksUnscanned → now`). On a
   repository force-pushed every few minutes, that put a full scan between rewrites, bypassing the 10-minute cadence
   the marking itself set (`noteMarked → noteStray`).

## What changed (githost main, see "Landed" below)

- **`pack_job_roots` is kept between jobs and brought up to date, not rebuilt.** `copyRoots` now prunes first: a page
  of the table at a time, it deletes rows no root query has, and clears the visible flag of rows no visible query has
  (`PacksSql.pruneRootsPage`, a `NOT EXISTS` probe per row and query, on the root columns' indexes). Then it inserts,
  with `INSERT OR IGNORE` and an upsert that sets `visible` only where it was 0. A root that stayed is read and never
  written. Paging, the one-copy-at-a-time rule, and the moved-root check at the swap are unchanged.
- **A rewrite a moved root refused is collected again a minute on** (`RECLAIM_COLLECT_MS`, 60 s), not at once. The
  minute coalesces the pushes that land in it into one step, and bounds collects to 60 an hour whatever the push rate.
  It's under the engine's idle timeout, so the collect still finds its rewrite's state on the engine's disk. A scan on
  its own cadence may still go first.
- **An unscanned mark after a swap waits for the stray cadence** (`noteStray`: 10 minutes after the last scan at most),
  as the marking itself asked, instead of a scan at once.
- **The roots object streams by index.** `selectRootsPage` sorted the whole table for every page. It now reads each part
  (visible, then the rest) by a new index, `pack_job_roots_visible (visible, oid)` (packs migration 19). The two counts
  are one statement.

What didn't change: what a job is given (every root, visible first), the swap's check, the engine, and the subset copy (a removal's look). That last is rare. Each one makes the next whole
copy write the difference.

## Measured

`apps/repo/test/reclaim-cost.test.ts` runs a simulated hour in the Workers pool. The repository is shaped like
githost/githost: 800 branches, 2,000 kept tips, 900 pulls with 100 distinct bases and three quarters merged, which is
5,275 root rows, about 4,500 distinct. Pushes arrive as a seeded Poisson stream, one every 25 s on average (148 in the
hour, about githost.ai's 2.4 a minute). Every third push is forced, leaving a kept tip and a pack a scan then finds
holding unreachable bytes. A fake engine swaps each job 20 s after its start. Every statement a job's start (`reclaim`)
and its swap (`JobsOps.swap`) runs goes through a proxy that sums `cursor.rowsRead` and `rowsWritten`. The job's report
POST (one row) isn't counted. The repository's first job is shown apart: it fills an empty table, once per repository.
A deployed repository's table already holds its last job's roots, so it skips that.

| githost/githost's shape, one hour | Before (main 6cdc83225) | After |
|---|---|---|
| Jobs | 63: 5 scans, 21 rewrites swapped, 36 refused (a root moved) | 50: 5 scans, 22 swapped, 22 refused |
| Rows written per rewrite (swapped / refused) | 11,055 / 11,141 | 42 / 35 |
| Rows written per scan | 11,484 | 408 (its swap's row per pack) |
| Most rows written by one job | 11,771 | 615 |
| **Rows written per hour** | **690,638** | **3,746** |
| Rows read per hour | 2,704,743 | 2,364,518 |
| Rows read per rewrite (swapped / refused) | 49,433 / 40,825 | 53,441 / 44,306 |
| First job (empty table) | 7,460 W | 11,136 W (index entries now) |

The same hour with a quarter of the roots (1,318 root rows) wrote 179,000 rows before and 3,746 after. After the
change, writes are the same at both sizes, so they don't grow with history. Before, they grew with it linearly. Reads
still do (637,784 vs 2,364,518): see "Still open".

The test asserts the shape:
- a rewrite writes under 100 rows, and within 20 of what the quarter-size repository writes;
- no job past the first writes 1,000;
- an hour writes under 20,000;
- after a refused rewrite, no job but a scan starts within the minute.

Both of its tests fail on the old code. `reclaim.test.ts` gained a test that a second copy over 2,000 kept tips writes
under 20 rows (6,009 before), drops an expired tip, and moves the visible flag both ways (branch deleted → kept tip;
main moved on → its old tip only a pull's base).

Per push, amortized: 3,746 W / 148 pushes ≈ 25 W. The scans' `pack_live` rows are most of it. Their count grows with
the pack count, which repack bounds; the simulation runs no repack, so its pack count grows all hour.

## Assumptions behind it, unchecked

- **githost/githost's shape** (4,500 roots, 2.4 pushes a minute, a third forced) comes from agent-programs' read of
  githost.ai's logs and the research's 18,000 W per job. It wasn't counted from the live database. A different mix
  changes the absolute numbers, not the shape: before scales with roots, after doesn't.
- **A 20 s job.** Real rewrites take longer on big packs. A longer job means more refusals, and after the change each
  refusal costs ~35 W rather than ~11,000.
- **`rowsWritten` as Cloudflare bills it.** The cursor counts index entries (the first fill now shows them). Billing
  could differ in detail. The ratio wouldn't.
- **Collects converge.** A collect's window is its start, its walk of what moved, and its report. With 2.4 pushes a
  minute and a 20 s window, about half of rewrite attempts swap (22 refused for 22 swapped in the hour above). That holds
  only while pushes arrive slower than a collect's window. See below.

## Still open (for architect and platform)

- **Reads per job still grow with the roots: about 10 per root.** Every job streams every root into its roots object;
  the engine walks from all of them. The prune and insert each read every root once, and the swap's moved-root check
  reads them again. That's 44–53k rows read per job at githost/githost's size, against MECHANISMS.md's ≤ 1,000 R per
  step. Getting there needs the roots to stop being re-read per job:
  - each root-owning table logs its changes (SQLite triggers on refs, kept_tips, pulls, merge_queue_entries, decisions,
    releases and made_objects into one `pack_roots_changed` table, so no write site can forget);
  - the swap's check becomes "is anything logged since the copy" (one row);
  - the engine keeps the last job's roots and is sent only the change.

  That last part is an engine change. I didn't do it here: writes were the cost by three orders of magnitude, and the
  triggers touch every aspect that owns roots.
- **Starvation isn't impossible, only unlikely.** A swap needs a collect's window with no root moving. On a repository
  pushed to faster than a collect can start and report, every collect is refused, though each now costs a few dozen
  rows, and at most one a minute. MECHANISMS.md's answer is to shrink the scope rather than retry whole. Here the
  scope is already one pack, so shrinking it further means the swap has to tolerate moves. Two ways:
  - the receive path tells the swap whether a push's connectivity used an object only the rewritten pack held (engine
    change);
  - or the swap holds root-moving writes for the moment a short engine call takes.

  Neither is done.
- **architect's "no copying roots into a job table".** The table stays, but now it's a mirror that only changes when
  roots do, not a per-job copy. The swap's check has to compare "roots now" against "roots the job was given" inside
  one transaction, with no await. Reading the roots where they live gives the engine its list, but not that check. The
  change log above would give it with no mirror at all, and is the way to retire the table.
- **Scans write a row per listed pack** (`replaceLive`). That's bounded by repack, not by pushes. Fine at ten-odd
  packs, and worth a look if pack counts grow.

## Landed

githost main **47ae896316** (platform-head, 2026-12-17, a fast-forward from 6cdc83225e). Checked on it: the repo suite
(132 files, 2,636 tests), repo typecheck, lint, and format.

githost main **a1f90d7f53** (2026-12-19, land.ts --away): a merge never mixes packs the scan's set
judged with packs listed since it (the wiki save's 409; see "The wiki save's 409" below). Checked on
the merged commit on GitHub; reclaim.test.ts's new case failed against the old src.

githost main **c150ad0c77** (2026-12-19, land.ts --away): githost/githost#304. The issue record's pass
also lists an issue file a later commit in the same pass put back as it was, with no changed keys,
so the Repo raises each commit's events from history. The walk stays within the pass's own commit
limit. Engine only, live on githost.ai in main e0d60709ce. I haven't yet seen it work on a real pass.

githost main **a3f917d4c8** (2026-12-19, land.ts --away): the commit search walk's price.
commits_fts at pgsz 64000 (search migration 4), PAGE 250, priced 5 R / 17 W a commit plus 60 / 40
(architect, MECHANISMS.md §5). The four web checks that failed also failed in main's last whole
run (access-set's token change), and land.ts went on past them. Numbers below.

## The fetch stall under load (2026-12-17)

product-head's load (projects/product/notebooks/judged.md on project/product: 4 writers, about 85 pushes a minute, 8
minutes) had 3 of 7 fetches take 108–120 s. The cause is in the engine's gate. Maintenance and step 2a didn't cause it.

- A fetch with haves on a cold view reads by range: it builds its pack under a fetch permit (main.rs `prebuilt`). Still
  holding that permit, it's admitted again at weight 0 for its flight (`flight::begin`), in the same fetches lane.
- The gate serves requests strictly in arrival order. A fetch that queued in between waits for the room the first
  holds, and the first waits for its turn behind it. Both wait out WAIT_CAP (120 s). That broke the module's own rule
  that a permit is never taken while another in the same lane is held.
- Locally the fetches lane is one fetch wide (FETCH_WEIGHT, 64 MiB: no container limit to take a share of), so the
  writers' `git pull --rebase` fetches beside the probe's trigger it often. A wider lane needs to be full first.
- The slow lines in product-head's excerpt are "read by range … 0 MiB of fetches, gate 119.99 s", the waiting half.
- It predates 2a: the ranged path landed earlier the same day. Maintenance only makes cold views more frequent.
- I didn't run the load with maintenance off or before 2a. The unit test shows the deadlock needs only two
  concurrent fetches, one of them by range.

Fix (proposal/pack-upkeep/3): a permit of no weight goes in at once and never queues (flight.rs `Gate::enter`). It
takes no one's room. The test `a_permit_of_no_weight_never_waits_behind_the_queue` waited the whole cap before the
fix and goes straight in after.

Measured with the same script, on main plus the fix (local, so only comparable with product-head's run):

| fetch under load | n | median | worst | gate waits over 1 s |
|---|---|---|---|---|
| main 065e6edd9 (product-head) | 7 | 3,091 ms | 119,881 ms | 8, each 102–120 s |
| with the fix | 18 | about 1,200 ms | 2,217 ms | 0 of 250 (worst 0.18 s) |

Push stayed under 1.6 s and clone under 5.1 s. The script stopped in the seventh minute: its storage walk met a pack
that maintenance had just retired (a race in the script's `dirSize`, not in githost), so there's no "after" row.

## A removed secret that wasn't split out in time (2026-12-17)

tests/system/kept-removed failed on main after 2a: a commit force-pushed away for good was "not split three minutes
on". 2a caused it.

- A push that lands while a scan runs leaves marks the scan couldn't see, so reclaim has to scan again. Before 2a it did
  so at once. 2a sent that rescan through `noteStray`, which waits for the stray cadence: the last scan plus 10 minutes.
- The "under threshold" in the test's output was the earlier scan's verdict, still on show. The threshold doesn't
  decide removals: anything marked for removal is split whatever its size.

Fix (proposal/pack-upkeep/4): when marks were made after the scan's roots were copied, the next scan is due a minute
later (`RECLAIM_COLLECT_MS`), the same wait a new mark gets, so pushes in that minute share one scan.

Checked, on GitHub's machines:

- kept-removed passes on the commit before 2a, and on the fix merged with main.
- The new test in apps/repo/test/reclaim.test.ts, "scans again a minute after a scan that couldn't clear the marks made
  while it ran", passes with the fix and fails with it reverted. Two earlier versions of it passed without the fix: one
  started from a repository never scanned, the other had an upper bound too loose to tell a minute from ten.
- The cost harness gives 2a's figures unchanged: 5 scans, 3,749 rows written and 2,364,552 read an hour.

The flood test in the same file ("goes ahead of a flood") failed now and then for another reason: the object's own alarm
took the reclaim message while the test was driving the queue by hand. The test now deletes that alarm first, and passed
20 times out of 20.

Landed on githost main as 0990915469 (platform-head, 2026-12-18), as one commit.

**Walked on main (2026-12-18, at e2e8bc43d9, on a GitHub machine).** A password file pushed to a public repository, then forced
away, with a branch pushed and deleted right after. It was in a hidden pack about 2 s after the last push. The later pushes
had marked the packs again, so one more scan ran, and nothing was due after 64 s. A stranger's clone passed fsck without the
secret commit.

Walks run well on GitHub's machines when this one is short of disk: put the script on a throwaway commit (`git commit-tree`
on the commit to walk) and pass it to away.ts with `--ref`.

## Step 2b: the roots log (2026-12-18, not landed yet; held, see below)

Branch proposal/pack-upkeep/2. 2a stopped writing every root for every job; each job still read them all. 2b reads only
what changed.

- **The log.** Triggers on every table that holds a root (refs, kept_tips, pulls, merge_queue_entries, decisions,
  releases, made_objects, commit_removals) write each changed id to `pack_roots_changed`. They're triggers so that no
  write path can leave one out. A migration that rebuilds one of these tables drops its triggers: roots-log.test.ts
  fails if a root table has none.
- **The fold.** A job about to start folds the log into `pack_roots`, 512 changes a page, and deletes what it folded.
  That's the prune: the log holds only what changed since the last job.
- **The swap** asks the log whether a root moved, instead of comparing every root.
- **The engine** gets the last full list in R2 plus the changes since. A new full list is stored once the changes pass
  an eighth of the roots (at least 512, at most 4,096).
- **The first sync** walks the roots there already are, with a cursor, at most 4,096 a step.

Measured with the same simulated hour as 2a (148 pushes):

| | 2a | 2b | 2b, a quarter of the roots |
|---|---|---|---|
| Rows read an hour | 2,364,552 | 70,267 | 70,262 |
| Rows written an hour | 3,749 | 4,417 | 4,417 |
| Read per rewrite (swapped / refused) | 53,441 / 44,306 | 1,653 / 1,220 | 1,655 / 1,220 |
| Read per scan | not noted | 1,412 | 1,406 |

Reads no longer grow with the roots. A push writes 17 rows in the harness, about 4.3 of them the log's. (An earlier
figure, 1,194 rows read a push against 514 on the smaller repository, was the harness updating pulls without their index.)

First sync of 20,000 roots: steps of 4,096 roots read about 24,600 rows and write about 12,300. The last step read
161,838 and wrote 30,884, because it also stores the first full list. 200,000 roots took 2 alarms in one run and 4 in
another: an alarm runs as many steps as it has room for, so it isn't one page an alarm.

What went wrong on the way, worth knowing for any trigger:

- **`rowsWritten` counts what triggers write.** `expireKept` used it as the number of kept tips deleted. With the log,
  a pass of 500 read as 1,000, not a full page, so an ask to remove 1,201 tips stopped with 701 left. refs.test.ts caught
  it. It now counts the rows returned. The other uses on these tables only ask whether it's above zero.
- A step bounded by pages (8) rather than rows needed two steps for an empty repository, since there are 14 root
  queries.
- A rewrite already running when 2b deploys has no log of the pushes since its start, so with no base the swap takes
  the roots as moved.

Open:

- Storing a full list reads every root in one alarm, for one R2 put.
- Not tried on a copy of real data yet, and not walked.

**The settle, paged (2026-12-18, architect's ask).** Storing the first full list marked every root in one UPDATE. It now
settles 512 rows a transaction, and nothing folds or starts a job until it's done. 200,000 roots: the longest wait was
14–22 ms over five runs, where one of two runs before had 282 ms. 20,000 roots: ten steps instead of five, at most 12,297
rows written in one (30,884 before); the step that stores the list reads 105,944.

**Backup (2026-12-18).** The backup check failed twice on 2b ("table acts: 4 rows read, the snapshot has 5"). It passes on
GitHub at 7784328284, which has main's own fix for a table's row 0 merged in. Local restores are still to do.

**Walked as a deploy meets it (2026-12-18, on a GitHub machine).** Main's code took a public repository with 2,500 branches, a
pull request, a commit forced away and a branch deleted, then stopped. 2b's code started on the same data.
- Every branch was listed and the pull request was open. The first push after the upgrade took 107 ms; ten later ones 77–90 ms.
- The scan main had left running was refused once ("the engine doesn't know the job: it restarted") and started again by itself.
- A secret pushed and forced away after the upgrade was in a hidden pack within 7 s, and everything was settled after 68 s.
- A stranger's clone passed fsck and held neither that secret nor the commit forced away before the upgrade.
- Read from the database at the end: 2,504 roots kept, the full list stored, and 20 changes not folded yet (the ten last pushes,
  two each).

**First sync on real data (2026-12-18).** restore-proof ran it on the tables of the 12-17 backup, in their own folder; only
counts and times came out. Every one matched the root queries, with nothing left to settle.

| Repository | Roots | Alarms | Most read in one | Most written in one | Longest wait |
|---|---|---|---|---|---|
| githost/githost | 10,010 | 5 | 63,483 | 12,908 | 271 ms |
| githost/program | 105 | 1 | 1,948 | 449 | 212 ms |
| the next by refs and kept tips | 593 | 1 | 9,596 | 2,402 | 260 ms |

The waits are the machine's: its load was about 145, and 105 roots waited nearly as long as 10,010. That backup has refs,
kept tips and pulls; it had no decisions, releases, queue entries, removals or made objects to try.

**A list that goes missing.** A job that fails now has the next sync store the full list anew (`distrustRootsBase`). Before,
a list that was gone (a database put back to an earlier time) would have failed every job until an eighth of the roots had
changed. The daily orphan sweep isn't such a case: it collects only `.pack` files and cover parts.

Main's newer restore code (a restore remakes what one aspect changes in another's table) fits 2b: each trigger is made by the
aspect that owns its table, and the log is an aspect of its own.

Next after 2b, agreed with architect: the delta as its own R2 object, in the full list's order, paged out of
`pack_roots_delta`, so the engine merges two streams and holds neither. The bound can then stay at an eighth of the roots
at every size.

### The list is checked before every rewrite's swap (2026-12-18)

**Why.** Main read every root for each job, so a missed root couldn't outlive one job. A kept list stays wrong until
something reads the tables again. A root missing from it means its commits are left out of the next rewrite, and the old
pack is deleted from R2 15 minutes after the swap. Getting them back then takes a scheduled backup or somebody's clone:
Cloudflare's point-in-time recovery doesn't cover R2, and the 90 days a kept tip gets don't help, as it's a root itself.

**What was considered.** Holding the old pack until a check once an hour (mine): it needs the pack put back, delays a
removal, and misses a root that comes back in between. Checking before the swap (architect's) has none of those faults:
nothing folds while a rewrite runs, so the list checked is the one the rewrite used, and the old pack never leaves the list.

**What it does** (`wrongRoots`, `PacksSql.compareRootsPage`): walks the list and every root query side by side in id order,
2,048 live roots a page, outside the transaction, leaving out what the log explains. Both directions, and which side
(visible or kept) each is on. Wrong: the swap is refused, an error is logged, the list is made again, and the same rewrite is
collected again 10 minutes on. Not checked is refused as well.

**Two faults architect found by reading, both mine to have missed:**
- **Main had gained a root the log didn't see** (a fork pull request's stored head). My trigger test read only each query's
  FROM; it reads JOINs now. Two changes, each right alone, would have lost commits together.
- **A deploy that changes a root query** left out the rows already there. The list keeps the queries' text and is made again
  when it differs.

**Cost,** measured in workerd:

| Roots | Rows read | Whole check | Longest wait for another request |
|---|---|---|---|
| 20,000 | 55,000 to 60,000 | 40 to 45 ms | 6 ms |
| 200,000 | 552,000 to 602,000 | 670 to 716 ms | 15 ms |

About 2.8 to 3 rows a root. That needs `+head_repo_id` in visibleQueries: without it SQLite was expected to read every pull
again for each page (architect's finding, on a cut-down table).

| The simulated hour (148 pushes, about 5,300 roots) | 2a | 2b | 2b with the check |
|---|---|---|---|
| Rows read an hour | 2,364,552 | 70,267 | 306,846 |
| Rows written an hour | 3,749 | 4,417 | 4,423 |
| Read per rewrite swapped | 53,441 | 1,653 | 12,416 |

**So the cost per swap isn't independent of history:** it's a few rows for each root. On githost.ai, githost/githost completes
2 to 13 rewrites in an active hour, 38 in its busiest and 82 in a day (live-ops, from a day's logs, perhaps an undercount).
At about 10,000 roots that's an estimated 30,000 rows a swap: 0.4 million in a full hour, 1.1 million in the busiest.

**Next, to bound it** (architect's, design §5): a missing root can only lose something if it's itself among the objects the
walk found unreachable. So ask the root queries about those ids, and compare the whole list once a day. Measure two things
before building it: how many such ids githost/githost has, and what a lookup that finds nothing costs. Skipping the check for
rewrites that drop nothing unreachable was considered and dropped: a root on the wrong side does harm too.

**Not closed:** a repository whose branches move without any new pack runs no pack job, so its log still grows.

**Walked again with the check in place** (2026-12-18, a running githost on real data from the live version): passed. The
first push after the upgrade took 114 ms and later ones 80 to 91. A removed secret was split out 68 s after. Then a root was
taken off the list by hand: the check caught it before the swap, logged the error and kept the old pack listed. The same
rewrite ran again 602 s later and replaced it. The branch was cloned 280 times over that time without a failure, a full clone
holds it, and fsck is clean. At the end: 2,507 roots, none left unfolded.

### What the roots log needs before it lands (2026-12-19, agreed with platform-head and architect)

**The fault, found by asking what the first hour could delete.** Clean-up sends the engine a stored list of
roots and the changes since. The engine Worker live today doesn't know the changes and drops them without an
error. If the two Workers run different versions (during a deploy, or after rolling back only the engine),
clean-up walks an outdated list and can drop recent pushes. The check before the swap can't see it: it compares
the list with the database, not with what the engine read. Both readings missed it, mine and architect's, and
architect's approval is withdrawn until the new commit is read.

**The other gap: a mistake the checks share with today's code.** The list, the check and today's code all decide
what's in use with the same root queries. Nothing in them can catch a query that leaves something out. Only the
old pack can help then, and today it's deleted 15 minutes after the swap.

The list as agreed, and why each:

1. **The Repo object decides what the engine worked from.** The job sends its roots in a form the engine Worker
   live today refuses, so clean-up waits and tries again. The engine Worker reports the base list it read, a
   hash of the changes it applied, and how many roots it sent; the swap compares all three with what it sent,
   and replaces nothing without them. A count alone can match by accident (one added, one removed), so the hash
   is the check and the count the second. The decision sits in the code that deletes, not in how old code behaves.
2. **The first replacement in each repository that exists at the update waits a day** (not 10 minutes: nobody
   reads a log line in time at night). It records the pack and what it would drop, readable from the admin API.
   live-ops reads githost/githost's and githost/program's in that day.
3. **Every pack listed at the update is compared with what today's code judged.** The update copies, for each
   pack, the last scan's unreachable and duplicated bytes (that scan was made by today's code). A replacement of
   one of those packs that would drop clearly more is held with an error until a person lets it go. Branches
   deleted or force-pushed since that scan add to what may go, by an amount nobody can compute, so the record
   says how many there were, for a person to judge.
4. **Every pack listed at the update is kept a week after it's first replaced** (architect: by pack, not by
   repository, since each pack's turn repeats the mistake; platform-head: a week, since a lost commit may not be
   missed until after a weekend). Packs made later keep the usual 15 minutes. The total is bounded by what was
   stored at the update, once.
5. **A removal someone asked for isn't held.** It neither waits the day nor is held for a week, and when it's
   asked during the week, the packs being kept go on time too, so what someone asked to have removed doesn't stay
   in storage for days. Each case gets its own test.
6. **A tested command puts an old pack back** while it's kept, and stops clean-up in that repository until a
   person restarts it, or the next run would drop the same commits again. It refuses a pack that may hold
   something removed on request; since a removal sends the kept packs on their way, a pack still kept had no
   removal after it.
7. **An independent check in the walk,** using neither the root queries nor the list: on a copy of githost's own
   history, after replacements, every branch and tag `git ls-remote` shows and the head of every pull request,
   open and closed, still clones and opens. Plus both mixes of versions (a new Repo with an old engine Worker,
   and the reverse), each with a push landing between the stored list and the job.

It goes on main only after the queue change is live and platform-head says so.

### How the list is built (2026-12-18, on proposal/pack-upkeep/2; not yet run on GitHub)

1. **What the engine worked from.** A scan, rewrite or check carries `roots: {key, count, delta?}`. The engine
   Worker records `{key, count, digest}` at the job's start (`rootsDigest`, SHA-256 of the key, the count and the
   delta's lists in order) and puts it in the report. The Repo keeps the same three in `pack_jobs.roots_hash`
   before it starts the job, and `recordReport` turns any report that doesn't match, or says nothing, into a
   failure, so the swap refuses it and reclaim retries from a fresh list. The engine also fails a job whose
   streamed roots don't come to `count`. An old Repo's `rootsKey` is still taken, reported with `count: null`.
   Tested: a rewrite whose engine says nothing, read the base without the delta, swapped one id for another
   (same count, other digest), or names another job's object, keeps its pack; the true one swaps.
2. **The day, at the swap, from real numbers.** The first rewrite of a guarded pack runs, and its swap records what
   it would drop (from the rewrite's own output, not the scan's estimate) and refuses, keeping the output for the
   same rewrite later. Until a day after, reclaim starts no rewrite of a guarded pack; scans go on, since they
   drop nothing. Readable as `guard.first` in `GET /api/admin/repos/{r}/reclaim`. The engine has slept by the
   end of the day, so the rewrite runs again from the start, and its swap is judged on its own result; what that
   run dropped is recorded beside the first run's (`guard.first.replaced`), so what a person reads matches what
   replaced the pack (architect).
3. **The comparison.** Dropped = the pack's bytes minus what the rewrite stored (output, extras, kept). Allowed =
   the scan's unreachable + duplicated bytes, plus the larger of 1 MiB or a tenth. A pack no scan had looked at
   is allowed 1 MiB. Over that, that pack is held (`guard.held`, with the numbers and the count of branches and
   tags deleted or force-pushed since the scan, from ref_log's `replaced`), and reclaim goes on with the others.
   **Bytes, not objects, so a rewrite that only recompresses could be held by mistake:** a person lets it go
   (`release`), after which that pack isn't compared again. Counting objects would be exact, if the scan ever
   reports them per pack (platform-head: bytes are fine for a first pass). **The byte check catches only large
   mistakes** (architect): losing a few commits is well under 1 MiB, which is the very fault that started this,
   and a delta written whole because its base went can hide a small drop. What guards against small losses is
   the roots check (1), the week's keep (4) and the walk on githost's own history, not this.
4. **The week, by pack.** Whenever a guarded pack becomes garbage (rewritten, or merged by a repack) its row is
   dated a week ahead. A merge passes the guard on to its output (unreachable summed, duplicates 0, unscanned if
   any input was), so a pack judged only by today's code stays guarded however often it's merged.
5. **A removal** is reclaim's asked mark (`askReclaim`: a removal confirmed, a kept tip removed, an
   administrator's expiry). While it's set, no wait, no comparison, no keep, **for the whole repository**, not only
   the pack holding what's removed: a held removal would wait for a person, which a secret mustn't. When it's set, every kept pack's
   row goes back to its replacement time, so it's collected after the usual grace, and collect is armed now.
   Three tests, one per case.
6. **Putting back:** `POST /api/admin/repos/{r}/reclaim/guard {action: "put-back", pack}`. Only while the pack is
   kept and its week isn't out (a pack past it may be mid-deletion), never one replaced before a removal. It's
   listed again as it was (hidden if it was), marked so no clone is given it whole until a scan has looked, and
   **reclaim and collect stop in that repository** until `{action: "restart"}`. Repacks go on, since they drop
   nothing, and what they replace waits in garbage. **A removal someone asks for goes through even while
   stopped** (platform-head: a removal is usually a secret, and shouldn't wait on a pause someone may forget to
   lift); the stop holds again once it's settled, and put-back already refuses what was removed. I had first
   made it wait for the restart.
7. **Mixed versions are covered by tests, not by a walk** (platform-head, architect). `scripts/roots-mixed.ts`
   builds a second tree at 26fd7dd4ef (what's live) and runs that tree's own engine and Repo tests with this
   tree's cases added (`apps/engine/test/roots-mixed.ts`, `apps/repo/test/roots-mixed-repo.ts`). On the live
   engine, the job the roots log sent before this fix (`rootsKey` and `delta`) loses a commit pushed between the
   stored list and the job, which is the fault shown on today's code, and the job it sends now is refused (400).
   On this engine, the live Repo's own scan job walks the whole list, and the live Repo takes and swaps a report
   carrying `roots`. The engine cases also run on this engine in `engine-domain.test.ts`.

## Four branches from the old gateway (2026-12-18, judged by reading)

| Branch | Verdict | Why |
|---|---|---|
| proposal/plat-git/commit-cold | land | Main fills every pack for a cold commit page. Reviewed (review/engine.md), merges cleanly |
| proposal/plat-pack/tail-stream | land | Main caps a clone's tail at 8 MiB. Reviewed, merges cleanly. A tail that fails partway now cuts the clone short |
| proposal/plat-d1/crypto | redo on main | Conflicts, and githostd and workflow are on sha2 0.10 too. Keep its two tests |
| proposal/plat-push/prewarm | redo on main | Written for the old gateway. Main has POST /warm and no caller, though the changelog says discovery prewarms |

Order: 2b, commit-cold, tail-stream, prewarm, crypto, 2c.

Unchecked: none of them has been built against today's main, and "merges cleanly" is git's word, not the tests'. What
prewarming saves is only the time between a push's discovery and its POST; measure it before keeping it.

commit-cold, checked by reading: main's check on what a reader may see by id (readable.rs) came after the branch, and it runs
before by_range.rs picks an action, so a commit page read by range is refused the same way as a filled one.

commit-cold, walked (2026-12-18). Three faults the tests and the review had missed:
- **The walk itself was fooled.** The second version walked is answered from the first one's read cache (KV, in the served
  state), so it looked fast without its engine being asked. Give each side its own copy of the state, taken before any page
  is read, and fail the walk when the engine's log doesn't show the read.
- **Half-highlighted pages kept for a day.** The branch stops waiting for highlighting after a second, and the Repo DO keeps a
  code answer for a day. The engine now says `hlLate`, and the code cache doesn't keep that answer.
- **A 500 on the first read by id, on main too.** A pack's index fetched from R2 was handed out under its `.part` name, gone by
  then, so readable.rs couldn't open it. Reloading worked. Landed on main as 08dd767441. Walked with and without it, and
  used on githost.ai once live: 18 pages of five public repositories, signed out, after half an hour's quiet, all 200 the
  first time. Nobody signed in has tried it, and which engines had really slept can't be seen from outside.

commit-cold against main, an engine with nothing cached, on githost's own history (one GitHub machine, R2 on its own disk, so
the gain on Cloudflare is still to be seen):

| Commit | Main: first, second, third view | Branch |
|---|---|---|
| 22 files | 6.9, 0.4, 0.4 s | 2.3, 0.9, 0.4 s |
| 45 files | 4.9, 0.4, 0.4 s | 1.8, 1.4, 0.4 s |
| 1 file | 1.9, 0.2, 0.2 s | 0.3, 0.1, 0.2 s |

The text is the same, and every line main colors has the same colors on the branch. The branch colors more in the end: one
answer highlights at most 512 KB, main keeps that answer for a day, and the branch keeps only the one that finished. The price
is plain code on the first view, and a second view slower than main's.

Landed as 7e3cb6147b (2026-12-18, githost/githost#284). Not deployed yet, so the gain on githost.ai isn't measured. The
machine's tests ran before the last merge of main; main had changed none of its files but the changelog and one parity line.

**Landing on a main that moves every few minutes:** three pushes were refused before one landed. Fetch, merge, check the
overlap and push in one command. Run `node scripts/parity-repoint.ts` after every merge: a change to the engine moved a line
the parity record names, which no test of mine covers and main's gate would have failed on. And zsh doesn't split `$files`
into paths, so `git diff -- $files` shows no overlap whatever there is. Run such a check in bash or sh.

Agreed with lead, with two conditions. tail-stream: before it lands, cut a tail partway on a running githost, then clone
again and fsck (git doesn't retry a clone itself; the engine builds a new tail for each clone, so a second try should
work). prewarm: measure, and delete /warm if it doesn't help. The changelog is corrected on docs/push-cold-start: discovery
prewarmed up to v0.9.0, and stopped when apps/gateway went.

tail-stream, the walk's first run (2026-12-19): it failed on main's side, before the branch was reached. No clone was given a
cover and a tail, because main now streams a cold clone from up to 48 stored packs (MAX_CLONE_PACKS = MAX_CONCAT_GETS, since
"A cold clone streams up to one concat's gets of stored packs, not 8"). The walk's few pushes never needed a cover. A pack
holding an object an earlier one holds would decline the stream, but a small merge (SMALL_MERGE_BYTES) clears it within
seconds, so the walk would race it. The walk now makes its tail with a push the repository half refuses: a branch lands, and
deleting main (the default) is refused before the engine has the push. That pack is marked UNKNOWN_TIP (git-receive), and
plan.ts never hands a marked pack out whole until a rewrite. Unchecked until the rerun: that a cover is still built and
served beside a marked pack (the marked pack itself is in the tail). The run also had two command faults of mine, now
fixed: the engine's tests run under `node --test`, not vitest, and the type and lint check had linted the walk file itself.

### The roots log's GitHub runs, first round (2026-12-19)

- **A fault the mixed-version test found.** A job whose roots don't add up to the count sent was refused, as it should be,
  but its report said "EOF while parsing a list": the count check cuts the body short, and the engine, which takes a scan
  before it has read its whole body, then fails it when it's polled. The check's reason is now kept beside the job
  (`job-fault:<id>`) until the job ends, and a failed end reports it. A first fix that looked only at the start call's
  answer didn't work, because the start had already been answered 202.
- **Setup faults of mine, all fixed.** GitHub's shallow checkout can't fetch a commit by its short id, so the live commit
  is named in full. A CI checkout has main only as origin/main, so the walk fetches it into its copy. And main now takes at
  most 100 MB in one push, so the walk pushes githost's history up in steps of 100 first-parent commits, halving a step that
  is refused.
- **The gate's own check said nothing useful when it failed.** Three packages failed (api workerd in 6 s, engine, repo
  workerd), and the job log showed only their names: the gate keeps lines starting FAIL or `not ok`, and nothing else from
  the suites' logs reaches GitHub. Told gate-green. A rerun prints the error lines of the gate's own log.

tail-stream, the second and third runs: the half-refused push works, and main builds the 96 MiB clone in the engine while
the branch streams it as a tail. The cut didn't land in a tail, though: a clone served from a cover asks for the next one,
which took in the 96 MiB, so the clone cut "partway" was served from stored packs and simply succeeded. The walk now pushes
a fresh 96 MiB (in two pushes) before each cut and cuts 8 MiB past what the last whole clone carried.

prewarm's push-gap measurement hung for 54 minutes: it ran git with execFileSync while the proxy git pushed through lived in
the same process, so the first push could never be answered. git now runs asynchronously. Held back until the roots log is
done, to spare shared machines.

tail-stream, fourth run: the tail streams on the branch (a 100 MB tail built in about 160 ms, the 96 MiB clone whole and
fsck-clean), and main builds the same clone in the engine. The cut still can't be made from the client's side: the cut
landed 8 MiB into the tail, yet the clone finished whole. The engine had sent the whole tail to workerd before it was
killed or frozen, and workerd held it while the slow client read. To cut a tail partway, the link between workerd and the
engine has to be the slow one. serve-system.ts sets ENGINE_URL itself and takes no override, so the walk needs a small
change there (both checkouts) to put its own proxy in front of the engine. Parked until the roots log has landed.

## The wiki save's 409 in the rows round, and packs/commits' rows (2026-12-19)

**The 409 was a merge, not the wiki.** row-meter's rows round failed at the second wiki save with
"base: not a blob of this wiki's pages": merge3 read the base blob B by id, and the engine's
readable check said 404. A read by id is given the last scan's reachable set plus the packs listed
since (selectReadable: `judged = 0 AND seq > reach.seq`). swapRepack marked a merge's output
`judged` when any input was judged (held what the scan found unreachable, or was never scanned).
That is right for what the set covers, but when the same merge also took a pack listed since the
set, that pack's objects were in neither the set nor the fresh list. So they were refused until the
next scan ended. The swap marked that scan due now, but the scan takes a while, and B fell in the
gap. Two passes on the same commit (wiki-platform's runs) just mean the race didn't happen there.
Ruled out: #442's index step and push-scan's receive change, neither of which was in the failing
commit.

Fix (landed a1f90d7f53): a plan holding both sides merges one of them, the newer
when it's as many packs, and packs on neither side go with either. A side of one pack that
overlaps nothing isn't worth a merge (repackPlan's rule). With neither side worth one, nothing
merges until the next scan, marked due now; after that scan the newer packs are on the older side,
so this can't loop. Only a scan's swap moves the set, and one job runs at a time, so the sides at
plan time are the sides at the swap. A mix that reaches a swap anyway is refused.
reclaim.test.ts forces the merge between the save and the read, and checks readableFor(B).

**packs/commits' rows, measured.** At the worst case (a whole page of 500 messages, each 16 KiB of
distinct words, into an index already a page deep), one step read 2,011 rows and wrote 2,503:
about 4 and 5 a commit, with FTS5's pending terms flushed inside insertCommits' statements so the
meter sees them. That replaces the old fixed 32 (later 40), which was read off one run and broke whenever a slower
machine batched one more push into a step.

The cursors don't see FTS5's writes. In the same step commits_fts_data grew 2,108 rows, and an
'optimize' reported 1 row written. Growth undercounts too: row-meter's probe found total_changes()
moving about 7.6 rows per insert into a full-text table while its data table grew much less. The
step took 558 ms at 500. Per architect (MECHANISMS.md §5): PAGE 250, priced at 5 R / 10 W per commit
plus 60 / 40, and the test holds cursor W plus total_changes()' movement to the ceiling. If that
figure is over 10 a commit, the price moves before landing.

**It was over, and the page size fixed most of it.** total_changes() on the real table, for a
page of 250 commits with 16 KiB messages of distinct words: 15,887 rows changed at FTS5's default
pages (about 64 a commit, 369 ms). With `pgsz` 64000 it was 3,927: 1,253 that the cursors count, the
commit row and commit_index's three indexes, and 2,674 beneath them. That's about 15.7 a commit, in
286–329 ms. Typical messages cost about 9 a commit either way. A probe without the base table's
indexes read 11.6, which is why the real table is what's measured. architect priced it at 17 and
kept both date indexes and the 16 KiB cap. Set pgsz with a literal: a bound JS number arrives as REAL,
and FTS5 refuses it with a bare SQLITE_ERROR.

## The roots log's walk on githost's history, and what it taught about the guard (2026-12-19)

The walk (a throwaway script on branch walk/roots-log, run on GitHub) pushes githost's main along
its first parents (about 3,300 commits) in steps under the 100 MB push limit. It adds branches at
every 20th commit, tags at every 200th, and 120 pull request branches with commits of their own,
then closes half of them and deletes their branches. It deletes and force-pushes some branches and
scans on the live code. Then the roots log's code starts on the same data. Rounds so far:
- **No garbage.** githost's own history leaves 32 bytes unreachable (every deleted branch was a
  commit on main, and pull request heads are kept), so nothing was replaced and the guard was never
  asked. The walk now pushes 16 branches of random text (about 96 MB packed) and deletes them.
- **Expired through the admin route, the guard stepped aside, by design.** An administrator's kept
  tip expiry is a person asking for a removal (askReclaim), and the update's guard holds nothing
  then (guardSwap and guardWait return early on RECLAIM_ASKED). Four rewrites swapped at once with
  no first replacement recorded. That's right for a person's ask, but it doesn't test the guard. The
  walk now ages the kept tips past their restore window in the stopped server's database, so the
  expiry runs on its own schedule, as it would for anyone.
- The walk dropped the server's stdout, where `packs:` lines go (console.info). It reads both
  streams now, and prints the last 80 `packs:` lines on failure.
- **Aged in the database, the guard held all four for a person: a gap in it, now fixed.** The four
  packs were what main's rewrites had split off hidden for the expired branches' kept tips, and
  main stopped before scanning them, so the guard read "never scanned" and allowed 1 MiB of each
  pack's 25 MB. It held them and recorded no first replacement. The gap is wider than unscanned
  packs: a scan counts what kept tips, drafts, open decisions and the merge queue reach as
  reachable. So whenever one of those went in the ordinary way after the update, its content's drop
  looked unexplained and would wait for a person, in every repository with kept tips at the
  update. Fix, on proposal/pack-upkeep/2: pack_guard keeps `only_hidden`, the bytes the last scan
  before the update found only hidden roots reach (all of a pack listed hidden). The guard allows
  them as it does unreachable ones, and a merge passes them on. **What that gives up:** a roots log
  fault that dropped a kept tip's commits isn't held by the bytes check any more. The week's keep
  and putting back still cover it, and live branches stay fully guarded. reclaim.test.ts has a test
  for each part (52 of 52 pass on GitHub).
- **With the guard fixed, the walk ran through, and showed put-back broken.** The guard recorded
  the first replacement (25,418,357 bytes, judged 25,418,325 reached only by hidden roots), and
  refused it until its day was out. The day was skipped in the database, and the four rewrites
  swapped, their packs kept. The mirror clone was clean. Then putting a kept pack back listed it,
  but every scan and repack after it failed in the engine with "No such file or directory". Covers
  were rebuilt every few seconds while it stayed marked: 42 in the minute after a clone, against 1
  before. Cause: a rewrite's forget leaves a tombstone for the key it replaced, and the engine never
  fetches a tombstoned pack, because keys are never reused. Put-back reuses one. **Fix:** putBack
  names the key in the forget list again, and grants carry the whole list (they had filtered the
  live keys out). The engine's forget lifts the tombstone of a key that the live list holds. A
  rewrite's forget never names a live key, so only a put-back does. That keeps the grant's shape
  and digest. An engine from before it keeps the tombstone, so put back only once its image is
  out. (Replaced by an explicit two-step put-back; see the next section.)
- **On main merged in (packs migrations renumbered to 21 and 22 after receive-staged took 20),
  the walk passed whole:** the first replacement waited its day, four rewrites swapped and were
  kept, and the mirror clone was clean (0 of 522 kept refs and pull heads missing). The pack put
  back was scanned and rewritten again with no error, and there was 1 cover in the minute after a
  clone.

## architect's two changes before selfhost-lead reads it (2026-12-19)

- **The guard's allowance for what only hidden roots reach is narrower.** It now applies only to a
  pack listed hidden at the update: pack_guard's `only_hidden` is that pack's bytes, and null for
  any other pack. A visible pack whose rewrite drops what only kept tips, drafts, decisions or the
  merge queue reached keeps the ordinary comparison (unreachable at the last scan, plus max(1 MiB,
  a tenth)), so it's held for a person. That loses nothing the walk needed: the four packs it held
  were all listed hidden. reclaim.test.ts has a test for each side.
- **Put-back no longer depends on deploy order.** The first fix (the forget list lifting the
  tombstone of a live key) quietly did nothing under an older engine, and the pack would be listed
  while the engine refused it. Now putting back has two steps. The Repo records the key as being put
  back (pack_work 'reviving') and stops clean-up with that reason, and a must-not-be-lost
  packs/revive message calls the engine's new /revive route (job grant, keys only under the
  repository, one Container call to its /forget with a `revive` list). The engine answers which
  tombstones it lifted, and lists the key again if it was asked again after a lost answer. The
  pack is listed only when its key is in that answer. Otherwise it waits, and the message is tried
  again after 1, 2, 4… minutes, up to an hour. Restart is refused while anything is being put back.
  An engine from before /revive answers 404, and nothing is listed.
- **Covers stop asking again on every clone.** A serving rest's clones asked for the next one
  whenever the last was older than its due time, including while that one was running, and with a
  pack that failed every job it was asked for on each clone. renewDue now asks at most once in five
  minutes after the last rest started, and never after a failed one until a job succeeds. Before the
  put-back fix, that was 42 covers in the minute after a clone.

Assumption I haven't checked: no repository on githost.ai has anything to put back. The first
replacement waits a day after the update, so there's nothing for a week's keep to hold yet.
