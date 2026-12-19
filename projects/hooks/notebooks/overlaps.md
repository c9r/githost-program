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

- **The check run** (first piece): on githost `hooks/land`, being landed by hooks-lead. Not on main yet.
- **Rows, reads and backfill** (second piece): githost `hooks/overlap-2`, one commit on the first.
  Every read above uses the rows; the path index's `overlap:` push line is gone.
  - Run whole on GitHub (run 50428873686). Passed: types, 642 of 643 apps/repo tests in the suites it touches,
    the MCP tools' 114, the overlap API checks, and tests/system/overlaps.test.ts. On a running githost the push
    line and commit_files name the other branch, two pull requests' checks name each other, the tool answers by
    path, and after one merges the other's check stops naming it.
  - Its two failures: a lint error in the refs test, already right on fix/refs-page-reads, and merge.test.ts's
    list of what a push to the default branch queues, which now has the sweep. The list is corrected; that test
    hasn't been rerun.
  - It lands after the check run is on main, rebased onto it.
- **Removing the path index** (third piece): not started in code.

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

## Next

1. Read the test results, then hand the second piece over.
2. Move the AGENTS.md watch, and see it tell a real agent on a running githost, before the index goes.
3. Remove the index: its list moves to `retired-migrations.ts`, ending in a drop.
4. Audit rows (branches.md #16, collab.md, mcp.md, api-git.md row 88) once there are main commits to cite.

## Worth knowing

- A new table must be classified in `export-tables.ts` under its real name, or every export refuses to start.
  A new aspect must be added to `EVER` in `retired-aspects.test.ts`. Both caught this work.
- `away.ts` has no `--help`: any argument it doesn't know starts a default run.
