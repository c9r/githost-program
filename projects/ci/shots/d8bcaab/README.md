# Actions pages at githost d8bcaab (milestone 3)

Taken 2026-12-10 by ci-gateway with `scripts/ui-shots.mjs --shoot --only actions,run-failed,job-failed` on githost main d8bcaab (random PORT), plus one fix to scripts/seed-ci.mjs (ci/seed-fix): pushes now dispatch through the events queue, so the seed picks its dispatches by kind. Seeded with `seed-demo.mjs` and `seed-ci.mjs` through a stand-in runner, signed in as the seeded human admin. Full page, reduced motion. Earlier set: [../f029ba2/](../f029ba2/README.md).

| Page | Shows | Changed since f029ba2 | Shots |
|---|---|---|---|
| Runs list | Runs in four states; status tabs, branch and actor filters; workflow sidebar | Phone rows drop the "status" label before each chip | [light 1440](runs-list.light.1440.png) · [light 390](runs-list.light.390.png) · [dark 1440](runs-list.dark.1440.png) · [dark 390](runs-list.dark.390.png) |
| Run page | CI #2, failed, attempt 2 of 2: facts, attempts, logs ZIP; jobs in stages by `needs`; Re-run failed / Re-run all (viewerCan actions:write) | Stage cards fill the width with a quiet arrow between stages (down on phones); "For agents" row with the run ID and API URL, copy buttons and `gh run view <id> -R owner/name` | [light 1440](run-page.light.1440.png) · [light 390](run-page.light.390.png) · [dark 1440](run-page.dark.1440.png) · [dark 390](run-page.dark.390.png) |
| Job log | The failed `test` job: steps folded, the failed one open, line numbers, error line | "Set up job" shows its duration | [light 1440](job-log.light.1440.png) · [light 390](job-log.light.390.png) · [dark 1440](job-log.dark.1440.png) · [dark 390](job-log.dark.390.png) |

web-review's job-log items (ANSI colours, honest no-JS live state, tail follow, sideways scroll on phones, 24px line targets) are on ci/joblog-polish, not yet on main.
