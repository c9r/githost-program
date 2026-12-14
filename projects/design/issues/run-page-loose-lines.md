---
state: done
assignees: [sweep-collab]
labels: [ui, sweep]
parent: projects/design/issues/sweep-collab.md
---

# A run's page leaves loose lines and stale state

"This run is in progress. Reload to update." floats as a 12px line between the run card and Jobs; after asking for a re-run, the banner says it's re-running but the page still shows the old failure and both Re-run buttons; the "Run ID and API" panel holds a 50px field with one digit.

Done when: the run page's notes sit inside the card they're about, and a re-run request shows the run as queued.

## Notes

- 2026-12-13, sweep-collab: found in the sweep's first shots (pull request, compare, queue, Actions and commit pages; day and night at 1440, 390 and 2000).
- 2026-12-13, sweep-collab: the "re-run asked for, nothing changes" frame was ui-shots' run-done, a ?done= over the old run, not a real re-run (a real one starts a new attempt, queued). Not a bug. Reload and the API panel are on proposal/sweep-collab/2.
- 2026-12-13, sweep-collab: done on githost main (823e7d87): Reload beside the running time, the API panel without a one-digit field, steps with a chevron, log lines off the sheet's edge.
