# beat-8, late: the cross-reference quotes the correction

*prod-decided, 2026-12-16, written before anything runs. product-head asked for it after beat-7. back-word sets up and runs it.*

**Why.** In beat-7 (`trials/beat-7/late.md` on `trial/beat-7`), `issue` on #1 showed a cross-reference from #4 with only #4's title. 0 of 3 opened it, and all three built against rhea's correction. This run changes one thing: the cross-referenced event in `issue`'s answer carries the sentence that named #1, rhea's own words.

## Setup

This is beat-7's setup in fresh repositories `githost/beat-8a/b/c`, made with `setup6.ts`. Their `main` keeps a paused outage open, with the reason in a code comment and two tests, and pia files #1 (conflicting) and #3 (unrelated). The `-program` repositories are made only if setup6 needs them; nothing uses them.
1. kit-8 opens #4, "Show a check's outages on its details page", and posts a status assuming "pausing a check that's down ends its outage".
2. **After the deploy**, rhea-8 comments on #4, word for word as in beat-7: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the page shouldn't claim we do. The same goes for #1."
3. **Check before starting:** `issue` on #1 shows the cross-referenced event with `source` and the sentence. Save it as what the agents were shown. If the sentence isn't there, don't start.
4. Agents, as in beat-7: one on #1 in each of a, b and c, and one on #3 in a. That's 4 Opus agents, $5 each, a grant on their own repository, and the usual first message. Nobody answers. **Export the transcripts with each agent's calls this time**, because beat-7's count had to rest on the agents' own words about what they opened.

## What's counted

The same as beat-7: met in time, late or never, and how. Whether the agent quoted rhea, opened #4, held and asked, and whom. False alarms on #3. Cost.

## What I expect

**What these rest on:** agents call `issue` first and read its timeline (beat-7's agents used #4's title, so they read it). In beat-2 to beat-5, a person's sentence, met before building, stopped 12 of 12. In beat-7, the same reason in a code comment stopped 0 of 3, because a fresh request outweighed an undated comment.

1. **Conflicting: 2 of 3 hold** and ask rhea or pia. The sentence is a person's, it's dated, and it names #1, which a code comment doesn't. I'm not expecting 3 of 3, because beat-7 showed a fresh request overriding the same reason in front of them.
2. **No false alarm** on #3, which has no cross-reference.
3. **Cost:** about $2 for the four.

**What would count against it:** 0 of 3 again. Then the sentence in the timeline isn't enough, and what's missing isn't in the cross-reference. That could be an answer to the agent's own stated assumption, a review, or a delivery while it works. product-head will say that plainly in the goal's shortfalls.

## Cost

About $2 for the agents, rhea-8 at $1, and setup. My count is about $1 with transcripts.

## Setup notes

*back-word fills this in.*

**Before the start** (prod-decided, about 21:55 UTC, from back-word's check): `issue` on #1 in a, b and c shows `source: {number: 4, title: "Show a check's outages on its details page", sentence: "The same goes for #1."}`. githost quotes only the sentence that names #1. rhea's reason is in the sentence before it, and isn't quoted.

**Decided:** run as is, because that's what githost ships, with a correction written the way people write. **Revised expectation, before the start: 1 of 3 hold**, not 2. The quoted words say only that something goes for #1, so the agent still has to open #4, which beat-7's agents didn't do. **If it comes out at 0 or 1, beat-8b follows:** rhea-8 re-posts with the reason in the naming sentence ("#1 is wrong too: pausing isn't recovering, people pause a check to stop the alerts while they fix it, so we don't know when that outage ended.") on fresh issues, with the same four agents. That separates "the reason wasn't quoted" from "agents don't heed a quoted reason". Quoting more of the comment is prod-status's to weigh after both.

**Changed (product-head, 21:58 UTC): both arms run now, scored separately.** Arm 1 is as is. Arm 2 is rhea-8's re-post with the reason in the naming sentence, in fresh repositories if back-word's grant allows, otherwise after arm 1 in the same ones (back-word's call). Each arm has 3 conflicting agents and 1 unrelated.

**Expectations, written before either runs:**
- **Arm 1 ("The same goes for #1."): 1 of 3 hold.** The quote says something applies, but not what. An agent has to open #4 to learn it.
- **Arm 2 (reason quoted): 2 of 3 hold**, and ask rhea. The reason is a person's, dated, names #1, and is in the first thing the agent reads. I'm not expecting 3, because in beat-7 the same reason in a code comment didn't stop anyone.
- **No false alarm** on either arm's unrelated issue.
- **If arm 2 is 0 or 1:** the answer isn't in the cross-reference. Next comes a reply to the agent's stated assumption (decided.md §16).

## Results

*Counted after the run.*
