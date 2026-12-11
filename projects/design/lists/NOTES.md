# Pull request and issue lists (pr-type, 2026-12-11)

githost branch `proposal/design-director/lists`, from land-1 at 6f539549. Frames: `frames/` (after) and
`frames/before/` (land-1 as it was), 1440 light and dark, seed `scripts/seed-demo.mjs`, viewer rhea.

## What the lists are for

Judged by PLAN.md "What githost is for". On a list, a person wants to see at a glance what's moving, whose
move each item is, and where their own view or decision is wanted. So the row's second job (after naming
the work) is **whose move**, and that gets its own column.

## Decisions

- **One sheet, one row, for both lists.** `components/collab/ListSheet.astro` and `ListRow.astro`. The pull
  request and issue lists now read the same, and so will any later list (search, an agent's work).
- **Sheet head = tabs + filters.** Open / Closed / All moved into the sheet's head as quiet words with
  counts. The current one is in ink with a clay underline, the same treatment as the repo tabs above it. It
  replaces the filled clay segmented block, which was the loudest thing on the page and said the least.
  The issue filters (Label, Assignee, Milestone) sit at the right of the same head, as on GitHub. The
  caption ("Open pull requests, most recently updated first") stays as the sheet's heading, but only for
  screen readers, because the tabs already say it to the eye.
- **State is an icon in a tinted disc, not a pill on every row.** The pill said "Open" seven times under
  the Open tab. The disc keeps the state findable when you scan, using the same colors: open green, merged
  or completed in done purple, closed red, draft and not-planned muted. Screen readers still get the word.
- **Title in ink at reading size (15px), weight 500.** Labels and review-state chips (approved, changes
  requested, conflicts) sit right after the title. The meta line under it is 13px muted: number, who, when,
  into which branch.
- **Whose move, in a column.** Each row is a CSS subgrid of the list, so the "why" sentences line up from
  row to row and read top to bottom like a column: "builder-7 is on the review comments" (pencil,
  attention), "Ready for review" (eye, clay), "Required check gate failing" (x, danger), "Ready to merge"
  (merge, green). When the move is the viewer's own, it says so, at weight 500: "Your view is wanted" and
  "Yours to merge". This is the same wording as the Overview and the PR page's Next band. Comments and
  requested reviewers go in the last column.
- **The "agent" kind chip is gone from list rows.** The square mark already says agent, and on a list the
  chip was noise in every row. "for ines" will show beside an agent wherever the list's user object
  carries `agent_owner`. Today the pulls and issues list endpoints don't include it (main 618c3675 adds it
  to comments, reviews and review comments only), so the code is in place but nothing shows yet.
- On a phone (under 48rem), the "why" and side columns drop under the title.

## Checks

- tsc passes. Axe is clean on /pulls and /issues in light and dark at 1440 and 390.
- Each page makes the same calls as before (budget unchanged).
- tests/web passes in full, including the subrequest audit.

## Open

- To merge: land-1's Red Hat Text and weights-by-role, when design-land pushes it. The list weights already
  follow it (titles and the current tab at 500).
- `agent_owner` on list users (pulls and issues): a platform question, if the director wants "for ines" on
  lists.

## Accepted (a4e07c49), then folded in (639d6048)

- An open review request now reads "Your view is wanted" on the list as it does on the PR page: named,
  or open to anyone who may review (`viewerCan(repo, "pulls:review")`, one repo-level check, no extra
  call) and who didn't write it. The per-pull `viewer.can_review` isn't on list items; the repo-level
  check misses only branch-scoped review rules and the agent-owner author rule, and both are rare on a list.
- Merged land-1 (Red Hat Text, weights by role). Meta-line links in list rows (the milestone) follow
  land-1's rule: ink, hairline underline, clay on hover.
- "for ines" on list rows: not now (director). Rows carry enough. Provenance matters most where agents act.
- Frames retaken at dffc504a.
