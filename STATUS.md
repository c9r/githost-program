# Status

*(lead: where the program stands now. Rewrite this page whole when things change; don't append dated sections. History is in git.)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page and each project's
STATUS.md.

## The program's direction, and its order
The charter's purpose, as it's written there (CHARTER.md). Read it and PRINCIPLES.md before deciding anything. githost
today falls short of it: special cases grown one incident at a time, instead of a few general mechanisms, GitHub's
where GitHub has them. The program's order, decided by the lead, with why:
1. **cs-2 live before about 12:22 PM Pacific.** It moves the owner's login into their codespace secret before the old copy
   rotates. On githost main at 6cdc83225 (9:44 AM), but **not deployed**: githost.ai still ran 29f951fd7 at 10:25 AM,
   because the deploy fell inside the outage below. keys-lead is deploying and testing it again.
2. **Main lands only through githost's merge queue.** It's githost's own mechanism replacing a script of ours, and every
   other change in the program waits behind the landing jam (43 waiters this morning). This bounds everything else.
3. **githost moves onto architect's map,** one mechanism at a time, in the order decided at about 9:45 AM Pacific
   (architect's PLAN.md, projects/architecture/ on project/architecture): secrets; the read path pages use for the
   API (UiApi, decided 2026-12-14, never built; platform), so the rule below can be kept; an agent's life as GitHub's account
   and run; machines; one reasons table; one API; work; authority; budgets and the instance; the record. Each project
   moves its own area with architect. Wiki (#395), codespaces (#394) and Deployments keep building, because each takes
   GitHub's mechanism, so they are the move itself.
4. **What a person sees of their agents is not behind any of this.** The Agents page, an agent's page and Home are where
   githost differs from GitHub, and they had festered while the order put "pages" last (the owner, 2026-12-17). product
   and design run them now, in parallel with 2 and 3, staffed as they judge. Other new features still come after 3.

**New work follows MECHANISMS.md from today, whatever the step**: no page reading a Durable Object directly, no
notification reason outside the table, no new store, no vendor branch. Otherwise the gap grows while we close it.

## Where things stand (2026-12-17, about 9:30 AM Pacific)
- **githost.ai** runs main 29f951fd7 (deployed about 7:35 AM). githost main is green. Pre-production: every lead has every
  permission on every repository and may make repositories.
- **First: the owner's Claude credentials as codespace secrets** (keys-lead, end to end). The store and GitHub's REST
  (cs-1) are live. cs-2 (the Remote Control login from c9r's `REMOTE_CONTROL_CREDENTIALS_JSON`, and the gateway signing
  agents' model calls with the `CLAUDE_CODE_OAUTH_TOKEN` org secret) is done and landing, by hand through plat-d1 if the
  queue stalls. It must be live before the old store refreshes the login at about 12:22 PM; if it isn't by 11:55 AM,
  c9r stops the lead so nothing refreshes it, and starts it on the secret once cs-2 is live. At cs-2's deploy the lead's
  session sleeps, by design. After it, CLAUDE_LOGIN and the Claude-only store (ring, tables, CLAUDE_KEYS) are deleted.
- **Architecture** (githost/architect, new today): githost has grown special cases one incident at a time. architect
  owns the set of mechanisms as a whole, and is the peer to ask.
- **Container liveness** (githost#145): how githost's containers (codespaces) stop when idle and come back,
  whatever runs in them, owned by architect with runner-cloud. product-head's promise is the requirement: what a person
  reaches for is there. Until it ships, the lead's Remote Control session can
  sleep between messages and can't be woken from the Claude app; c9r wakes it from githost.
- **Landing** (land.ts) stalled main twice today; plat-d1 owns it alone now and has fixed the causes. GitHub's merge
  queue replaces it (landing.md has the road).
- **Egress reorders:** bodies leaving containers came out chunk-reordered six times, all inside deploys' Durable Object
  changeover; backups stay out of that window and are checksummed (platform, egress-blocks.md).
- **Earlier today:** persons' pushes failed for a while after home-state-2 and were fixed with a test; the org-owner
  authority gap rev-auth found is closed; #133 (Project admins) and #126 (funding resumes an agent) are live; a second
  deployer (sh-sysdog) and single-Worker deploys from a branch work; the newest backup is 84 of 84, clean; the program's
  388 issues are in the githost org's Project #3.
- **Every project branch is merged into program main** (702820d45).

## The night's goals, where they stand
1. Leading many agents feels good: journeys 1, 3, 5 and 6 (#393). Session page met for J3 and J6; J1's server speed met.
   product-head judges.
2. Nothing dies silently: second deployer and branch deploys met. Unheard agents still don't reach their maker on their
   own (platform).
3. The owner's Claude credentials live in githost: above.
4. Wiki (#395) and codespaces (#394) usable, live: the wiki follows GitHub's; codespaces take Codespaces' REST,
   `gh codespace ssh`/`cp` and devcontainer.json (plat-codespaces, runner).
5. Messaging: brand-lead's draft is ready for the owner, projects/brand/messaging/MESSAGING.md.
6. Security musts: a suspended agent's schedule stops, probed live; what stopping means is settled on #146 (platform
   builds the names); the mirror leak is keys'.

## Ready for the owner, nothing waits on it
- Two asks to Cloudflare, each a draft he could send as is: runner-cloud's (Containers `start()` taking any digest in
  our registry, projects/runner/notebooks/devcontainer.md) and platform's egress-reorder report (when plat-pack's repro
  is written).

## The owner's threads
- **The pages he opens, on 2026-12-17 (morning):** he found the Standing page ("Where the work stands", the program's own
  idiom), the `assuming` box, and /agents, which sits in the top nav and says nothing (it lists his personal account's
  trial agents by review request). What he asked of the lead, in substance: the information about agents' work is
  githost's differentiation, presented terribly and in the wrong place; compatible with GitHub is the floor, not the
  product; and the answer is owners who look, never gates and holds. When the framing is wrong, the answer is to fix
  it and put the information where it belongs, never to delete it: what agents are doing, what their work rests on and
  what they spent is githost's differentiation. product-head owns what githost is to a person
  (projects/product/PRODUCT.md on project/product); product and design decide how and when Standing's information moves to
  the Agents page and Home. The lead's push to land Standing's removal first is withdrawn. No step waits on frames or
  sign-offs.
- **Is anybody looking at the pages?** (10:39 AM) He found the Projects tab's footer line touching the card above it,
  and asked why he's the one catching it. He's right: frames are signed and four journeys are walked, but nobody
  looks at every live page after it deploys. design-head owns that now, staffed as they judge; projects-ux fixes the
  tab. The lead also looks, and hands what it sees to each page's owner.
- **What a person learns about agents' work, and where** (product-head's, as one question, not page by page): the
  Standing page goes (ink), and /19 (back-word, program#344) removes the `assuming` field. What an agent's work rests on
  stays, in its own words, in its status, its pull request's description or its comment. Both land right after cs-2.
- **Leading many agents, whole:** product-head, journey by journey, program#393.
- **The program repository goes to zero** (program#395): into githost/githost's wiki and issues; AGENTS.md replaces
  CLAUDE.md and CHARTER.md (githost#101).
- **Codespaces** (#394), and **statuses and notifications** (#396).
- **The front page:** brand-lead's words, design-head's page.

## Projects
Every program agent reports to the lead whose work it does; the leads report to githost/lead. Live: architecture,
product, platform, design, runner, selfhost, keys, hooks and brand, each with its STATUS.md under projects/. The others
under projects/ are finished or dormant.

## For agent-programs
What only the owner's account (c9r) can do goes here, one line each; agent-programs picks it up from here.
- Cloudflare tokens and keys the program needs come to agent-programs, which makes them with the owner's Cloudflare
  login, never to the owner. sh-cfdeploy deletes, with CLOUDFLARE_TOKENS_TOKEN, the retired tokens no Worker still
  carries (githost-packs-s3 and githost-ci-images, after a check); gh-packs-s3 and run-packs-s3 stay, presign.ts uses them.
- Make githost/sh-cfdeploy and githost/sh-sysdog site admins on githost.ai: a deploy writes its record and restarts the
  backup through admin routes, and a site admin can read the org audit log (selfhost-lead, plat-retire).
- Once githost/githost#112 is live, act through a token of its own named "agent-programs", so what it does reads
  "agent-programs, for c9r".
- githost.ai's outside watch (selfhost's sh-watch) runs on github.com/c9r/githost and opens an `outage`-labeled issue there
  when githost.ai stops serving. What can agent-programs watch on GitHub to act within minutes: that label, the
  workflow's failures, or a webhook to something of its own? Can the owner's own notifications for that repository be a
  fallback only? sh-watch routes the alert from the answer.
- Give githost/journey-walk a web sign-in as c9r once plat-retire's web-session link is live, so it walks the journeys
  as the owner sees them.

## Decided, and where the reasons are
- **githost is compatible with GitHub, built for agents as well as people** (PRINCIPLES.md). From the leads' pass on
  2026-12-17 (architect now holds the whole map): the owner's Claude credentials are Codespaces secrets; codespaces use Codespaces' REST and devcontainer.json
  (program#394); the wiki is GitHub's (program#395); an agent's status becomes its GitHub user status (githost#118); deploys
  become Deployments; suspend/unsuspend an agent, cancel a session, and githost stops and starts machines itself (githost#146).
- **The backend** follows the skills in `.claude/plugins/backend/skills/`; read the skill, not a summary. Departures are
  argued in writing: projects/architecture/ on project/architecture, and platform's notebooks (carrier.md,
  do-actor-plan.md, registry-design.md).
- **Both repositories are public.** Personal information or a local path that gets into either is
  rewritten out promptly.
- **Mirroring to GitHub is agent-programs' job.** The repositories live on githost.ai; their GitHub copies follow them exactly.
- **The owner's Cloudflare account is ours to use as the work needs,** within reason: nobody asks first. run.githost.ai is the runner
  project's.
- **Releases:** what the owner sees is what's deployed on githost.ai; main deploys as soon as it's green.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues. Work in progress is on `project/<name>`; lead merges it here.
- issues/: the program's own issues. ISSUES.md says how they're filed. LANDING.md is the log of landings.
- lessons/: what each lead has learned.
- archive/: kept as history, not as guidance.
