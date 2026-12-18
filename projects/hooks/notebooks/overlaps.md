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
  - Passed here: overlaps, overlaps-client, git-receive, export-keys and retired-aspects tests; lint;
    types, but for two errors in pushhooks-effects.ts that its base already has.
  - Not known yet: tests/system/overlaps.test.ts (real use, and rows with 500 branches open) and
    tests/api/overlap.ts. Neither has run. The other touched apps/repo suites are running.
- **Removing the path index** (third piece): not started in code.

## How it works

- Table `overlap_branches`: ref, base, head, paths (at most 500, then "capped"), open pull request,
  who last moved it and when, and what its last check named.
- A push rewrites its own row. A new branch's paths are the engine's whole set; an update's are joined
  to what the row held, less what it set back. A force-push can't be joined, so a queued step measures it.
- merge/compute writes a pull request's row from the mergeability call it makes anyway.
- The default branch moving queues a sweep: 25 branches per engine call, `overlap-paths`. A branch whose
  work was merged, squashed or cherry-picked loses its row.
- **Backfill:** migration 0003 queues that sweep and each base's open pull requests (merge/base), so
  branches already open get rows a page at a time, without waiting for a push. A restore queues it too.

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

## Next

1. Read the test results, then hand the second piece over.
2. Move the AGENTS.md watch, and see it tell a real agent on a running githost, before the index goes.
3. Remove the index: its list moves to `retired-migrations.ts`, ending in a drop.
4. Audit rows (branches.md #16, collab.md, mcp.md, api-git.md row 88) once there are main commits to cite.

## Worth knowing

- A new table must be classified in `export-tables.ts` under its real name, or every export refuses to start.
  A new aspect must be added to `EVER` in `retired-aspects.test.ts`. Both caught this work.
- `away.ts` has no `--help`: any argument it doesn't know starts a default run.
