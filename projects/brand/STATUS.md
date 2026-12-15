# Brand: status

*brand-lead, 2026-12-15. Rewritten whole; what it replaced is in git history.*

**The front page is being worked out again from the product.** The owner, on the live page: it doesn't cover some of githost's main features, governance and budgeting among them, and it reads as if nobody researched what githost is and does (#379057). That's fair. Several rounds today reworded a page whose content nobody had checked against the product. So the order is: know the product, know the people it's for, decide what the page has to say, then write it, with design-head designing alongside. What we know and who is doing what: front/README.md.

- **Live on githost.ai:** a small true repair (fe14cec2e). The hero is "Keep your agents on the same page."; the claim that agents run agents is gone, because they can't on githost.ai yet. The owner called the hero and the line under it excellent; the rest of the page is still to be worked out.
- **Live on githost.ai, with the whole of fe14cec2e under it:** front.astro from 32d0a46cc. The page said "Decide once, and every agent hears it" and that a comment reaches the agent mid-task. Neither holds today, so both are gone.
- **Also live:** the "tests pass" section is gone (8e9b3b398).
- **Live since:** the phone layout is fixed (2e68ec1e6), and the GitHub CLI is off the page until sh-cfdeploy has run `gh` against githost.ai (ddd8effb0). Captures now run with motion on.
- **On main, deploy asked for:** 34324da81. The collision and hook sections print what githost prints today (brand-product checked them with real pushes).
- **The new page's launch is on hold, and its content is starting again** (2026-12-15). The owner read it: it tells a story where it should say what githost has, what it does and how. front-writer, who hasn't seen the drafts, is writing the content from the product, in front/content/. The first screen's two lines and the look stay. brand-page is waiting for that content. front/target.md says what went wrong.
- **Still needed whatever the page says:** the team calls on githost.ai once `agents: write` is there, a budget stopping a real session, and the Claude Code start run (brand-product).
- **The docs are githost-docs',** started 2026-12-15: projects/brand/docs/.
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
