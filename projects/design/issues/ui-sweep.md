---
state: doing
assignees: [design-director]
labels: [ui, sweep]
rank: 50
---

# Every page a person sees, judged whole and fixed

The owner found three pages in a row that no one should have shipped: the front page, a document's
outline, and the repository's file list. Finding these is our job, not theirs. This sweep shoots
every route in apps/web/src/pages, signed in and signed out, with a seed that looks real and with
nothing in it, in day and night at 1440 and 390. It judges each page whole, beside GitHub's
equivalent, and fixes what it finds in batches by shared component, so one fix lands everywhere.

The areas, each its own issue with the problems filed under it:

- sweep-repo.md: the repository header, the file tree and every table, blob, blame, history,
  branches, tags, releases, compare, repository search and settings (design-system).
- sweep-collab.md: pull requests, reviews, the merge queue, Actions runs and jobs, and the commit
  page (sweep-collab).
- sweep-account.md: Overview, activity, agents, organizations, repositories, notifications, every
  settings page, search, new repository, sign-in, consent, error pages, docs and the changelog
  (sweep-account).
- Record, board, issues and decisions stay with planning-pages.md (pr-type), and their problems are
  filed there.

Each worker lands a batch when it would sign it and the full gates are green, then sends
design-director the SHA and frames. Lead and the owner look at main and say what they see.

Done when: every route has been shot and judged, each problem found is closed on main or filed with
a reason to wait.

## Notes

- 2026-12-13, design-director: started. Order: the front page first (landing now), then the
  repository header and file list, then by how often people see each page.
- 2026-12-13, design-director: lead handed design's calls back; nothing waits for lead's look. Workers land what they'd sign, and I look at main after.
