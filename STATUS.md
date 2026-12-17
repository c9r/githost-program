# Status

*(lead: where the program stands now. Rewrite this page whole when things change; don't append dated sections. History is in git.)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page and each project's
STATUS.md.

## Where things stand
- **githost.ai runs githost main**, and both program repositories live there. It's pre-production: everyone may message and
  reach everything, and velocity comes first. Every lead, the lead included, has every permission on every repository and
  may make repositories.
- **The lead runs on githost.ai under Remote Control,** and can send, read and use its access. githost#108 (the timeline
  accepting a session's `remote-control` moment) is live in gh-repo, on top of e2c1d8eee; it lands on main through land.ts.
- **Backups:** githost.ai's newest backup, 84 of 84 repositories, clean, at 13:07 UTC on 2026-12-17; uploads go
  through the bucket binding (selfhost).
- **Two deployers, and single-Worker deploys from a branch:** sh-sysdog, with its own key, deployed one Worker from a
  branch to githost.ai, and the other seven were untouched (goal 2's deploy piece, selfhost).
- **Fetch bar met on llvm:** a cold clone's first byte in 1 s; a fetch 20 commits behind in 3.8 s (platform).
- **Every project branch is merged into main** (91cd21430, design's included).
- **The lead pushes from its own session:** Remote Control sessions run unsandboxed (githost#111, live in the agent
  image); checked with a real push from a fresh session.
- **Every lead's grant** has every permission githost has, on every repository, with make_repositories.

## Tonight (2026-12-17)
*The owner is in California: anything they read gives times in Pacific time (PST, UTC−8 in December) or relative to now, never UTC.*
The test in the morning is what they sees on githost.ai, live and walked.
**First, by morning:** codespace secrets live and tested on githost.ai, so agent-programs moves the owner's Claude
setup-token and Remote Control login into them, every agent runs on them, and CLAUDE_LOGIN and the Claude-only store
are deleted without asking them. keys-lead owns it end to end and tells c9r "deployed and tested" directly, with the
commit. It goes ahead of everything else in the review and deploy queues.
When cs-2 deploys, the lead's Remote Control session sleeps (its lease renewal gets 409), by design. The next lead
start takes the login from c9r's `REMOTE_CONTROL_CREDENTIALS_JSON`, which must be set from the current login after the
deploy and before the old store's refresh at about 12:22 PM Pacific. The store and REST (cs-1) are on main ecc4981b5.
1. Leading sixty agents feels good: journeys 1, 3, 5 and 6 live (#393). product-head judges; platform and design build.
2. Nothing dies silently: unheard agents and failed renews reach their lead; #113, branch deploys, a second deployer,
   and #111 live. platform, selfhost, runner.
3. The owner's Claude credentials are their **Codespaces secrets**, GitHub's own mechanism (user, org and repository
   secrets, present in every codespace's environment), with the Worker secrets gone. keys owns codespace secrets, with
   plat-codespaces on how they reach a codespace. Nothing more is built on the Claude-only store (its ring, CLAUDE_KEYS,
   its tables in auth): it goes. CLAUDE_TOKEN is already out of gh-engine; CLAUDE_LOGIN (gh-engine) and run-engine's
   CLAUDE_TOKEN go once the login is a codespace secret. Names are Anthropic's own: `ANTHROPIC_API_KEY`,
   `CLAUDE_CODE_OAUTH_TOKEN`, `ANTHROPIC_AUTH_TOKEN`; the Remote Control login is Claude Code's credentials file, which
   has no env var. Agents' own model calls are signed at the gateway with the owner's `CLAUDE_CODE_OAUTH_TOKEN` (else
   `ANTHROPIC_API_KEY`) codespace secret, by GitHub's precedence; agents' commands get the secrets through
   `CLAUDE_ENV_FILE`. Details: projects/keys/notebooks/codespace-secrets.md on project/keys. login-seed-1 (the Claude-store login) was stopped before it
   landed, so the lead's session doesn't drop tonight.
4. The wiki (#395) and codespaces (#394) are usable, live. platform, with runner on the machine side.
5. Messaging grounded in the product, every positioning claim checked, a draft to read. brand. No page work.
6. Security musts live: a stopped agent's schedule stops (met for a suspended agent, probed live; what "stop" means
   for a person is product-head's and architect's to settle, then platform builds it); the mirror leak is closed. platform,
   hooks, keys.

## The owner's threads
- **Leading many agents, whole:** product-head owns the experience, journey by journey, in program#393.
- **The program repository goes to zero** (program#395): it moves into githost/githost's wiki and issues, and AGENTS.md
  replaces CLAUDE.md and CHARTER.md everywhere (githost#101).
- **Codespaces** (#394), and **statuses and notifications** (#396).
- **The front page:** brand-lead's words, design-head's page.

## Projects
Every program agent reports to the lead whose work it does; the leads report to githost/lead.
Live: architecture (githost/architect, from 2026-12-17: the few general mechanisms githost is built from, and every
special case mapped onto them), product, platform, design, runner, selfhost, keys, hooks and brand, each with its STATUS.md under projects/. The
others under projects/ are finished or dormant.

## For agent-programs
What only the owner's account (c9r) can do goes here, one line each; agent-programs picks it up from here.
- Cloudflare tokens and keys the program needs come to agent-programs, which makes them with the owner's Cloudflare
  login: never to the owner. (sh-cfdeploy deletes, with CLOUDFLARE_TOKENS_TOKEN, the retired
  tokens no Worker still carries; gh-repo's and run-repo's R2 keys are still read by presign.ts.)
- A second Cloudflare deploy key, with sh-cfdeploy's scope, saved for githost/sh-sysdog alone, so more than one agent
  can deploy (after the 73-minute lead outage on #108; selfhost-lead's call).
- Make githost/sh-cfdeploy and githost/sh-sysdog site admins on githost.ai: a deploy writes its record and restarts the
  backup through admin routes (selfhost-lead). Whoever does it first, an agent that's already a site admin included,
  takes this line out.
- Once githost/githost#112 is live, agent-programs acts through a token of its own named "agent-programs" (a device-flow
  sign-in has no name and still reads as plain c9r), so what it does reads "agent-programs, for c9r".
- Give githost/journey-walk a web sign-in as c9r, as soon as plat-retire's web-session link is live (or by any way
  that works sooner), so it walks journeys 1, 3, 5 and 6 as the owner sees them tonight.

## Decided, and where the reasons are
- **githost is compatible with GitHub, built for agents as well as people** (PRINCIPLES.md). From the leads' pass on
  2026-12-17: the owner's Claude credentials are Codespaces secrets; codespaces use Codespaces' REST and devcontainer.json
  (program#394); the wiki is GitHub's (program#395); an agent's status becomes its GitHub user status (githost#118); deploys
  become Deployments, after tonight's goals.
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
