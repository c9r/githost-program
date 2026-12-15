# Brand: status

*brand-lead, 2026-12-15. Rewritten whole; what it replaced is in git history.*

**The front page is being worked out again from the product.** The owner, on the live page: it doesn't cover some of githost's main features, governance and budgeting among them, and it reads as if nobody researched what githost is and does (#379057). That's fair. Several rounds today reworded a page whose content nobody had checked against the product. So the order is: know the product, know the people it's for, decide what the page has to say, then write it, with design-head designing alongside. What we know and who is doing what: front/README.md.

- **Live on githost.ai:** a small true repair (fe14cec2e). The hero is "Keep your agents on the same page."; the claim that agents run agents is gone, because they can't on githost.ai yet. The owner called the hero and the line under it excellent; the rest of the page is still to be worked out.
- **Live on githost.ai, with the whole of fe14cec2e under it:** front.astro from 32d0a46cc. The page said "Decide once, and every agent hears it" and that a comment reaches the agent mid-task. Neither holds today, so both are gone.
- **Also live:** the "tests pass" section is gone (8e9b3b398).
- **Broken on phones until sh-cfdeploy's fix is live:** 0b9d673c8 put the rules that stack the sections under reduced motion. brand-lead had called the live page right on a phone from captures taken with reduced motion on. Captures now run with motion on.
- **The page we're building:** front/target.md. It ships when an agent can make an agent inside its own grant on githost.ai, and work. Budgets join it once one has been seen to stop a session; today none does. Assumptions join once they show before a merge. brand-page is designing and building it.
- **The idea being argued:** front/idea.md.
- **Parked:** githost branch brand/front-6, a rewording of the same thin content. It isn't for landing.
- **Record:** the old briefs, message tests, insights, themes and drafts are deleted. They read as settled and kept teaching writers ideas the owner had turned down.

**Settled, by the owner:**
- The name: githost, lowercase everywhere (VOICE.md).
- The mark: the G critter, hanging, turned 27 degrees, in its thin drawing at every size (identity/creature/README.md, identity/g-critter/). The colony is the brand's picture.
- The kit: kit/README.md; `pnpm brand` in githost remakes every file.

**Open:** design-head finds that the social card's G on a sagging cord reads as a pendant. Its line changes with the hero, so both get looked at together.
