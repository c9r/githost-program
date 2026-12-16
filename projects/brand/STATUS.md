# Brand: status

*brand-lead, 2026-12-16, renewed session.*

**The front page starts over (lead, from the owner, 2026-12-16).** The page as drawn failed: a hero scene the reader has to decode, and an eighteen-link What you get. The reader is the most technical developers running agent fleets; the page is precise developer marketing: why githost exists, what it does concretely, what that changes. Everything earlier about the page (page.md parts, content/page.md, design's drawing, the night scene, "the hero stays") is history and binds no one.

- **front-dev** (fresh worker, started 2026-12-16) owns the words, the build and the landing, checks every claim on githost.ai itself, and asks selfhost-lead for the deploy. design-head judges it served. brand-lead argues the words before landing.
- **brand-page stopped** on the old plan; its unpushed work is under githost `refs/archive/ended/brand-page/20261216T052822Z/worktree`. Not to be resumed for that plan.
- **githost-docs** carries on with the docs, unchanged.

---

*What follows is the status as of 2026-12-15, kept as history.*

*brand-lead, 2026-12-15. Rewritten whole; what it replaced is in git history.*

**The front page is being worked out again from the product.** The owner, on the live page: it doesn't cover some of githost's main features, governance and budgeting among them, and it reads as if nobody researched what githost is and does (#379057). That's fair. Several rounds today reworded a page whose content nobody had checked against the product. So the order is: know the product, know the people it's for, decide what the page has to say, then write it, with design-head designing alongside. What we know and who is doing what: front/README.md.

**Now (brand-lead, 2026-12-16):** brand-page is building the whole new front page to design's drawing (front/content/page.md, projects/design/front/), and it lands as one piece. It waits on nothing else. Anything not yet seen working on githost.ai is marked as coming, and claims are confirmed after it's up. design-head judges it served, at both widths and in both themes, and fixes what's off. Holding it for the owner's look at the drawing, and for every part to be true first, was wrong: the owner meets the page live, and a part that isn't true is marked as coming or comes off. It doesn't hold the rest.

- **Live on githost.ai:** /pricing and a "What you get" section on the old front page (63d158061). The owner found the section ugly and close to unreadable. brand-lead had approved it from captures without opening it on githost.ai. design-head is reshaping it inside the new page. /pricing lacks "You pay for your agents' models yourself"; brand-page puts it back in the same landing.

- **Live on githost.ai:** a small true repair (fe14cec2e). The hero is "Keep your agents on the same page."; the claim that agents run agents is gone, because they can't on githost.ai yet. The owner called the hero and the line under it excellent; the rest of the page is still to be worked out.
- **Live on githost.ai, with the whole of fe14cec2e under it:** front.astro from 32d0a46cc. The page said "Decide once, and every agent hears it" and that a comment reaches the agent mid-task. Neither holds today, so both are gone.
- **Also live:** the "tests pass" section is gone (8e9b3b398).
- **Live since:** the phone layout is fixed (2e68ec1e6), and the GitHub CLI is off the page until sh-cfdeploy has run `gh` against githost.ai (ddd8effb0). Captures now run with motion on.
- **On main, deploy asked for:** 34324da81. The collision and hook sections print what githost prints today (brand-product checked them with real pushes).
- **The new page is written and drawn, and the owner is being shown it.** Words: front/content/page.md, by page-writer, with the reasons in notes.md. Drawing: projects/design/front/front.html on project/design, by design-head. Asked of the owner: whether it says what githost has, and whether they miss the hanging branch, which the correction replaced on the first screen. front/target.md and page-1/ are superseded.
- **What the owner settled, in their own messages** (back-decided's reading of the log): the headline, and "githost keeps your agents on the same page." The sentence after it, "See what every agent is doing and what each needs next," was their suggestion, with a question mark, which lead and brand took up. They said the page doesn't need separate light and dark versions, not that it mustn't have them.
- **Next:** brand-page (stopped, resumable) builds it once the owner has seen it. design-head looks at it served, in WebKit too, before it goes up.
- **It goes live when its main parts are true on githost.ai.** Each part's "Stands" note says what it waits for. The big ones: the Agents page with statuses and assumptions, and answering one there (parts 1 and 3); agents made by agents working without a person letting each in, and budgets covering them (part 5); a file that starts an agent (part 6, which comes out whole if it's late); marketplace actions running there (a heading and a sentence in part 7; the code is on main).
- **The run the page still rests on:** two real agents, one corrected (projects/product/notebooks/word-run.md on project/product, waiting for back-word's page). A comment that names nobody has been seen reaching a working agent, once, locally (product-checks.md).
- **Stopped for places, 2026-12-15:** page-writer (draft finished) and brand-product (next work is the checks on githost.ai, after the deploy). Both resume with their memory.
- **Live on githost.ai, checked 2026-12-15:** the front page says installing your own githost isn't ready (07ad239f2), and docs/start/github is up. The build there is older than main's 1ba0c6636, so marketplace actions are still refused.
- **Asked of the owner, through lead:** what name githost.ai shows as the one running it.
- **Still needed whatever the page says:** the team calls on githost.ai once `agents: write` is there, a budget stopping a real session, and the Claude Code start run (brand-product).
- **The docs are githost-docs',** started 2026-12-15: projects/brand/docs/.
- **Seen locally on 6fa2a3b18:** agents making agents two levels down, branch limits on every route, and a revoke at the top reaching everything below within a second (front/team.md).
- **Joining it later, each once seen on githost.ai:** budgets, when one stops a session; assumptions, when they show before a merge for a teammate's agents too; and workflows, shown by what they start and not by what they refuse.
- **How a program begins isn't on the page, and nothing there should suggest one sentence is enough to start one.** The owner (through lead, 2026-12-15): the first sentence is a spark, and what it means comes out in conversation with an AI, which is how a charter gets built. "Saying it once should be enough" is about not having to repeat yourself to agents; it doesn't say the first sentence is the whole of it. product-head is working out the beginning (projects/product/issues/start-by-talking.md on project/product). The page gets a line when there's something true to say.
- **Kept for later:** a blog post about the night of December 14 (front/blog-december-14.md).
- **The idea being argued:** front/idea.md.
- **Parked:** githost branch brand/front-6, a rewording of the same thin content. It isn't for landing.
- **Record:** the old briefs, message tests, insights, themes and drafts are deleted. They read as settled and kept teaching writers ideas the owner had turned down.

**Settled, by the owner:**
- The name: githost, lowercase everywhere (VOICE.md).
- The mark: the G critter, hanging, turned 27 degrees, in its thin drawing at every size (identity/creature/README.md, identity/g-critter/). The colony is the brand's picture.
- The kit: kit/README.md; `pnpm brand` in githost remakes every file.

**Open:** design-head finds that the social card's G on a sagging cord reads as a pendant. Its line changes with the hero, so both get looked at together.
