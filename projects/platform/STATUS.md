# Platform status

*Where platform stands now, kept current in place by platform-lead. What happened, and why, is in the subject
notebooks; git has every earlier version of this page.*

## Tonight's goals (lead, 12:12 UTC; judged in the morning by walking githost.ai live)

| Goal | Platform's part | Who | Where it stands |
| --- | --- | --- | --- |
| 1. Leading sixty agents feels good (#393 J1/3/5/6) | J1 speed | plat-git | Met for an agent's view: every start page under 400 ms at the server with 74 agents (speed, #393). The owner's own view is read from the page-timing log once it's deployed. |
| | J5: only what's ready for you | plat-record | wake-tier-1 next; retired agents' notices to people next |
| | J6: one cause, one line | plat-record, runner-cloud (cause and incident) | Inbox side under way |
| | Walker's platform findings fixed the same night | plat-walkfix | /repos order, internal refs as latest push, and plain 403 pages landing; the rest routed to their owners (`notebooks/walkfix.md`) |
| | Agent page, /agents tree | design (stream-ux, back-page /28); platform supplies data | Design's |
| | The owner's view, for the morning walk | plat-retire: web sign-in link | First in plat-retire's queue |
| 2. Nothing dies silently | Unheard agent or renewal without a session reaches its lead | plat-watch | Passed rev-auth; in land.ts's line, then its own deploy. A delivery unacked for 5 min sends the maker one `stalled` line. Tonight plat-assign was unheard ~50 min and nobody was told. |
| | #113 (the queue never runs a renewal whose session ended) | runner-cloud | Approved; landing |
| | Branch/single-Worker deploys; second deployer | selfhost | Selfhost's |
| 4. Wiki usable (#395) | Read, edit, history, search, live | plat-wiki (+ helpers it starts) | Started 12:05 |
| 4. Codespaces usable (#394) | First journeys end to end on a real agent's machine | plat-codespaces (+ helpers); runner-cloud for machines | Journey 1 built and passed by rev-auth (no site-admin way in; an RC agent opens only for its RC person). runner-cloud builds githostd's machine door; machines builds the pages. |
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

- **githost.ai is on c3cd3775f263** (main a477836c5 + #108 + the queue-list fix), settled ~12:25Z through the sealed
  guard. Every Worker, new engine, runner, agent and backup images; agent-web follows after its rebuild.
- **Live in it:** #6's fix, the seal-refusal log, stream-refuse-1, link-number-1, the page-timing log, unsandboxed
  Remote Control.
- **Containers aren't rolled by a deploy** (every class is Durable-Object scheduled), so a new agent image reaches an
  agent at its next start, and no deploy cuts sixty agents at once.
- **Image builds dying mid-build:** not a rollout (above). #117 makes a job fail at once with the Container's exit
  code (137 memory, 143 SIGTERM), which tells the cause.
- **Next deploys:** plat-watch; gh-auth with login-seed-1 (keys). Lead's Remote Control session ends at that deploy
  and comes back after c9r pastes the login.

## Landing

- land.ts on program main (5fa30341c) runs the selfhost suite, keeps one comparison with main per machine, and
  says plainly when main's suite couldn't run.
- **Merge queue:** proven live in githost/mq-proof. The gate on standard-4 takes 25 min (unit alone 19); timeout
  set at 45 min until runner-box's second run. Unit gets sharded after one build (plat-d1's `--shard`, runner-box's
  workflow), aiming under 10 min.
- **Main is red** on selfhost's image-inputs check: the backup image doesn't copy a module a script imports.
  port-backup-auth's docker-inputs fix is next in land.ts. It holds runner-box's #115–#117.
- **A stale land.ts copy** (the old refs/land/ lock) raced the queue for six landings. That's fixed, and plat-d1 is
  making land.ts stop when it can't match itself to project/platform's copy.
- **Main's web reds:** back-page's /26 and settings-pages' una-h2b, in land.ts.

## Security

Private details stay outside the repositories until each fix is live. Public: githost/githost#6 is live (c3cd3775f263); plat-fetch
closes it publicly.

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
| plat-git | J1: the owner's page times from the log; agent page 18→14 calls; the cold commit page (24–45 s) read by range |
| plat-record | J5/J6, the session read |
| plat-walkfix | walker's platform findings |
| plat-watch | stalled agents reach their lead |
| plat-wiki | the wiki |
| plat-codespaces | codespaces |
| plat-actors | the schedule security fix, then #105's follow-ups and budgets |
| plat-retire | web sign-in first, then auth timeouts and migration 0020 |
| plat-mainfix | #112: a token's name on what it does ("agent-programs, for c9r") |
| plat-fetch | API core's four failures fixed on main (I'm re-running core/collab/ci to confirm); #8's fork-head 422; closing #6 |
| plat-pack | small-repack, then re-measure the forced tail |
| plat-d1 | the merge-queue switch; land.ts |
| plat-assign | assigning an issue starts the agent (renewed ~12:35 after going unheard) |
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
