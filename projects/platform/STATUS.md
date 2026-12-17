# Platform status

*Where platform stands now, kept current in place by platform-lead. What happened, and why, is in the subject
notebooks; git has every earlier version of this page.*

## Tonight's goals (lead; judged in the morning by walking githost.ai live)

| Goal | Platform's part | Who | Where it stands |
| --- | --- | --- | --- |
| 3. The owner's Claude credentials in githost (codespace secrets, first) | Codespaces secrets REST, the gateway signing with the owner's token, RC login from its secret | keys-lead's (keys-store, keys-run); plat-codespaces, cs-rest | cs-1 (store and REST) is on main ecc4981b5. cs-1-start and cs-2 (gateway credential, RC login lease) are passed and landing first. Then sh-cfdeploy deploys and keys-lead tells c9r. |
| 4. Codespaces usable (#394) | Journey 1; `gh codespace ssh`/`cp` | plat-codespaces, cs-rest, cs-devcontainer; runner-cloud (githostd's door) | All passed by rev-auth. Landing order: plat-codespaces/1, cs-1 and cs-1-start, /2, cs-rest/1, cs-rest/2 (2-minute tunnel tokens), /3 (the relay). Then `gh` end to end on githost.ai, including a person dropped from the chain mid-session. |
| 4. Wiki usable (#395) | First slice: read, edit, history | plat-wiki | Passed rev-auth and rev-wire; landing. Then product-head walks it. |
| 1. Leading sixty agents feels good (#393) | J1 speed; J3/J6 session page; empty lists that hid refusals (#135) | plat-git, plat-walkfix, feeds, back-page | Home's feed makes at most one extra read (on main). The session page meets J3/J6 (journey-walk, transcript). #135 is split between feeds, back-page and plat-walkfix. |
| | Assigning an issue starts the agent (#137) | plat-assign | Passed rev-auth (only a full credential starts; an assignment never lifts a stop); landing. |
| | "Stop" means the agent; ending a session is `stop_session` (lead's decision) | plat-retire | Passed rev-auth; waiting on design-head's sign-off of the words, then lands. #137 rebases on it. |
| 2. Nothing dies silently | Stalled agents reach their lead | plat-watch | /1 and /2 in the queue. |
| | A silent CI job holding main's gate (#131) | runner-cloud (runner-reliable) | Being fixed: log posts off the step's loop, and a job silent past 15 min fails with its cause. |
| | A start asking another size gets it (#141) | runner-cloud | Passed rev-eng; normal queue. Until it's live: stop, wait 2 minutes, start with `size`. |
| 5. Security musts live | Private fixes | plat-actors, rev-auth | One passed and landing first, deployed right behind the secrets deploys. Details stay off the record until live. |

## Deploys

- **githost.ai is on 62d37cdd0** (main 22995fcb9 + #108 + the queue-count patch), all Workers, with new engine,
  runner, agent, agent-web and backup images. A person's push and every page held after it (c9r, 13:44–13:47).
- **Next:** main ecc4981b5 or later carries the persons' push fix and cs-1, so no patch is needed. The order is
  codespace secrets, then the private fix, then #112 (auth-last).
- **Seal fields in a rollout** (`notebooks/seal-fields-in-a-rollout.md`, plat-fetch):
  - auth, the minter, deploys last, and a rollback puts it first;
  - web turns lib's "retry shortly" into a retry and "githost is updating", never a 500;
  - unknown fields are never ignored, because `opened` narrows a session.

  sh-cfdeploy builds the order into the deploy tool after tonight's deploys.
- **Containers aren't rolled by a deploy:** a new agent image applies at each agent's next start.

## Landing and main

- **Main's reds:**
  - **check:workers** (since aa6a25a3d): plat-pack fixes it forward first.
  - **serve's "connections stay flat"** (lsof missing on runners): plat-d1's /proc fix, passed by rev-eng, landing first.
  - **web's /una heading-order:** plat-walkfix's one-line fix, landing first.
  - **backup:** passes on 4 CPUs; its CI failure looks like load.
- **The queue was stuck ~75 min:** a stale land.ts copy left the old refs/land/lock, and take() couldn't create it.
  The lock is cleared, and plat-d1 fixed take() (program main 7c5455d5f). A waiter first in line that can't take
  the lock now says why.
- **land.ts** (owner plat-d1, program main): a per-machine suite lock, with the wait outside the 60-min ceiling;
  config runs on every landing.
- **The gate in parts** (#124): unit/1–8 pass in 6–16 min cold. rest is the long pole and timed out in run 970.
  - #140 (plat-d1, carrying runner-box's #139 and `--part`) prints failures as they happen and skips suites a
    change doesn't reach.
  - runner-box splits rest's heavy suites next.
  - plat-fetch is finding api/2's hang.
- **Merge queue:** plat-d1 switches once main is green. The timeout is 45 min until rest is split. Each group has its
  own concurrency group, so a silent job costs throughput, not the queue.

## Other work under way

| Worker | On |
| --- | --- |
| plat-mainfix | #112: `performed_via_github_app` and `GET /apps/{slug}` (passed); lands 107 then 108 now that #108 is on main; its deploy goes auth-last |
| plat-userstatus | #118 user status (passed); lands after statuses-open-1 and back-word/19 |
| plat-actors | statuses-open-1 (passed), the private fix, then shut_out steps 2–3 |
| plat-pack | the streaming tail (no cap), passed by rev-eng, adding an engine bound and an idle timer; then re-measures the 15 MiB case (r117: 1.7 s and 1.9 s first byte, from 11 s and 29 s) |
| plat-walkfix | /2 (walk fixes, read-only archived repositories, #133), then #135's half, #134 (passed) |
| plat-git | agent-page-one, commit-cold, issue-parallel, inbox-tests |
| plat-fetch | known-keys-1 (passed), api/2's hang, CODEOWNERS, merge queue REST |
| plat-retire | the stop rename; #126 fund-resumes-1 |
| plat-record, back-word | inbox flakes (back-word/20, flake-look-1) |
| plat-deployments | GitHub's Deployments, built; held for review until tonight's goals are deployed |
| plat-d1 | land.ts, the gate's `--part`, serve's fix, the merge-queue switch |
| rev-auth, rev-eng, rev-wire | review |

## What I'm assuming

- The private fix's live check covers only the githost org. Other orgs' rows weren't visible to plat-actors.
- backup's CI failure is load, not a bug. #139's printing settles it on the next failing run.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. Start with fetch-bar, landing, seal-fields-in-a-rollout, walkfix, wiki, codespaces
  and user-status.
- `notebooks/review/`: the reviewers' records.
