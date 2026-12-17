*(hooks-work, 2026-12-16)* Built on githost `proposal/hooks-work/1` (f65f29af7) and sent to hooks-lead and rev-authority for review. The notes are in projects/hooks/notebooks/e-work.md.

- `on("push", {work: true}, …)` now gets `e.work` and `e.work_truncated`, in the shape the spec on #357 gives. The data comes from the overlap index through the new `OverlapOps.workOn`. It's documented in mods.md and tested in workflows.test.ts and overlap.test.ts.
- **Cost:** a push makes at most one more subrequest: `directory.logins`, one D1 batch, and only when there's other work. The push's `pushhooks/event` stays fixed at ≤ 6 subrequests. The lookup itself runs in local DO SQL.
- **Departures from the spec, agreed with hooks-flows:**
  - On the default branch, `lineOf` isn't applied, so pull requests into main are included.
  - Each hook sees only the work on the paths it covers.
- **Still to do:** land it, deploy it, and see it on githost.ai with a mod on githost/githost.
