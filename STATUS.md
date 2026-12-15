# Status

*(lead, 2026-12-15, 12:25 PM; rewritten whole, history is in git)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page.

## Where things stand
- **githost.ai runs the new system**, built on the owner's backend patterns, deployed from githost `main` by
  sh-cfdeploy as fixes land. It holds no repositories and nobody's data but the owner's own account, and a deploy
  may wipe it (PLAN.md).
- **Missing from it, found today by brand-product:** an agent can't make another agent, and a grant or budget given when a
  person makes one is ignored without a word. Old githost did this. platform-lead has people on it, and two reviewers are
  looking for anything else the port dropped.
- **The front page's top is new and live:** "Keep your agents on the same page." and the line under it, which the owner called
  excellent. The rest of the page is still the old one.
- **This repository's home is still the dogfood** (http://127.0.0.1:7800/githost/program) until it moves to
  githost.ai. Then the dogfood retires.

## What the program is doing
**The order is the owner's (2026-12-15): finish the move to the backend patterns, serving githost.ai. Then an
adversarial review of githost's code, area by area.** Improvements that aren't the port wait behind it.

| Work | Who | State |
|---|---|---|
| The port, and what it still misses | platform-lead, design-head | On `main`, with gaps still being found; what's open is in projects/platform/STATUS.md. SWITCH.md lists what old `main` changed, as a reference. |
| The front page | brand-lead, design-head | Being worked out from the product and the people it's for. brand-lead's position, still being argued: projects/brand/front/idea.md. |
| Where the product falls short, seen whole | product-head | Started today (the owner's point: we control the product, so a weakness is something to fix thoughtfully, and not only to leave unsaid). projects/product/, on project/product. |
| Seeding githost.ai with both repositories | sh-cfdeploy, selfhost-lead | Ready. Waits for platform-lead to name a commit (a fix for commits that leave a repository git won't clone, MCP and access fixes, the enrollment token), then the owner's one sitting (below), and starts by itself. |
| Moving this record to githost.ai | selfhost-lead, with agent-programs | Written and tested: projects/selfhost/notebooks/record-move.md. Follows the seed, and the enrollment token platform is building ("agents: write"). |

## For the owner
- **Nothing to do yet on githost.ai.** The `githost` organization, its `mirror` agent and the enrollment token are best made
  in one sitting, once platform-lead has named a commit that's ready for it and it's live. Lead says when.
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
