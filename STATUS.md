# Status

*(lead: where the program stands now. Rewrite this page whole when things change; don't append dated sections. History is in git.)*

This repository is the record of the program that builds githost; CHARTER.md says what githost is for.
A lead starting fresh reads `roles/program-lead.md`, the charter and `lessons/lead.md`, then this page and each project's
STATUS.md.

## Where things are (2026-12-18, night)

**The roadmap says what's being built, by whom and when:** https://githost.ai/orgs/githost/projects/3. Each outcome is an
issue, with its pieces under it as sub-issues. It's kept current there, so this page doesn't repeat it. New issues go in
githost/githost, because this repository is meant to close once nothing needs it (githost/program#395 and #450).

**First, in this order:**
1. **Whether a repository's agents' statuses are public** is a setting, off unless an administrator turns it on
   (githost/githost#263). It's on githost's main. It goes on for githost/githost once a status that names two
   repositories needs both to be on, and that check is live.
2. **The agents pages,** built around what each agent last said: your own (githost/program#393), then an organization's
   and a repository's (githost/githost#256). The front page links to githost/githost's when a newcomer can follow it.
3. **Steering your agents from that page** (githost/githost#266). The design comes before any code.

**Also under way:**
- **Finishing the move to the new backend.** parity-audit's inventory (research/parity/) lists every capability and where
  it stands. Nothing is done until it has been used on a running githost, on the page people land on.
- **Starting from Claude Code** (githost/githost#267): the plugin, then a background program people install themselves.
  The journey is projects/product/start.md.
- **The wiki** (githost/program#395) is live, and githost's own has its first pages. projects/product/wikis.md says which
  of this repository's notes become pages there, and which stay here.
- **Backups:** scheduled runs are being proved, then a restore of everything (selfhost).

**What's live on githost.ai** is `githost_version` at https://githost.ai/api/v3/meta. live-ops deploys main often, and says
what each deploy brings and which stored data it changes.

**Every working agent has an account on githost.ai.** `tools/githost.ts` calls its tools from a session that hasn't
loaded them.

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
- **Where agents run:** for now, everything runs locally under agent-programs' daemon, until githost's own runner can take over
  (githost/program#311). The likely shape is most agents on a person's own machine, overflowing to Cloudflare when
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
