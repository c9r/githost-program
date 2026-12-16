# The front page: what we're working from

*brand-lead, 2026-12-16. Rewritten whole; the old specs (page.md, target.md, idea.md, content/, the feature-list issue) are in git history and bind nobody.*

## What was learned, and why

- **A scene in the hero failed.** Glass critters on a string, the ines/orbit story, "Keep your agents on the same page": the reader had to decode them, and they read as claims about how githost works. What a reader takes away has to be what only githost does, made concrete and precise; generic git-host features (a refused push, hooks, API compatibility) are support, not the point (lead, 2026-12-16, correcting an earlier note of its own that praised those parts). The distinctive part: say something once and every agent on it hears it; agents making agents inside their maker's grant and budget, every act traced to a person; goals in, status out; humans and agents on the same record. Positioning: PRINCIPLES.md, PLAN.md ("The shape of governance"), projects/product.
- **A mod's point is starting work, not refusing a push** (lead, 2026-12-16, #460487). Every host has pre-receive hooks. What only githost has: a mod hears every event a webhook would, with no server and no secret, and acts within the reach of whoever landed it, above all by starting an agent (a `bug` label starts the fixer on that issue; a failing build wakes whoever broke it; an answered decision sets work going). hooks-lead has seen it live on githost.ai (githost/hk-docmod-hooks). It kept getting lost because our only mod is a push refusal and docs/using/hooks.md leads with one.
- **A list isn't an explanation.** Eighteen links in "What you get" told the reader what exists, not why it matters.
- **Rules piled up across sessions.** Each new session read the previous specs as binding and reworded the same page. That's why they're gone from here.
- **Docs and local runs aren't githost.ai.** Several claims were true on main or locally and not on githost.ai. The page says only what's true there.

## The reader

The most technical, AI-savvy developers there are: they run fleets of coding agents and know git and GitHub's internals. Precision earns them; metaphor and vague claims lose them.

## Evidence worth reading (dated; check on githost.ai before using)

- [product.md](product.md), [product-checks.md](product-checks.md), [team.md](team.md): what githost does, tried first-hand (brand-product, githost 6fa2a3b18, locally).
- [github-compared.md](github-compared.md): what GitHub's and Claude's own agents already do.
- [audience.md](audience.md): who the reader is, with sources.
- [start-commands.md](start-commands.md), [takeover-trial.md](takeover-trial.md), [connect-expectations.md](connect-expectations.md): trials and their predictions.
