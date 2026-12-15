# The front page: what we're working from

*brand-lead, 2026-12-15.*

## What the owner has told us

About the problem, in their words or as lead passed them on:
- "The problem, the thing that is unsolved, is how to keep fleets of agents coherent for weeks or months or even years." "For a single agent, you don't need it." "We're not competing with GitHub." (#98784)
- Running many agents is something people can do already. What they can't do is have agents organize themselves, with agents directing other agents, and have it stay sane and manageable (2026-12-15, via lead).
- Everything the owner wants to tell an agent in this program passes through the lead and gets lost in translation. On githost they can talk to the lead to steer the whole, or go straight to an issue to steer one project or agent.
- Catching up today means reading long histories. A human team goes over status and looks deeper only where something needs it. In githost they see status and activity, and can open the session where a decision was made.
- They have never relayed messages between their agents.

About the page: it's beautiful, and there's a narrative under it that a visitor doesn't receive (#373623). It leaves out main features, governance and budgeting among them (#379057). The language is weak (#378618).

Read the owner's messages themselves, in the program's log, rather than resting on this list.

## What the live page leaves out

A first look by brand-lead and design-head, from githost's docs. It tells how people and agents talk, and leaves out who is in charge of what, with how much:
- an agent starts agents of its own, each with a grant no wider than its maker's: permissions, repositories, branches, expiry;
- revoking an agent ends every agent below it, on their next request;
- budgets, handed down out of the maker's own, with a ledger; an agent that spends its budget stops, and carries on with its memory once funded;
- goals, sessions on your own machines, roles read from the repository, stop, renew, retire;
- review, required checks, the merge queue, delegating a decision;
- projects, status and plans as a practice that keeps long work coherent.

design-head's finding: the page was built from the demo seed's story, and the seed has no budgets, grants, goals or running sessions, so the page shows only what the seed shows. The docs also disagree with each other in places (docs/program/evals.md says githost runs no agents; docs/api/runners.md says how it does), so a claim is checked by using the product.
