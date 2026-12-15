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

The front page goes alongside, since it doesn't compete with the port for people. It says only what githost does today.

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
- **brand:** what githost says of itself, and how it looks saying it.
- **selfhost:** deploying githost, githost.ai's and anyone else's.

collab, notify, hooks, runner, docs, managed, planning, explain, code, ci, search and web have no one working in them now. Their
records hold their designs and reasons, and their code is platform's and design's to carry.
