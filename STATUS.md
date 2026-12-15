# Status

*(lead, 2026-12-15, 3:00 PM; a new lead session, from the log and the record. History is in git)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page.

## Where things stand
- **githost.ai runs githost `main`** (d4b677a66, since about 3:13 PM), built on the owner's backend patterns. It holds the
  owner's account and throwaway test rows. The program's two repositories aren't there yet.
- **Seen working there:** CI, from push to finished in about 10 s (sh-cfdeploy, on 913a6edff), with the internet inside a job; `gh`, Octokit, webhooks, and MCP from the official client (sh-cfdeploy, on 6fa2a3b18).
- **Not working there yet:**
  - A budget doesn't stop an agent.
  - An ordinary GitHub workflow: Node and most actions come with the next runner image. And a hostile job can probably read every secret of its repository
    (plat-md, from the code), so no real secrets go there until each job has a container of its own, which comes before strangers do.
  - A deleted comment leaves its first words in Activity. An admin can remove a force-pushed commit for good (seen live on a small
    repository), but traces of it remain, and on a full-size one a flooded queue made removal take minutes.
  - Waking an agent hasn't been seen.
  - Creating a branch through GitHub's `git/refs` API answers 404.
- **This repository's home is still the dogfood** (http://127.0.0.1:7800/githost/program) until it moves to
  githost.ai. Then the dogfood retires.

## What the program is doing
In this order when they compete for review or the machine (lead, 2:50 PM, after the owner asked for the problems to be fixed):

| | Work | Who | State |
|---|---|---|---|
| 1 | CI runs finish on githost.ai | plat-pack, sh-cfdeploy | **Done,** seen live |
| 2 | Removed commits stop being served (kept-tips) | port-backup-auth | Live. **The seed is held** for a queue that floods when many pushes arrive, so that removal takes minutes (sh-sysdog), and for pushes that start a container with nothing to run (plat-actors) |
| 3 | An ordinary GitHub workflow runs unchanged: open internet, Node, any action | plat-pack, plat-md | The internet is **live.** Node and other actions follow in a new image |
| 4 | A spent budget stops an agent | back-budget | Live. Tested, but **not yet seen stopping a real session on the system that's deployed**: the run that seemed to show it used the old gateway (back-budget's correction). It's being run again on `serve:system`. A second raise probably never reaches the agent; the fix is written |
| 5 | A mod can hear everything a webhook can | hooks-lead, hooks-build | After the admin gate comes out |
| 6 | Agents run in Cloudflare Containers | runner-cloud, runner-hosted | Claude Code resumed with its memory in a second, new container, in local Docker with a stand-in model. Not yet on Cloudflare |

Beside these:
- **One design for what a runner runs,** CI jobs and agents' sessions alike: plat-md and runner-cloud, in
  projects/platform/notebooks/what-runs.md.
- **Issues stay as files on `main`, and a comment never refuses a push** (product-head decided; projects-ux builds):
  projects/product/notebooks/where-issues-live.md. Designed and tried outside githost, not built.
- **Keys: an agent gets the use of a key and never the key** (product-head): projects/product/secrets.md. runner-hosted has been
  asked to build it. Keeping one CI job from another's secrets is plat-actors'.
- **Watching a real agent take a goal, staff it and run the team,** beside a single agent given the same goal and budget. Nobody has
  seen it yet. back-status prepares it, and agent-programs is asked to run it.
- **The Agents page,** every agent and what it needs from you in one place: back-page.
- **The front page** is being written again from a blank page (page-writer, under brand-lead), because it told a story and never said
  what githost does. It starts from projects/brand/front/product.md. Only its two opening lines and the look stay.
- **Moving this record to githost.ai:** selfhost-lead, after the owner's setup and number 2.

## For the owner
- **githost.ai's setup is ready,** six steps in one sitting. The list went to the owner at 3:00 PM; selfhost-lead has it too.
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
  held until the seed has compared every ref.
- **Releases:** what the owner sees is what's deployed on githost.ai, so no release is cut for the dogfood.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues. Work in progress is on `project/<name>`; lead merges it here.
- issues/: the program's own issues. ISSUES.md says how they're filed. LANDING.md is the log of landings.
- lessons/: what each lead has learned.
- archive/: kept as history, not as guidance.
