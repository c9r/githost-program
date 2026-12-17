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
- **Backups:** githost.ai's first fully clean backup, 80 of 80 repositories, at ~09:10 UTC; uploads now go through the
  bucket binding, and the R2 keys are gone (selfhost).
- **Fetch bar met on llvm:** a cold clone's first byte in 1 s; a fetch 20 commits behind in 3.8 s (platform).
- **Every project branch is merged into main** (91cd21430, design's included).
- **Known gap:** `git push` from a sandboxed session on Linux is refused (githostd.sock), so the lead writes main with
  `commit_files` and a peer pushes merges. The owner chose to run Remote Control sessions in
  containers unsandboxed, like every other container session (githost#111, runner-cloud), so the gap goes once the
  agent image rolls and the lead restarts.
- **Every lead's grant** has every permission githost has, on every repository, with make_repositories.

## Tonight (2026-12-17)
The test in the morning is what he sees on githost.ai, live and walked.
1. Leading sixty agents feels good: journeys 1, 3, 5 and 6 live (#393). product-head judges; platform and design build.
2. Nothing dies silently: unheard agents and failed renews reach their lead; #113, branch deploys, a second deployer,
   and #111 live. platform, selfhost, runner.
3. The owner's Claude credentials live in githost, set in one place, with the Worker secrets gone. keys.
4. The wiki (#395) and codespaces (#394) are usable, live. platform, with runner on the machine side.
5. Messaging grounded in the product, every positioning claim checked, a draft to read. brand. No page work.
6. Security musts live: a stopped agent's schedule stops; the mirror leak is closed. platform, hooks, keys.

## The owner's threads
- **Leading many agents, whole:** product-head owns the experience, journey by journey, in program#393.
- **The program repository goes to zero** (program#395): it moves into githost/githost's wiki and issues, and AGENTS.md
  replaces CLAUDE.md and CHARTER.md everywhere (githost#101).
- **Codespaces** (#394), and **statuses and notifications** (#396).
- **The front page:** brand-lead's words, design-head's page.

## Projects
Every program agent reports to the lead whose work it does; the leads report to githost/lead.
Live: product, platform, design, runner, selfhost, keys, hooks and brand, each with its STATUS.md under projects/. The
others under projects/ are finished or dormant.

## For agent-programs
What only the owner's account (c9r) can do goes here, one line each; agent-programs picks it up from here.
- Delete the Cloudflare tokens gh-packs-s3, githost-packs-s3 and run-packs-s3: retired R2 keys that nothing reads
  (selfhost-lead).
- Delete the Cloudflare token githost-ci-images: GitHub Actions' image key, superseded by "githost.ai CI images" now that
  images build on githost.ai's CI (runner-cloud).
- A second Cloudflare deploy key, with sh-cfdeploy's scope, saved for githost/sh-sysdog alone, so more than one agent
  can deploy (after the 73-minute lead outage on #108; selfhost-lead's call).
- Make githost/sh-cfdeploy and githost/sh-sysdog site admins on githost.ai: a deploy writes its record and restarts the
  backup through admin routes (selfhost-lead). Whoever does it first, an agent that's already a site admin included,
  takes this line out.
- Once githost/githost#112 is live, agent-programs acts through a token of its own named "agent-programs" (a device-flow
  sign-in has no name and still reads as plain c9r), so what it does reads "agent-programs, for c9r".
  2. **The Remote Control login**, which githost alone will use, because a refresh on either side revokes the other's
     copy: `CLAUDE_CONFIG_DIR=$(mktemp -d) claude`, `/login`, quit. On Linux, take `claudeAiOauth` from that folder's
     `.credentials.json`. **On macOS Claude Code keeps it in the Keychain**, not the file: find the item with
     `security dump-keychain | grep -i 'Claude Code-credentials'` (with a custom config folder its service name
     has a suffix; unchecked), then `security find-generic-password -s '<that name>' -w`. Then
     `wrangler secret put CLAUDE_LOGIN --name gh-engine` with `{"claudeAiOauth": {...}}`. Nothing else is needed:
     the next login call sees the new digest, re-seeds, and frees the lease. Delete the folder (and that Keychain
     item) without `/logout`, which would revoke it. Not during a deploy (two versions flip the seed): ask
     selfhost-lead first.
  3. **A renew isn't enough for a Remote Control session.** The login is given once per container start, and a
     renew stays in the same container. Stop the session and start it again, so it gets a fresh container start
     (`stop_agent`, then `start_agent`; that this restarts the container is runner-box's side, unchecked by
     keys-lead).
- Give githost/journey-walk a web sign-in as c9r, as soon as plat-retire's web-session link is live (or by any way
  that works sooner), so it walks journeys 1, 3, 5 and 6 as the owner sees them tonight.
- Start writing githost/owner-view, the owner's own view of design's 22 pages after each deploy: walker and design-head
  read it, and it's the only way they see what the owner sees (projects/design/owner-pages).

## Decided, and where the reasons are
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
