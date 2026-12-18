# Overlaps, rebuilt (MECHANISMS.md §5, rebuild step 9)

*(hooks-overlap, 2026-12-17)*

## What overlaps are for, and who'd miss each read

Agents and people landing work need to know, right when it matters, that another open branch
changes the same files. Three reads of the same per-branch rows:

- **Ask by path or ref** (MCP `overlaps` tool, REST `GET /overlaps`, and e.work for a mod's push
  hook with `work: true`): an agent asks before it starts work, which is when a collision costs
  least. Neither the push line nor the check answers then (agent-programs). Mods use e.work.
- **The push line:** a push answers on its `remote:` lines (and `commit_files` in its result),
  "also changing these files: <branch> (<PR>)". That reaches an agent mid-work, before any PR.
- **The check run `overlaps`** on a pull request: when it opens, its head moves, or it's about to
  merge. That's where people and reviewers see it.

Each read is one page of open branches' rows: ≤100 R, 0 W (§5's table). Going: the old per-path
index (a row per path per push) and overlap notifications. Nobody reads those notifications; the
three reads above answer at the moments that matter.

## Where it stands

- githost `hooks/overlap-1` (fd0a6d8f05): a new aspect `apps/repo/src/overlaps/`, beside the old
  `overlap/` index, whose rows it will replace. Table `overlap_branches`: one row per open branch
  (`refs/heads/<b>`, or `refs/pull/<n>/head` for a head that isn't a branch here), paths against its
  base, capped at 500 ("wide" past that), and the open PR with that head.
  - merge/compute writes a PR's row from the mergeability call's `paths` (merge-base(base tip,
    head)..head, +0 subrequests), only when it changed, then writes the check at the head.
  - The check reads a page of ≤100 rows (0 W except the check itself) and pages past that through
    `overlaps/check`. A check whose list changed re-checks the PRs that joined or left it, so the
    first of two PRs hears of the second without a push.
  - A merge deletes the row; a close without merging keeps the branch's row as open work.
  - 7 tests pass over real DO SQL (apps/repo/test/overlaps.test.ts). Lint and types are clean.
- The check is by githost[bot] (id -2, a built-in bot like github-actions[bot]'s -1), so only
  githost can update it. It's neutral either way and the title names the overlaps (hooks-lead: a red
  dot for a busy file would teach everyone to read red as noise). So requiring `overlaps` through
  protection can't block anything: a neutral check passes.

## Next

1. Land the check (step 1), then use it on a running githost: two PRs on one file name each other;
   after one merges, the other's says nothing overlaps.
2. Push rows and the push line: a push rewrites its branch's row against its merge base with the
   default branch. The engine's receive `changed` for a branch *update* is "differs from the old
   tip and the default tip", which isn't the whole set. The prior team's `held`
   (proposal/hooks-overlap/1, crates/engine/src/overlap.rs) is the whole-set function to reuse. A
   branch landed into main without a PR needs its row removed; the plan is for a push to the default
   branch to ask the engine which open branches' tips it now contains, one page at a time.
3. Point the tool, the route and e.work at the new rows (same inputs; agree the e.work seam with
   hooks-rules, who keeps `work: true`). Then remove the old index and overlap notifications.
   Update the audit rows (branches.md #16, collab.md, mcp.md, api-git.md row 88).

## Decisions

- **merge/compute writes a PR's row, not a separate engine call:** it already diffs against the
  pull's base, so the row costs no subrequest.
- **The old prune (proposal/hooks-overlap/1) doesn't land.** Measuring against the merge base drops
  what the base took in by merge. Branches landed without a PR are step 2's question.
