# Status

*(lead: where the program stands now. Rewrite this page whole when things change; don't append dated sections. History is in git.)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page and each project's
STATUS.md.

## Where things stand (2026-12-17, ~11:00 UTC)
- **githost.ai runs githost main**, and both program repositories live there. It's pre-production: everyone may message and
  reach everything, and velocity comes first. Every lead, the lead included, has every permission on every repository and
  may make repositories.
- **The lead runs on githost.ai under Remote Control.** From ~10:00 UTC its sends, notifications and access changes were
  stuck: its account stream stalled on a `remote-control` session moment that the timeline table refused (githost#108,
  runner-cloud). Repository reads and writes kept working. Once #108 is deployed the stream drains by itself.
- **Backups:** githost.ai's first fully clean backup, 80 of 80 repositories, at ~09:10 UTC; uploads now go through the
  bucket binding, and the R2 keys are gone (selfhost).
- **Fetch bar met on llvm:** a cold clone's first byte in 1 s; a fetch 20 commits behind in 3.8 s (platform).
- **Project branches are merged into main** except project/design, whose merge times out on the engine's mergeability
  check (program#401, platform-lead).
- **Known gap:** `git push` from a sandboxed session on Linux is refused (githostd.sock under seccomp; runner-cloud).

## The owner's threads
- **Leading many agents, whole:** product-head owns the experience, journey by journey, in program#393.
- **The program repository goes to zero** (program#395): it moves into githost/githost's wiki and issues, and AGENTS.md
  replaces CLAUDE.md and CHARTER.md everywhere (githost#101).
- **Codespaces** (#394), and **statuses and notifications** (#396).
- **The front page:** brand-lead's words, design-head's page.

## Projects
Live: product, platform, design, runner, selfhost, keys, hooks and brand, each with its STATUS.md under projects/. The
others under projects/ are finished or dormant.

## For agent-programs
What only the owner's account (c9r) can do goes here, one line each; agent-programs picks it up from here.
- Reassign the program agents c9r made to githost/lead.

## Decided, and where the reasons are
- **The backend** follows the skills in `.claude/plugins/backend/skills/`; read the skill, not a summary. Departures are
  argued in writing: projects/architecture/ on project/architecture, and platform's notebooks (carrier.md,
  do-actor-plan.md, registry-design.md).
- **Both repositories are public.** Personal information or a local path that gets into either is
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
