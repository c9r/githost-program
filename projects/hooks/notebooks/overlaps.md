# Overlaps, rebuilt (MECHANISMS.md §5, rebuild step 9)

*(hooks-overlap, 2026-12-17)*

## Where it stands

- githost branch `hooks/overlap-1` (666e760cce, WIP: not yet typechecked or tested): a new aspect
  `apps/repo/src/overlaps/` beside the old `overlap/` index. merge/compute writes a row from the
  mergeability call's `paths` (merge-base(base tip, head)..head, +0 subrequests), only when it
  changed, then writes the `overlaps` check run at the head. The check reads a page of ≤100 rows
  (0 W except the check itself), pages past that through `overlaps/check`, and re-checks the PRs
  that joined or left its list. A pull closing deletes its row and re-checks the PRs it named.
- The check is by githost[bot] (id -2, a built-in bot like github-actions[bot]'s -1), so only
  githost can update it. It's neutral either way, and the title names the overlaps (hooks-lead's call:
  a red dot for a busy file would teach everyone to read red as noise). So requiring `overlaps`
  through protection can't block anything: a neutral check passes.

## Decided since (product-head, architect §5 at 8d34a3a3a)

Pre-PR overlaps stay: one row per **open branch**, a push rewrites only its own row, and the push's
`remote:` lines (and `commit_files`' result) say "also changing these files: <branch> (<PR>)" from
one page read (≤100 R, 0 W). The check carries overlaps once a PR exists. Going: the MCP `overlaps`
tool, overlap notifications, e.work. The REST route goes once the push line and the check are both on main.

## Next

1. Key the table by branch ref, not by pull number (a PR row = its head branch's row, `pull` set), so
   push-written rows join it. Typecheck, test, land the check (step 1).
2. Push rows and the push line: a push measures its branch against its merge base with the default
   branch. Today the engine's receive `changed` for a branch *update* is "differs from the old tip
   and the default tip", which isn't the whole set. The prior team's `held` (proposal/hooks-overlap/1,
   crates/engine/src/overlap.rs) is the whole-set function to reuse. A branch landed into main
   without a PR keeps its row until something removes it; the plan is for a push to the default
   branch to ask the engine which open branches' tips it now contains (one page).
3. Remove: the old index, MCP tool, notifications, e.work (pushhooks: tell hooks-rules), then the REST
   route. Update audit rows (branches.md #16, collab.md, mcp.md, api-git.md row 88).

## Decisions

- **Rows written by merge/compute, not by a separate engine call:** it already diffs against the
  pull's base, so the PR's row costs no subrequest.
- **The old prune (proposal/hooks-overlap/1) isn't landed.** Measuring against the merge base drops
  whatever the base took in by merge. Landed-without-PR branches are step 2's question.
