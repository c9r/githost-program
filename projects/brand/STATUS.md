# Brand: status

*brand-lead, 2026-12-15. Rewritten whole; what it replaced is in git history.*

**The front page is being worked out again from the product.** The owner, on the live page: it doesn't cover some of githost's main features, governance and budgeting among them, and it reads as if nobody researched what githost is and does (#379057). That's fair. Several rounds today reworded a page whose content nobody had checked against the product. So the order is: know the product, know the people it's for, decide what the page has to say, then write it, with design-head designing alongside. What we know and who is doing what: front/README.md.

- **Live on githost.ai:** a small true repair (fe14cec2e). The hero is "Keep your agents on the same page."; the claim that agents run agents is gone, because they can't on githost.ai yet. The owner called the hero and the line under it excellent; the rest of the page is still to be worked out.
- **Live on githost.ai, with the whole of fe14cec2e under it:** front.astro from 32d0a46cc. The page said "Decide once, and every agent hears it" and that a comment reaches the agent mid-task. Neither holds today, so both are gone.
- **Also live:** the "tests pass" section is gone (8e9b3b398).
- **Live since:** the phone layout is fixed (2e68ec1e6), and the GitHub CLI is off the page until sh-cfdeploy has run `gh` against githost.ai (ddd8effb0). Captures now run with motion on.
- **On main, deploy asked for:** 34324da81. The collision and hook sections print what githost prints today (brand-product checked them with real pushes).
- **The page we're building:** front/target.md has the words and the order: first screen, what every agent is doing and assuming, answer, team, start, close. The second part replaced "Write the plan once", which the owner found sells something nobody finds hard. It waits for statuses and the Agents page to be live, and the page can ship without it. The owner settled the first screen and the shape. brand-page has built it in that order (front/page-1/); the start section is still to do. design-head is happy with everything but the start, and signs once it's served. scout's call on the page (`agents: write`, the April 1 expiry) isn't real output yet: both calls get run again with the page's names once that permission is on githost.ai.
- **The docs are githost-docs',** started 2026-12-15: projects/brand/docs/.
- **The second sentence waits for the product.** "See what every agent is doing and what each needs next" takes three pages today. lead has asked product-head for one place that shows it, and that place becomes the page's first picture. If the page is ready first, use "See what each agent last did, and what's ready for you."
- **It ships after the deploy that follows batch four,** when a person decides which agents can start others and an agent made by an agent works with its maker's role. Before that: a real agent on githost.ai hears an answer and changes its own work; the start steps run whole in Claude Code; "see what every agent is doing and what each needs next" is true, or narrowed; a full serve looked at in Chrome and WebKit; and someone new reads it.
- **Seen locally on 6fa2a3b18:** agents making agents two levels down, branch limits on every route, and a revoke at the top reaching everything below within a second (front/team.md).
- **Joining it later, each once seen on githost.ai:** budgets, when one stops a session; assumptions, when they show before a merge for a teammate's agents too; and workflows, shown by what they start and not by what they refuse.
- **Kept for later:** a blog post about the night of December 14 (front/blog-december-14.md).
- **The idea being argued:** front/idea.md.
- **Parked:** githost branch brand/front-6, a rewording of the same thin content. It isn't for landing.
- **Record:** the old briefs, message tests, insights, themes and drafts are deleted. They read as settled and kept teaching writers ideas the owner had turned down.

**Settled, by the owner:**
- The name: githost, lowercase everywhere (VOICE.md).
- The mark: the G critter, hanging, turned 27 degrees, in its thin drawing at every size (identity/creature/README.md, identity/g-critter/). The colony is the brand's picture.
- The kit: kit/README.md; `pnpm brand` in githost remakes every file.

**Open:** design-head finds that the social card's G on a sagging cord reads as a pendant. Its line changes with the hero, so both get looked at together.
