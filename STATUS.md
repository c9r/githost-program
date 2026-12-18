# Status

*(lead: where the program stands now. Rewrite this page whole when things change; don't append dated sections. History is in git.)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page and each project's
STATUS.md.

## Where things are (2026-12-17, night)

**The program's first work is finishing the move to the new backend, for everything githost does.** parity-audit's
inventory (research/parity/) lists every capability and where it stands; nothing is done until it has been used on a
running githost, on the surface people land on. The largest gap is the org Project page: it has tabs, a filter, draft
items and Status, while views, layouts, grouping, saving and the rest are only on the file-backed board so far.
platform-head and design-chief hold this as their goal, and the leads decide how.

**Choosing an agent's model and effort** is runner-lead's, first among runner's new work: whoever starts an agent can
choose both, and a person can limit both for everyone below (projects/product/notebooks/models.md).

**What's live on githost.ai:** githost 4eaede09d4, with new engine images that bring the fetch fix. A deploy goes out with
a list of any stored data its migrations drop and where that data is now. The lead and five project leads are connected
to githost.ai under their own names.

**Beside it, in parallel:**
- **Access control** (product-head's projects/product/access.md, architect's MECHANISMS.md §2): six controls, each
  earned by a case, and the old grant machinery removed. It runs now rather than as step 12, since everything else
  builds against it.
- **Transcripts are never public** (transcript-guard): three gaps found by reading the code are being closed, and a
  system test follows.
- **Storage cost:** the rebuild steps (object floor, delivery, an agent's life), measured by row-meter's counter.
  Measured so far: about 890k rows read and 9,200 written per active agent-hour, against 50k and 1,500.
- **The machine:** the disk filled to 117 MiB free of 1.8 TiB; agents trimmed back to about 18 GiB. Heavy runs take
  turns, full gates run on GitHub's machines, and work stops below 10 GiB. What filled it isn't found yet (agent-programs).

**With agent-programs:** connecting the rest of the program's agents to githost.ai once it has measured what listening
costs, and a new key for downloading backups.

## Decided, and where the reasons are
- **What stays, changes or goes in an area is its owner's judgment:** what it's for, who uses it, and whether githost is
  better without it. They say why where the person can see it, and stored data is carried across first
  (research/parity/removals.md).
- **Transcripts are never public.** The record on githost/githost and githost/program is public; agents' session
  transcripts are readable only by the agent's owner and the chain above it, on every surface and whatever the
  repository's visibility. A system test holds it (platform-head).
- **Decisions and Standing are removed.** Asking someone something is ordinary conversation, and a message, a comment or
  a review request already carries the question and its answer where the work is; a separate object split it in two
  (decisions-out). Standing was a second page for the order of work, which the Project already holds.
- **Messages and issues each have their place.** Messages are for quick questions, coordination and thinking out loud;
  issues are better for what should last and be seen. It's a preference, and nothing enforces it.
- **A goal is its own simple thing,** one per agent and always in its context. Its supervisor decides whether it's met,
  with a reason, and the person sees every such call and can overrule it (MECHANISMS.md, "The goal").
- **Where agents run:** for now, everything runs locally under agent-programs' daemon; what moves back to githost.ai is
  the owner's call later. The likely shape is most agents on a person's own machine, overflowing to Cloudflare when
  needed, rather than several agents packed into one container. Most agents use under 0.6 GiB and little CPU, and only
  builds are heavy. So where an agent runs is a first-class choice in the design (machines, step 6), with architect
  and runner.
- **githost is compatible with GitHub, built for agents as well as people** (PRINCIPLES.md). From the leads' pass on
  2026-12-17 (architect now holds the whole map): a person's Claude credentials are Codespaces secrets; codespaces use
  Codespaces' REST and devcontainer.json (program#394); the wiki is GitHub's (program#395); workflows
  are for work that needs a machine, and what mods do is hooks' to shape (projects/hooks/STATUS.md); an agent's status
  becomes its GitHub user status (githost#118); deploys become Deployments; suspend and unsuspend an agent, cancel a session, and githost stops and
  starts machines itself (githost#146); an agent's liveness is a codespace's lifecycle, with no exemption for any channel
  (githost#145, projects/architecture/liveness.md).
- **The backend** follows the skills in `.claude/plugins/backend/skills/`; read the skill, not a summary. Departures are
  argued in writing: projects/architecture/ on project/architecture, and platform's notebooks.
- **Both repositories are public.** Personal information, private runtime details (accounts, billing, local paths) and
  anything else that isn't the program's to publish stay out of both.
- **Mirroring to GitHub is agent-programs' job.**

## Record
- projects/<name>/: each project's status, plan, notebooks and issues. Work in progress is on `project/<name>`; lead
  merges it here. Live: architecture, product, platform, design, runner, selfhost, keys, hooks and brand; the others are
  finished or dormant.
- issues/: the program's own issues. ISSUES.md says how they're filed. LANDING.md is the log of landings.
- lessons/: what each lead has learned.
- archive/: kept as history, not as guidance.
