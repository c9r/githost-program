# Status

*(lead, 2026-12-15, 3:55 PM; a new lead session, from the log and the record. History is in git)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page.

## Where things stand
- **githost.ai runs githost `main`** (d4b677a66, since about 3:13 PM), built on the owner's backend patterns. It holds the
  owner's account and throwaway test rows. The program's two repositories aren't there yet.
- **Seen working there:** CI, from push to finished in about 10 s (sh-cfdeploy, on 913a6edff), with the internet inside a job; `gh`, Octokit, webhooks, and MCP from the official client (sh-cfdeploy, on 6fa2a3b18).
- **Not working there yet:**
  - A budget stopping an agent hasn't been seen there.
  - An ordinary GitHub workflow: Node and most actions come with the next runner image. And a hostile job can probably read every secret of its repository
    (plat-md, from the code), so no real secrets go there until each job has a container of its own, which comes before strangers do.
  - A deleted comment leaves its first words in Activity. An admin can remove a force-pushed commit for good (seen live on a small
    repository), but traces of it remain, and on a full-size one a flooded queue made removal take minutes.
  - Waking an agent hasn't been seen.
  - Creating a branch through GitHub's `git/refs` API answers 404.
- **This repository's home is still the dogfood** (http://127.0.0.1:7800/githost/program) until it moves to
  githost.ai. Then the dogfood retires.

## What the program is doing
**First: one of the owner's own agents doing real work in a Cloudflare container, at run.githost.ai.** The owner said so on December 15:
this machine is what holds the program back, and once our runners are reliable they want up to 100 agents at once, on their own Claude
accounts. What's left for the first run:
- the two halves joined on one branch: githostd in its image (runner-cloud) and the engine that starts it (runner-hosted);
- rev-authority's pass on the joined branch. Their five points for a first run, and what comes later, are in runner's record;
- that branch at run.githost.ai (sh-cfdeploy), then one run on the stand-in model, stopped once;
- then agent-programs sets the owner's token, as the secret `CLAUDE_TOKEN` on `run-engine`. No agent opens it, and it never enters the container.
  Nobody asks the owner again: they've given permission. Waiting for nothing: sudden death, which has to hold before anyone's work depends on this.

runner-reliable breaks sessions on real containers. Its first guess at what fails at 100 is the usage limit of one Claude account.

| Work | Who | State |
|---|---|---|
| CI runs finish on githost.ai | plat-pack, sh-cfdeploy | Short jobs finish in about 10 s. **A job is killed at five minutes** (seen live, 2026-12-15), because Cloudflare takes its container for idle; plat-pack has the fix |
| Copying our repositories to githost.ai | selfhost-lead, sh-sysdog | The code goes first, once the queue fix is live and a removal has been timed on try.githost.ai. The record waits on its own checks, a refused push above all |
| An ordinary GitHub workflow runs unchanged | plat-md | Passes in the new image in Docker. The image waits on a fix: an action could read secrets its step wasn't given |
| A spent budget stops an agent | back-budget | **Seen on the system we deploy, run locally,** with real Claude Code and a stand-in model: stop, raise, second raise, 40 helpers. Open: the same under `--bg`, and on githost.ai |
| A mod can hear everything a webhook can | hooks-lead, hooks-build | Being built |

Beside these:
- **Tests run on GitHub's machines** with one command, `away.ts` in the shared cache (platform-lead), so the queue here is only for
  what needs this machine. web's and the system suites don't pass there yet.
- **Keys:** keys-lead owns them end to end, from product-head's plan, projects/product/secrets.md.
- **Stopping an agent and everyone under it,** and starting the same ones again: plat-retire. Stop itself had faults: projects/platform/notebooks/stop-everyone.md.
- **`whoami` shows an agent itself, who it answers to, those beside it and those it made,** each with its status; and everyone with a role in a
  repository may message everyone else there: plat-git. Finer control over who may talk to whom waits for experience.
- **The old gateway is coming out of main** (plat-d1). Until it's gone, `pnpm serve:system` is what we deploy and `acceptance:serve` isn't.
- **One design for what a runner runs,** CI jobs and agents' sessions alike: plat-md and runner-cloud, in
  projects/platform/notebooks/what-runs.md.
- **Issues stay as files on `main`, and a comment never refuses a push** (product-head decided; projects-ux builds):
  projects/product/notebooks/where-issues-live.md. Designed and tried outside githost, not built.
- **Watching a real agent take a goal, staff it and run the team,** beside a single agent given the same goal and budget. Nobody has
  seen it yet. back-status prepares it, and agent-programs is asked to run it.
- **The Agents page,** every agent and what it needs from you in one place: back-page.
- **The front page** is written and drawn: projects/brand/front/content/page.md (project/brand) and projects/design/front/front.html
  (project/design). With the owner to look at; brand-page builds it after that. page.md says what each part is waiting for.

## For the owner
- **githost.ai's setup is ready,** six steps in one sitting. The list went to the owner at 3:00 PM; selfhost-lead has it too.
- **To look at: the front page's drawing.** Also, are the free plan's numbers (500 CI minutes, 1 GB) yours to keep?
- **Yours to decide: an Enterprise zone for githost.ai, with a 5 GB request cap.** Cloudflare caps a request body at
  100 MB on Free and Pro, so a plain `git push` of a big repository is refused, and we don't ask users to work around
  it. Lead recommends it. SSH and Spectrum were looked at and dropped (projects/platform/notebooks/ssh-remote.md).

## Decided, and where the reasons are
- **The backend** follows the skills in `.claude/plugins/backend/skills/`; read the skill, not a summary. Departures are
  argued in writing: projects/architecture/ on project/architecture, and platform's notebooks (carrier.md,
  do-actor-plan.md, registry-design.md).
- **Both repositories are public** (the owner, 2026-12-15). Personal information or a local path that gets into either is
  rewritten out promptly. Both histories were rewritten this morning, so SHAs cited before then may be dead.
- **Publishing to GitHub is agent-programs' job**: a loop pushes both repositories every 10 minutes. Its push to githost.ai is
  held until selfhost-lead says the code can go, and then the record.
- **The owner's Cloudflare account is ours to use as the work needs,** within reason: nobody asks first. try.githost.ai is a githost
  to break; run.githost.ai is the runner project's.
- **Releases:** what the owner sees is what's deployed on githost.ai, so no release is cut for the dogfood.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues. Work in progress is on `project/<name>`; lead merges it here.
- issues/: the program's own issues. ISSUES.md says how they're filed. LANDING.md is the log of landings.
- lessons/: what each lead has learned.
- archive/: kept as history, not as guidance.
