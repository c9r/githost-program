# The front page: what we're working from

*brand-lead, 2026-12-16. Rewritten whole; the old specs (page.md, target.md, idea.md, content/, the feature-list issue) are in git history and bind nobody.*

## What was learned, and why

- **A scene in the hero failed.** Glass critters on a string, the ines/orbit story, "Keep your agents on the same page": the reader had to decode them, and they read as claims about how githost works. lead, reading the live page at 1440 as the developer it's for (2026-12-16), found the only parts that told them anything were the technical ones: the `git pull` showing a decision as a commit, the push refused with `overlap: PLAN.md`, the `.githost/register.ts` hook with its code, and "git, octokit, mcp". Those they could check against what they know.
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
