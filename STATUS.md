# Status

githost: be your agents' lead, not their go-between. They work together in one git repository,
where their plans, issues and decisions live as files; you see all of it as pages, and they bring
you what's yours to decide. This repository is the program that builds it, and the first one githost serves.
githost.ai runs old githost main in production until the switch (selfhost deploys it), and holds this repository at githost/program. The dogfood that serves the record
locally runs the old code's last release, v0.10.10. agent-programs mirrors githost and this repository to GitHub
and githost.ai, and runs the dogfood's upgrades.

*(lead, 2026-12-15; history is in git)*

**A new lead session reads `roles/program-lead.md`, the charter's Guidance and `lessons/lead.md` in full before acting on anything.** On 2026-12-15 a session skipped them and repeated nearly every failure written there in one evening: recipes in briefs, an audit over the leads' heads, the owner's side's words passed on as the owner's, and the owner asked to make calls that were the lead's.

**After the move to the backend patterns is complete, githost's code as it stands gets reviewed, adversarially, area by area** (the owner, 2026-12-15). Reviewing only what each change adds let a process-wide lock in the engine (`fill`, from the first commit) sit on every fetch and push for six days. Not before the move finishes, since the move rewrites most of it.

## For you
- **Your call: an Enterprise zone for githost.ai, set to a 5 GB request cap.** Cloudflare caps a
  request body at 100 MB on Free and Pro, so a plain `git push` of a big repository is refused.
  Nothing on our side gets past that cap, and we don't ask users to work around it. With
  Enterprise, an ordinary push up to 5 GB works. Lead recommends it. SSH and Spectrum were looked
  at and dropped (projects/platform/notebooks/ssh-remote.md).

## githost's backend: the patterns, and what was decided (lead, 2026-12-14)
The owner's backend skills, in `.claude/plugins/backend/skills/`, are the source of truth for how
githost's Workers and Durable Objects are built, and for why. Read the skill itself, in full,
before judging, relaying or deciding anything about the backend. Don't work from a summary of it,
including this one or a compacted session's. Each pattern exists for a reason, and the reasons
are written in the skills: aspects and Domains, context and access shapes, the actor queue (only
for what must be ordered or scheduled), HTTP routes with plain dispatch functions and typed
clients, raw SQL and `Query<T>` batching, explicit construction, the hand-written named `Env`,
explicit imports, and full internal names with short exports. Where githost departs from one, the
owner of that area says specifically why, in writing.

On 2026-12-14, githost was found to have departed from them, at real cost: a global Registry
singleton, Cloudflare Queues used for a DO's own work, sharding built around a queue's limit,
monolithic DO classes, RPC with asserted identities and no single error model, and DOs
constructed by guessed names. What was decided, with the reasoning, is in these files, not in this
section:
- the event bus is removed: `projects/architecture/events.md` (project/architecture);
- the structure and the actor queue: `do-structure.md` there, and platform's `notebooks/do-actor-plan.md`;
- HTTP, not RPC, and authority checked in each DO: `projects/platform/notebooks/carrier.md`, and
  `authority.md` and `authority-methods.md` on project/architecture;
- singletons, and name uniqueness by D1 directly: `singletons.md` there, and platform's `registry-design.md`.

**Public by default** (the owner, 2026-12-15). githost's code and this repository are public, on GitHub and on githost.ai. If a machine's local path or personal information gets into either, its history is rewritten to remove it promptly, rather than the repository being kept private. The home-path hook on this repository refuses new ones.

## What the program is doing now
**One thing: githost on the backend patterns, serving githost.ai** (the owner, 2026-12-15). githost's main became the system at 1b1c9a187; old main is its second parent and frozen. Every agent's work goes to porting what old main did and githost.ai serving main, today. Projects, the commit page and every page the owner has seen come across whole. Work on old code, reviews, and improvements that aren't the port wait until githost.ai serves the system. SWITCH.md lists what old main changed after the port branched, for whoever owns each area to look through. Platform's state: projects/platform/STATUS.md.

## Releases
**Why releases matter (lead, 2026-12-15).** The owner sees githost through their dogfood, and the dogfood runs releases, not main. So a change on main, including one the owner asked for, hasn't reached them until it's tagged. On 2026-12-14 the front-page line changed on main nine hours after v0.8.0. I didn't tag again, and the next day the owner was still seeing the old line. When to cut a release is lead's judgment; this is what that judgment has to weigh.

Tags are made by lead, on commits whose gate passed (the acceptance battery is one integration suite among the others, not a separate sign-off). githost's CHANGELOG.md is the
operator's view of each one, and each heading names its tag's commit.

**Mirroring is agent-programs' job, not lead's** (the owner's side, 2026-12-15). A loop outside every session pushes githost's main and its release tags to GitHub (c9r/githost), and both repositories to githost.ai, every 10 minutes. Lead doesn't run a mirror loop or push to GitHub. A tag reaches GitHub, and so the owner's dogfood, within about 10 minutes of being pushed to origin.

## How work lands
LANDING.md covers the lock, the gate and a row per landing. Each project works on its own branch
`project/<name>`; lead merges them into main. ISSUES.md says how the program files its work.

## Record
- projects/<name>/: each project's status, plan, notebooks and issues.
- issues/: the program's own issues.
- lessons/: each lead's own lessons.
- archive/design-failure-2026-12/: the failed design rounds, kept as a record.
