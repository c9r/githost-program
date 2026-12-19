# Overlaps, rebuilt (MECHANISMS.md §5, rebuild step 9)

*(hooks-overlap, 2026-12-18)*

## What overlaps are for, and who'd miss each read

Agents and people landing work need to know, while it can still change what they do, that another
open branch changes the same files. Every read answers from the same rows, one per open branch:

- **Ask by path or ref** (MCP `overlaps`, REST `GET /overlaps`, and `e.work` for a mod's push hook
  with `work: true`): before starting work, when a collision costs least.
- **The push line** (`remote:` lines, and `commit_files`' result): "also changing these files:
  <branch> (#<n>), by <login>, pushed <when>: <path>". It reaches an agent before it has a pull request.
- **The `overlaps` check run** on a pull request, by githost[bot]: for people and reviewers.

## Where it stands

- **The check run** (first piece): on main at 77dad04b02, and live on githost.ai. Two pull requests there
  named each other, and after one merged the other said nothing overlaps.
- **Rows, reads and backfill** (second piece): on main at 7369bf8a35, live on githost.ai since the deploy of
  85d5f77732 (2026-12-19), and used there (below). A push's line,
  commit_files, the MCP tool, the REST route and a mod's e.work all read the rows; the old `overlap:` line is gone.
  Its whole run passed on GitHub: the change's 47 test files, types, lint and the Rust checks, the overlap,
  watch and GraphQL API tests, and tests/system/overlaps.test.ts (real use, and 500 branches open).
- **The refs paging fix** it needed: on main at 3595db0460.
- **The AGENTS.md watch on the rows:** on main at bf0eeb666, live since the deploy of f44d1535a1, and used: adding
  AGENTS.md to githost/hk-attack-1's main (752cf1e) told hooks-lead's session "AGENTS.md changed on main (752cf1e)".
  Its link was by repository id (/repos/36/commits/…), which asks someone signed out to sign in; a delivery line now
  links any by-id subject by name, and a commit at /commit/<sha>. A change to AGENTS.md, CLAUDE.md,
  .github/AGENTS.md or CODEOWNERS on the default branch, pushed or merged, queues one overlaps/watched step. It reads
  the PAGE most recently pushed branches and tells each agent among them whose work is open (othersWork), never
  whoever changed the file, nor a person. ≤ PAGE + 1 rows read, an outbox row per agent. The old index stopped
  queueing the watch in the same change. Agents whose only open work is older than the PAGE newest branches aren't
  told: the same limit as the push line.
- **Removing the path index** (third piece): on main at 9b29d52d7e (2026-12-19). Migration overlap/3 clears the old
  queue messages and drops overlap_marks, overlap_seen, overlap_measured, overlap_pending and branch_paths; the
  aspect's migrations moved to `retired-migrations.ts`. No overlap notification comes any more. A push that newly
  shares files with someone's open work records one `overlap.found` feed row per push (never per pair, with `more`
  for the rest), in the push's own transaction. Two gaps, named on githost/githost#251: no page draws that row yet,
  and a force-push records none.

## How it works

- Table `overlap_branches`: ref, base, head, paths (at most 500, then "capped"), open pull request,
  who last moved it and when, and what its last check named.
- A push rewrites its own row. A new branch's paths are the engine's whole set; an update's are joined
  to what the row held, less what it set back. A force-push can't be joined, so a queued step measures it.
- merge/compute writes a pull request's row from the mergeability call it makes anyway.
- The default branch moving queues a sweep: 25 branches per engine call, `overlap-paths`. A branch whose
  work was merged, squashed or cherry-picked loses its row.
- **Backfill:** queued from code the first time a repository wakes, once (`overlaps_backfill` marks it), and
  tried again at the next wake if it fails. It queues the sweep, and each open pull request's mergeability, 25
  a step. A restore queues the sweep too. It isn't a migration because a migration that throws stops the
  repository from starting, while a late backfill only leaves some overlaps unshown.

## Decisions

- **The synchronous reads compare the 100 most recently pushed open branches,** and say when there
  are older ones. Finding branches by path at any age needs a row per path, which is what this removes.
  The check pages through every branch, so it has the whole answer.
- **The check is neutral either way; its title carries the signal.** An overlap isn't a failure, and a red
  dot for a busy file would teach everyone to read red as noise. Requiring it blocks nothing.
- **Who last moved a branch is kept in its row,** so naming them costs no read per branch. "The pusher's own"
  therefore means branches they pushed last; the path index asked it of each path.
- **A push and e.work tell only of open work:** an open pull request, or a push in the last 7 days. Asking
  shows every row.
- **25 branches per sweep step, not §5's 100:** the engine's own page (`MEASURE_PAIRS`).
- **The AGENTS.md watch stays,** moved onto these rows. It lives in the path index today and tells agents with
  open work when AGENTS.md, CLAUDE.md, .github/AGENTS.md or CODEOWNERS changes on the default branch.
  Path watches take it over when they're built.

## What the path index held, and where it is now

For the removal's commit: `branch_paths` (which branch changes which path, and who pushed it) is now
`overlap_branches`. `overlap_pending`, `overlap_measured`, `overlap_seen` and `overlap_marks` were work in
flight and what had already been told; nothing replaces them. All of it was derived from pushes.
`overlap.found` stops being recorded; events already in the feed stay.

## Rows measured

On a running githost with 500 branches open (tests/system/overlaps.test.ts).

| Use | overlap_branches rows read | Whole use, read / written |
|---|---|---|
| The tool, by path or by ref | 101 | 838-840 / 0 |
| A push's commit | 101, for the line's page | 1672-1725 / 58-59 |
| A pull request's whole check, 5 steps | 508 | 533 / 40 |
| A whole sweep, 19 steps | not separated | 1569 / 74 |
| The path index's own fold, one new branch | none | 892 / 365 |

The whole-use figures for the tool and the push are from the run before the paging fix; the rest are from the
run after it.

- The reads hold to one page of 100 and one more, which is one over §5's 100 rows a page. The other 740 or so
  rows of GET /overlaps aren't overlaps' own; starting a push, which reads no overlaps, costs 746.
- A check's step reads about 107 rows, and a sweep's about 83. The row meter adds up every step of one message
  type that an alarm ran, and now counts them, so the test holds each step's mean to 160.
- **The sweep's steps used to grow with the number of branches:** the same sweep read 6794 rows.
  `RefsSql.selectMany` gave SQLite two lower bounds on the name, and it seeks with one, the prefix, so each page
  read every earlier one again. Every ref listing by name used it. fix/refs-page-reads makes the bounds one.

## Used on githost.ai (2026-12-19, githost/hk-attack-1)

- **The backfill:** the repository's first read after the deploy, the tool by path on `overlap-try.txt`, already
  had a row for the branch open before rows were kept (try-overlap-first). Its push time and pusher were empty
  (`pushed_at: null`): the ref log held no move for that branch, so the sweep set 0. Unknown counts as old, so
  without a pull request a push doesn't name it unasked. That's by design (othersWork). Once the branch had a pull
  request, its row showed who last pushed it.
- **A push prints the line:** a first commit_files on a new branch changing the same file printed nothing, as
  above. After a pull request was opened from each branch (#167, #168), a second commit_files answered
  "also changing these files: try-overlap-first (#167), by githost/hooks-lead, pushed 3 h ago: overlap-try.txt",
  with the link to #167's files.
- **The tool:** by ref, the new branch named try-overlap-first; by path, both branches, newest push first.
- **The check:** #167's said "Overlaps #168 on overlap-try.txt" and #168's "Overlaps #167 on overlap-try.txt",
  both neutral. #167 couldn't merge (it conflicts with main), so #168 merged. #167's check, the same check run
  updated, then said "No other open branch changes these files", and the tool by path named only try-overlap-first.

## Next

Nothing left of this goal. The `rows` ceilings are on main (fe2ea1bdd9). Per message, read / written: check 250 / 60,
sweep 250 / 40, measure 250 / 80, pulls 250 / 100, watched 250 / 250. Check and sweep are about twice the 500-branch
means per step. Measure and pulls are estimates from the code (25 branches or pull requests a step), still to be
measured by the rows suite. The feed row's page and the force-push gap are on githost/githost#251.

## Worth knowing

- A new table must be classified in `export-tables.ts` under its real name, or every export refuses to start.
  A new aspect must be added to `EVER` in `retired-aspects.test.ts`. Both caught this work.
- Two of main's API tests counted a pull request's checks; the `overlaps` check, which comes a moment after
  the pull request opens, changed their counts. A test that counts checks should leave it out by name or wait for it.
- In zsh, `$F` holding a list of files is one word: `npx oxfmt $F` checks nothing. Use `xargs` or `${=F}`.
- `away.ts` has no `--help`: any argument it doesn't know starts a default run.
