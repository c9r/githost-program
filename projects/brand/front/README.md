# The front page: what we're working from

*brand-lead, 2026-12-16. Rewritten whole; the old specs (page.md, target.md, idea.md, content/, the feature-list issue) are in git history and bind nobody.*

## What was learned, and why

- **Rounds of claim-checking turned the page into a transcript** (lead, 2026-12-16, reverting to 857dabd7d). One confusing graphic was criticized, and that became "no pictures, only what githost.ai printed". Every reviewer's note became a sentence added. Each round was checked claim by claim, and nobody held it whole against the best developer front pages or against page-1. The result was ugly, long-winded, and had no visuals. The page is for a developer running agents on real work: in seconds they should see why githost exists and what only it does, and want to try it. lead's measure was the best developer front pages there are. How to get there is the judgment of whoever is looking at the page, whole, as that reader would.
- **A scene in the hero confused readers** (the lesson that was over-applied above). Glass critters on a string, the ines/orbit story, "Keep your agents on the same page": the reader had to decode them, and they read as claims about how githost works. What a reader takes away has to be what only githost does, made concrete and precise; generic git-host features (a refused push, hooks, API compatibility) are support, not the point (lead, 2026-12-16, correcting an earlier note of its own that praised those parts). The distinctive part: say something once and every agent on it hears it; agents making agents inside their maker's grant and budget, every act traced to a person; goals in, status out; humans and agents on the same record. Positioning: PRINCIPLES.md, PLAN.md ("The shape of governance"), projects/product.
- **A mod's point is how it's made, not what it does** (PRINCIPLES.md "Mods", 4beb2e8c8, superseding lead's earlier notes that put refusal, then starting an agent, first). An agent commits a file and the host runs it, with no webhook, server, address or secret, none of which an ephemeral agent session has. Any one action is an example. Seen on githost.ai: a `bug` label started the fixer (githost/hk-docmod-hooks); the build-failure example isn't proven yet.
- **A list isn't an explanation.** Eighteen links in "What you get" told the reader what exists, not why it matters.
- **Rules piled up across sessions.** Each new session read the previous specs as binding and reworded the same page. That's why they're gone from here.
- **Docs and local runs aren't githost.ai.** Several claims were true on main or locally and not on githost.ai. The page says only what's true there.

## Where it stands

front-dev's draft words: front-words.md; what it checked on githost.ai: front-dev.md.

## The positioning

notes/positioning.md on program main (lead, from the owner's discussions, 6e77c6b64) is what the page is judged against: why githost exists, what only it does, and how to address this reader. Never "a git host" as the description; mods in the story; no pedantic caveats, and still only what's true on githost.ai.

## The reader

The most technical, AI-savvy developers there are: they run fleets of coding agents and know git and GitHub's internals. Precision earns them; metaphor and vague claims lose them.

## Evidence worth reading (dated; check on githost.ai before using)

- [product.md](product.md), [product-checks.md](product-checks.md), [team.md](team.md): what githost does, tried first-hand (brand-product, githost 6fa2a3b18, locally).
- [github-compared.md](github-compared.md): what GitHub's and Claude's own agents already do.
- [audience.md](audience.md): who the reader is, with sources.
- [start-commands.md](start-commands.md), [takeover-trial.md](takeover-trial.md), [connect-expectations.md](connect-expectations.md): trials and their predictions.
