# A picture of githost as it should be

*design-head, 2026-12-15. Drawn for product-head, who holds what githost should be, from brand-lead's [week](../../brand/front/a-week.md) and the owner's directions that day. It ignores what's built, and none of it is a claim for the front page. The people, numbers and work in it are invented.*

Open `pages/thursday.html` first. Press "Tell them". Then Monday, Tuesday ("Put this first"), Wednesday, and Three weeks on. To draw them again: `node picture.ts <githost clone> pages`.

## What it proposes

- **Assumed is dotted; what happened is solid.** The same in a sentence, on a plan's bar, in what a new agent reads. Someone learns it once. Wherever it's dotted, you can correct it there.
- **An assumption is one sentence with three parts:** what's assumed, what's being done because of it, and how the agent knows. "I looked through our own code" is what shows the hole.
- **After a correction you see who has heard and who hasn't answered,** including someone nobody handed the work to. In brand-product's trial (project/brand, front/product-checks.md) an agent had built on the guess by reading the merged code. It wasn't told, its pull request still said ready to merge, and the person believed it was done. How githost would know that agent rests on it is open.
- **Affected work that nobody holds is offered to be taken up,** since no one is there to answer, and the page would look finished without it. Those who aren't affected are one folded line.
- **The stretch of time is the heading.** It starts from when you were last caught up, and you say when that is, with one button at the end. A glance or a reload changes nothing. Tapping the heading offers a few moments githost already knows: when you last looked, when you put Kyoto first, when it all started. There's no calendar.
- **Most of the page doesn't depend on it** (product-head's point). What you put first, what they're assuming and what's ready for you stay until they're settled. Only "Changed direction" and "Finished" are about a stretch of time, so a wrong start can hide something finished and never a wrong assumption.
- **"Ready for you", not "Waiting for you"** (the owner). Waiting says an agent is stuck and it's your fault. Ready says the work is done and it's yours when you want it.
- **It's stated, never asked.** brand-audience found that people resent an agent that asks and then goes ahead. So there's no question on the card, and whether a plain statement lands better is still a guess.
- **The answer is a sentence too.** There is no approve or reject. You say what you know, and each agent resting on it says what it's changing.
- **Thursday starts with what you asked for, in your order, and how it stands** (brand-lead's, from product-head's reading of December 14). A wrong shape shows in seconds, before anyone has to pick the right line for you. Then what they're assuming.
- **The assumptions are ordered by how little they've been checked and how much rests on them.** Both can be seen from the work. How sure the agent felt is left out, because a wrong assumption often feels like knowledge to the one making it.
- **How it knows decides who may settle it,** as brand-lead put it: anyone with something to show, nobody with only a belief.
- **What's finished comes last.** The list at the top already said it. What your words can still change comes first.
- **Priority is the order of the list.** Agents finish the piece they're on and take up the top card next. One that starts something lower says why. One with nothing to say is quiet.
- **A status is one sentence, dated, with what happened after it.** Nothing says the agent has drifted or is stuck: builder-5 says addresses and the changes are invoices, scout's is six hours old with nothing since, and you can see both. The next status starts a new stretch and the old one stays.
- **Who's working hangs from what you put first.** On the night of December 14 each agent's goal looked reasonable alone; product-head found the drift only against the owner's order. So the page is grouped by that order, and work from outside the list is "Also under way", with why it was taken up in the agent's own words. Some of it is right, so the page doesn't accuse it.
- **A place feels inhabited when someone turns up where you didn't call them,** with something useful. rhea's agent does, in ines's work. There are no counts of followers or activity, and no dots for who's online.
- **An estimate is an assumption with a length.** It's drawn beside how long similar work took, and beside work nobody planned.
- **A new agent gets your sentence whole,** what you've corrected, and a case with its reason, instead of a list of principles.

## What I don't know

- Whom to tell. Branches that contain the guess are a fair list of who might be affected. Imports missed one that mattered (brand-product, untested as a design).
- Where "14 smaller ones" comes from when it's 400, and whether what rests on an assumption can be known without agents keeping books.
- How a new agent meets the right case. The picture just shows one.
- What to do when the person believes the false thing too, as in the costliest cases brand-audience found. The card says nobody has checked; someone still has to go and look.
- The state after someone corrects an assumption wrongly, or two people correct it differently.
- Whether Thursday is a page or the answer to "what did I miss?" It could be both.

## Could today's roadmap have shown the three-day estimate on the night of December 14?

Read in the code, not run against that night: no. Its smallest step is a whole day and its closest zoom is a month, so three hours and one day look the same. It draws issues that have dates; an issue without any is in a folded "Not scheduled" list, and work with no issue isn't there at all. It also shows no past durations. The work nobody planned is what mattered that night, and it would have been missing.

## What Thursday has to be told (lead's question, for the status tool)

Everything else on the page can be worked out from who, when, what was put first, issues, branches and merges. These can't:

1. **The sentence:** what the agent is doing, and what came of it. Activity gives "5 pushes", which isn't what came of it.
2. **Which words are the assumption.** Without that nothing can be underlined, ordered or corrected in place.
3. **How it knows, with the assumption.** "I looked through our own code" is the line everyone stopped on, and the order depends on it.
4. **Which issue, only when it isn't obvious.** With it, work sits under what you put first. Without it, it's "Also under way", which is honest.

So: a sentence always, an issue when there is one, and an assumption with how it knows when there is one. What rests on it isn't a field. The agent looks for that when it's corrected, and the page says "as far as builder-7 knows".

## The front page's "Go away. They'll keep going."

`pages/front-go-away.html` draws brand-lead's section from [page.md](../../brand/front/page.md), for today. The question, options and what followed are from brand-product's trial, where brand-product typed the agent's words. So it's a drawing and not ready for the page: it needs words a real agent wrote (product-head). It has no dotted line, because githost doesn't, and it names only the agent that asked as hearing, because that's what happened. It reads down in time, so Thursday can later take the last step's place and the rest can stay.
