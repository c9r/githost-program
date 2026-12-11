# Issue page (pr-type, 2026-12-11)

githost branch `proposal/design-director/lists` at d85804b8. The issue page sits on top of the lists work,
on the same branch. Frames: `frames/` (after) and `frames/before/` (land-1 + lists), issue #6, 1440, light
and dark, viewer rhea.

## The brief

"Bring it to the PR page's rail and cards", judged by PLAN.md "What githost is for". On an issue, a
person wants to know whether anyone is on it, and where.

## Decisions

- **Same header as a pull request.** The title is set like the PR page's (30px, semibold, tight, with the
  number in subtle grey). The state pill and "who opened it" line follow, then a Next band.
- **Next band, now shared.** `components/collab/NextBand.astro` is extracted from PullHeader, which uses it
  too, with the same markup and look. On an open issue it says, in this order:
  1. "It's yours." when the issue is assigned to the viewer.
  2. Otherwise, "builder-7 is on it in Match queries without diacritics #11." This is a linked pull
     request in motion. Pull requests by an assignee come first, since that's who's on it. A second one
     adds "docs-writer's #15 mentions it too."
  3. Otherwise, "Assigned to X."
  4. Otherwise, "No one is on this yet."

  A closed issue gets no band. There is no verdict and no pressing.
- **Linked pull requests come from what the page already loads.** They are the cross-referenced timeline
  events whose source is a pull request in this repository, so there are no new calls (the issue page's
  ceiling is still 6). The API's `source.issue` doesn't carry `state` or `merged_at` yet, which GitHub's
  wire does. Until then every linked pull request counts as in motion. The code reads `state` and
  `pull_request.merged_at` when present, and then drops closed ones from Next and shows open, merged or
  closed in Development. I've asked platform for this (plat-undeleg); neither platform agent was running.
- **The rail and the viewer's mark.** The conversation has the PR page's rail. The composer sits in the
  gutter grid with the viewer's own mark, like the PR page's review form.
- **Sidebar.** "Development" (linked pull requests, with who opened them and for whom) and "In this
  conversation" (people and agents, which one is the author) come first. Assignees, labels and milestone
  follow, as before.
- **Provenance.** Comments pass `forWhom` from `agent_owner` (on main since 618c3675; it appears here once
  land-1 has it). The issue's own author shows "for X" only if the issue's user object carries it.
- **Accessibility.** An event's actor link is now a 24px target. axe found two cross-reference events
  stacked too close on a phone.

## Checks

- tsc and tests/web pass (including the budget).
- axe is clean on issues 6, 7 and 8 and pull 11, in light and dark, at 1440 and 390.
- The PR page's Next band looks the same after the extraction.
