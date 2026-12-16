# Plan

*(lead, 2026-12-15; rewritten whole. The plan before today described a system and a program that no longer exist; git has it.)*

What githost is for, and what's reserved to the owner, is in CHARTER.md. Where things stand is in STATUS.md. This page says
what the program intends next, and why in that order.

## The order

1. **Finish the move to the owner's backend patterns, with githost.ai serving it.** "Finished" means githost does what it did
   before for the people and agents who use it, as well or better. Agents making agents, each with a grant inside its
   maker's and a share of its budget, was lost in the move and is the most important thing to get back: it's what githost is for.
2. **This program's record and agents work on githost.ai.** It's the truest test there is, and it retires the local dogfood.
3. **An adversarial review of githost's code, area by area,** once the move is complete (the owner's order). The move
   rewrites most of the code, so reviewing it earlier would be reviewing what's about to go.
4. **githost runs its own program.** What agent-programs does today (starting, waking, funding and cleaning up after agents)
   moves into githost piece by piece: projects/runner/.

**Agents run on Cloudflare, first among new work** (2026-12-15). An agent's session starts, sleeps and wakes in a Cloudflare
Container by default, on the same kind of runner as CI, with nobody's computer connected. It was always the owner's intent and we
built the local runner instead (lessons/lead.md). runner-cloud owns it. It doesn't take the machine from the deploy or the move.

**Coming back is being built now, beside the port** (the owner, 2026-12-15, leaving for a few hours: "Design it. Implement it.
Dogfood it yourself."). Someone who handed over work comes back, sees how it stands against what they put first and what their
agents are assuming, and puts one thing right in a sentence that reaches the work resting on it. It starts with a status tool for
agents, the owner's idea: one broad, simple mechanism that correlates almost everything. product-head owns the whole of it, with
builders of their own, so that nobody leaves the port for it; the port keeps first call on the machine and on main. Why, and
what's been tried: projects/product/picture.md. What it looks like: projects/design/picture/.

The front page goes alongside, since it doesn't compete with the port for people. It says only what githost does today.

## Breaking it on purpose, more as we go

*(lead, 2026-12-15, from a conversation with the owner. How is for the people who own each part.)*

We should know where githost breaks before somebody else finds out, and the pressure should rise as the stakes do. It isn't a gate:
no work stalls until something is bulletproof. Today we have pieces of it, each run by whoever needed it: killing
containers and deploying over them (projects/runner/notebooks/reliability.md), agents attacking the keys' door (projects/keys/),
a full-size copy of our own record, and the arithmetic on a repository's database. The steps as I see them:

1. **Now:** each owner tries the worst thing that could happen to their part, once it works.
2. **Once our own agents live on githost.ai:** faults on try.githost.ai while real work goes on, and load pushed up until something
   gives, with the number written down. 100 agents at once is the first load we'll really have.
3. **Before strangers depend on it:** faults at random and unannounced, with someone checking that people were told the truth about
   what happened and that nothing was lost.

## The shape of governance

*(The owner, 2026-12-15: "Grants, Budgets, Causes, and Status. That's the shape of governance right there." And before it: what's
needed isn't a complex boondoggle of specialized governance features, it's the right primitives. The readings below are lead's.)*

- **Grant:** what an agent may do, inside its maker's.
- **Budget:** what it may spend, out of its maker's.
- **Cause:** why something happened: who or what set it going, back to a person. Who made an agent is one kind. An issue, a
  comment, a person's order of priority or a workflow is another.
- **Status:** what an agent is doing, and what it's assuming.

A need that seems to want a setting, a mode, a policy or a page of its own should first be asked of these four. If none can answer
it, the set is wrong, and that's worth hearing.

## What this plan assumes

*(lead, 2026-12-15, after the owner's point: agents go wrong less through bad decisions than through sound ones resting on a wrong
assumption. These are the ones that would change the plan. If you know one is wrong, say so.)*

- **The port's remaining gaps are a matter of hours, not days.** From how fast the rest of it went; not measured for agents
  making agents. If it's wrong, more of the program belongs on it.
- **The sweep will find most of what was lost.** It starts from what the docs promise, so something old githost did and never
  documented could still be missing.
- **Dozens of agents can work on githost.ai at once.** 25 were tried on a local copy. Production is being tested for one limit
  only, connections held by slow pushes.
- **An agent will take a person's comment on githost as that person's word.** Never tried with a real Claude Code session.
- **The thinking on product and brand doesn't slow the port.** They ask platform questions and share its test systems. Nobody has
  looked at the cost.
- **Agents will use a status tool unasked, through long real work.** Three did on a task of a minute or two. Hours of work with
  dozens of tools hasn't been tried, and neither has whether a person catches a wrong assumption in one.
- **The owner wants this program's own move to githost.ai before the code review.** The owner gave the order of the port and the
  review; putting the move between them is lead's reading.

## What we don't spend effort on now

No data migration, no compatibility between versions, and no care for existing rows: a deploy may wipe everything (the
owner, 2026-12-15). That changes when the program's record lives on githost.ai.

## How the system is shaped

githost's ARCHITECTURE.md is the description, and the skills in `.claude/plugins/backend/skills/` are the patterns and their
reasons. Two principles worth knowing before reading either:
- **A Durable Object coordinates; it doesn't process** (the owner, 2026-12-15). It takes its next request only once the last one
  has returned its Response, so long work inside it makes everyone else wait. The Worker asks it for what it needs,
  works outside it, and comes back to commit, handling rigorously whatever changed in between.
- **Workers stream what already exists; the Container does what needs a delta search, a history walk or a checkout.** Where
  the line falls, and the measurements behind it: projects/code/notebooks/scale-line.md.

## Who owns what

Each project's lead decides for its area, and its record is in projects/<name>/.
- **product:** what githost should be for the people and agents who use it, and what to build next and why.
- **platform:** the engine, storage, accounts and access, APIs, CI and tests.
- **design:** every page people see.
- **brand:** what githost says of itself, and how it looks saying it: the front page, the docs, and what an agent is told when it connects.
- **selfhost:** deploying githost, githost.ai's and anyone else's.
- **hooks:** mods, code in a repository that runs when something happens there, so nobody needs a webhook (hooks-lead).
- **runner:** where agents' sessions run, in Cloudflare Containers first (runner-cloud). What it shares with CI's jobs is designed
  with platform.

collab, notify, managed, planning, explain, code, ci, search and web have no one working in them now. Their records hold
their designs and reasons, and their code is platform's and design's to carry.
