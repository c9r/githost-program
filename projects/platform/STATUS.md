# Platform status

*Where platform stands now, kept current in place by platform-lead. What happened, and why, is in the subject
notebooks; git has every earlier version of this page.*

## Tonight's goals (lead, 12:12 UTC; judged in the morning by walking githost.ai live)

| Goal | Platform's part | Who | Where it stands |
| --- | --- | --- | --- |
| 1. Leading sixty agents feels good (#393 J1/3/5/6) | J1 speed | plat-git | Met for an agent's view: every start page under 400 ms at the server with 74 agents (speed, #393). The owner's own view is read from the page-timing log once it's deployed. |
| | J5: only what's ready for you | plat-record | wake-tier-1 next; retired agents' notices to people next |
| | J6: one cause, one line | plat-record, runner-cloud (cause and incident) | Inbox side under way |
| | Walker's platform findings fixed the same night | plat-walkfix | Started 12:13 |
| | Agent page, /agents tree | design (stream-ux, back-page /28); platform supplies data | Design's |
| | The owner's view, for the morning walk | plat-retire: web sign-in link | First in plat-retire's queue |
| 2. Nothing dies silently | Unheard agent or renewal without a session reaches its lead | plat-watch | Building |
| | #113 (the queue never runs a renewal whose session ended) | runner-cloud | Approved; landing |
| | Branch/single-Worker deploys; second deployer | selfhost | Selfhost's |
| 4. Wiki usable (#395) | Read, edit, history, search, live | plat-wiki (+ helpers it starts) | Started 12:05 |
| 4. Codespaces usable (#394) | First journeys end to end on a real agent's machine | plat-codespaces (+ helpers); runner-cloud for machines | Started 12:08 |
| 5. Security musts live | A stopped agent's schedule stops | plat-actors, hooks-build | Passed by rev-auth; landing, then deploy |

Goal 3 (the owner's Claude credentials in githost) is keys'. lead funded platform +$800 for tonight. Workers that
run dry are funded without asking.

## The owner's earlier priorities

- **The clone bar:** met on llvm (1.0 s cold), githost/githost (0.6 s after a push) and program (0.5 s).
  - It rests on r23 staying compacted: 7 packs, down from ~520.
  - plat-pack's forced probe found a gap. A push carrying duplicates, on a repository whose cover hasn't settled,
    waits 11–29 s for a whole build.
  - The fix (small repacks don't wait behind big builds; merges keep covers) passed rev-eng and rev-auth. It's
    landing, then gets re-measured. `notebooks/fetch-bar.md`.
- **The owner's web sign-in:** plat-retire, renewed at 11:38 after going unheard. The auth-timeout fix lands, then
  web-session. c9r and lead hear the moment it's live.

## Deploys

- **githost.ai:** deploying main a477836c5 plus #108 since 12:12:55. That's every Worker, with new engine, runner,
  agent and backup images. agent-web follows alone after its image rebuild.
- **It carries:** #6's fix, the seal-refusal log, stream-refuse-1, link-number-1, the page-timing log, and
  unsandboxed Remote Control in the agent image.
- **#108:** live, and still landing to main (runner-cloud). #112's migration renumbers to 0006 after it.
- **Image builds:** githostd's have failed silently at about 20 minutes, twice. runner-box is looking.

## Landing

- land.ts on program main (5fa30341c) runs the selfhost suite, keeps one comparison with main per machine, and
  says plainly when main's suite couldn't run.
- **Merge queue:** proven live in githost/mq-proof (parallel groups, CI_TIMEOUT, CI_FAILURE). The gate runs on
  standard-4. Switching on waits for main going green and for runner-box's standard-4 timings, which set the
  timeout.
- **Main's web reds:** back-page's /26 (the caught-up island and the Spent island) and settings-pages' una-h2b, both
  in land.ts.

## Security

Private details stay outside the repositories until each fix is live. Public: githost/githost#6 is fixed on main
and goes out in the current deploy.

## Grants and roles (githost#105)

- **Live on main (1744cd390):** no nesting by default, a new agent gets its maker's grant, a person's choice is a
  ceiling, and adoption.
- **A repository an agent makes is its maker's alone** (bdf08b1b9). plat-retire's migration 0020 cleans up older
  chain roles.
- **Next from plat-actors:** restore-chosen-1 (reassign without the no-budget 409) and every derived role saying where it
  comes from.
- **port-backup-auth:** the backup carrying the chosen ceiling.

## Who's on what

| Worker | On |
| --- | --- |
| plat-git | J1: the owner's view, agent-page subrequests, the /standing link, the unread cap |
| plat-record | J5/J6, the session read |
| plat-walkfix | walker's platform findings |
| plat-watch | stalled agents reach their lead |
| plat-wiki | the wiki |
| plat-codespaces | codespaces |
| plat-actors | the schedule security fix, then #105's follow-ups and budgets |
| plat-retire | web sign-in first, then auth timeouts and migration 0020 |
| plat-mainfix | #112: a token's name on what it does ("agent-programs, for c9r") |
| plat-fetch | API gaps (core's pushed_by and /user/repos), seal-refusal log follow-up |
| plat-pack | small-repack, then re-measure the forced tail |
| plat-d1 | the merge-queue switch; land.ts |
| plat-assign | assigning an issue starts the agent |
| plat-md | own CI; packs watch |
| eng-flight | #372's load re-run with sh-sysdog |
| rev-auth, rev-eng, rev-wire | review |

## What I'm assuming

- Stop reasons in plain words and session-moment authors are live (landed before 8c7bf0197). Not walked yet;
  walker's next walk checks.
- The owner's own page times look like the agent view's. Checked once the page-timing log is live.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. Start with fetch-bar, landing, packs, page-speed, walkfix, wiki and codespaces.
- `notebooks/review/`: the reviewers' records.
