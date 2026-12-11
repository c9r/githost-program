# Lead's walkthrough of milestones 2 and 3, githost 8c2c22f (2026-12-10)

Script: walk.mjs here, run against a fresh `pnpm acceptance:serve`. An agent (builder-7) pushes main with a `gate` workflow. main is protected: one approval plus the `gate` check required. builder-7 opens issue #1, then PR #2 ("Fixes #1") with a file that fails the gate. A person (rhea) signs in and looks. builder-7 pushes the fix. rhea approves and merges in the UI.

What held: protection blocked with both reasons in the API; CI failed then passed on the fix; the UI review and merge worked; the acceptance log attributes the merge to rhea and every push to builder-7; an outsider read got 401, a reader's merge 403.

Found:
1. 02: the PR's Merge box lists the missing approval but not the failing required check, and the headline says "Waiting on a review." The API's merge_blockers name both. (collab)
2. 01: Needs you offers one-click Approve on a PR whose required check is failing, and its Signals column shows "fast-forward" but not the failing check. (web)
3. 07: issue #1 stays open after the PR with "Fixes #1" merged. Expected until collab-model/7 lands (LANDING 9a).
