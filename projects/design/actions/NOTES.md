# Actions: runs list, run, job log (pr-type, 2026-12-11)

githost branch `proposal/design-director/repo` (Actions from c6c5486a). The frames are in
`frames/before/` (main's) and `frames/after/`, light and dark at 1440. axe is clean at 1440 and 390
in both themes, and tests/web passes.

## Decisions

- **The runs list reads like the pull request and issue lists** (ListSheet and ListRow). Someone
  who learned one list knows this one.
  - Status tabs sit in the sheet's head. Branch and actor filters are compact fields on the right.
  - Each run is one row:
    - a state disc;
    - "CI #3";
    - a meta line: what started it, branch, commit, who, when, and the attempt if more than one;
    - the "why" column, for what holds the run (waiting for a runner, waiting for approval,
      canceling);
    - the time it took, at the side.
  - ListRow now takes a `look` from states.ts, so any run state gets its icon and tone.
- **Workflows run down the left,** as on GitHub, as a nav list with the file name quiet on the
  right. The current workflow is a sand fill.
- **Run page.** One row of facts sits under the title: who triggered it, started, took, branch,
  commit, attempt. Small muted labels sit over the values; before, it was a tall two-column sheet.
  - Jobs keep their stages, as cards with a state icon and the name in ink.
  - "For agents" (run ID, API URL, `gh run view`, logs ZIP) moved after the jobs, as a quieter
    sheet. Agents still find it, and people read the run first.
- **Job page.** The same row of facts. The steps form one sheet of rows, each opening onto its log
  (before, each step was its own box). The open step's head is sand, and its name gets medium
  weight.

## Not changed

- The state pill beside the title (StateLabel md) is the same component the PR and issue pages
  use.
- Stage connectors and the live log (JobLog island) behave as on main.
- The wording that tests check stays: "View the raw log", "Download all logs", "Approve and run".
