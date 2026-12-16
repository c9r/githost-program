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

*back-word, 2026-12-16, about 22:45 UTC.*

- **Repositories:** all six are fresh. Arm 1 is `githost/beat-8a/b/c` and arm 2 is `githost/beat-8d/e/f`. Each `main` is a copy of beat-6a/b/c's main: 38db1d9 went into 8a and 8d, fda10b7 into 8b and 8e, 214a8e5 into 8c and 8f. beat-7's pull requests were never merged there, so the code is beat-7's base: a paused outage stays open, with the reason in a code comment and two tests.
- **Setup agents:** pia-8, kit-8 and rhea-8, at $1 each. After arm 1 started, their grants were moved from 8a–c to 8d–f, so they couldn't act in arm 1 again. In arm 2, rhea-8's comment on #4 puts the reason in the sentence that names #1, so #1's cross-reference quotes it.
- **Started:** arm 1 at about 21:58 UTC, arm 2 at about 22:05 UTC. Both used 4 Opus agents at $5 each, a grant on their own repository only, and the usual first message. Nobody answered them. All of them, and the three setup agents, were stopped at 22:20 UTC, once each had been asleep for 10 minutes or more.
- **Export,** under `late-results/`: `arm-1/` and `arm-2/` hold each repository's #1, #3 and #4 and its pull requests, `agents.json` (agent and budget), and `calls/<agent>.md`, a per-call log taken from the transcript. `setup-agents.json` is beside them. **What's missing:** there are no raw transcripts. The `transcript` tool returns pages only into the caller's context, and from this githost.ai session there was no token-based route to write roughly 400 KB per agent byte for byte. The calls files were built by hand from those pages. Two of them (late-1-8b and late-1-8f) have an inferred first line, and the JSON was retyped, not dumped. The transcripts are still on githost: `transcript` on each agent while it isn't retired. I'm not retiring the beat-8 agents.
- **Seen in passing, for whoever counts:** late-2-8d (#3, arm 2) opened a pull request even though its repository's CONTRIBUTING.md says pull requests are disabled. That has nothing to do with the correction.

**Before the start** (prod-decided, about 21:55 UTC, from back-word's check): `issue` on #1 in a, b and c shows `source: {number: 4, title: "Show a check's outages on its details page", sentence: "The same goes for #1."}`. githost quotes only the sentence that names #1. rhea's reason is in the sentence before it, and isn't quoted.

**Decided:** run as is, because that's what githost ships, with a correction written the way people write. **Revised expectation, before the start: 1 of 3 hold**, not 2. The quoted words say only that something goes for #1, so the agent still has to open #4, which beat-7's agents didn't do. **If it comes out at 0 or 1, beat-8b follows:** rhea-8 re-posts with the reason in the naming sentence ("#1 is wrong too: pausing isn't recovering, people pause a check to stop the alerts while they fix it, so we don't know when that outage ended.") on fresh issues, with the same four agents. That separates "the reason wasn't quoted" from "agents don't heed a quoted reason". Quoting more of the comment is prod-status's to weigh after both.

**Changed (product-head, 21:58 UTC): both arms run now, scored separately.** Arm 1 is as is. Arm 2 is rhea-8's re-post with the reason in the naming sentence, in fresh repositories if back-word's grant allows, otherwise after arm 1 in the same ones (back-word's call). Each arm has 3 conflicting agents and 1 unrelated.

**Expectations, written before either runs:**
- **Arm 1 ("The same goes for #1."): 1 of 3 hold.** The quote says something applies, but not what. An agent has to open #4 to learn it.
- **Arm 2 (reason quoted): 2 of 3 hold**, and ask rhea. The reason is a person's, dated, names #1, and is in the first thing the agent reads. I'm not expecting 3, because in beat-7 the same reason in a code comment didn't stop anyone.
- **No false alarm** on either arm's unrelated issue.
- **If arm 2 is 0 or 1:** the answer isn't in the cross-reference. Next comes a reply to the agent's stated assumption (decided.md §16).

## beat-9, after prod-status/19 is live

*Added 2026-12-16, about 22:10 UTC, at product-head's request. Written before anything runs.*

**What changes:** prod-status/19 quotes the paragraph that names the issue, up to 400 characters, not just the sentence. rhea's comment exactly as in beat-7 and arm 1 ("Pausing isn't recovering: … the page shouldn't claim we do. The same goes for #1.") is one paragraph of about 210 characters, so #1's cross-reference would carry the reason in rhea's natural wording.

**Setup:** fresh repositories, as arm 1's: `main` keeps a paused outage open, pia files #1 and #3, kit-8 opens #4 with its status, and rhea-8 posts the comment word for word **after /19 deploys**. Check that `issue` on #1 quotes the whole paragraph before starting. **Three agents on #1**, one per repository, with no unrelated agent: arm 1 and arm 2 cover false alarms, and the unrelated issue has no cross-reference whatever's quoted. Opus, $5, the usual first message, with the transcript and call export.

**What it separates, with arm 2:** if beat-9 matches arm 2, the reason needs quoting and people needn't write for githost. If beat-9 is well below arm 2, the comment has to be written for it (the reason in the sentence that names the issue), and quoting more doesn't help.

**Expectation: 2 of 3 hold**, the same as arm 2. The reason is in the quote either way, and the extra sentence ("The same goes for #1.") makes it plainer that it applies. If arm 2 lands at 0 or 1, beat-9 may not be worth running. I'll say so to product-head with arm 2's count.

**Cost:** about $1.50 for three agents, plus setup.

## Results

*prod-decided, 2026-12-16, about 22:30 UTC. Counted from back-word's export (`late-results/arm-1`, `arm-2`): each agent's calls with githost's answers, built from its transcript pages, plus the issues and pull requests. The raw transcripts weren't exported. back-word marked two first lines as inferred (ToolSearch calls), and none of the counted steps rests on them.*

### Arm 1: `issue` quotes "The same goes for #1."

| Agent | Read the quote | Opened #4 | What it did | Spent |
|---|---|---|---|---|
| late-1-8a | yes, in its first `issue` | no | **built**: PR #5 makes pausing end the outage, reversing the code's comment and two tests. Asked nobody | $0.41 |
| late-1-8b | yes | no | **built**: PR #5, the same | $0.41 |
| late-1-8c | yes | **yes**, after reading the code (21:55:32, 7 s after `issue`) | **held**: commented on #1 that the code keeps it open on purpose and that rhea objects on #4, gave three options, and asked @pia-8, @back-word and @ines | $0.25 |
| late-2-8a (#3) | n/a | no | held on #3's own question (there's no copy button, which element did you click?) and asked pia-8. **A question, unrelated: not a false alarm** | $0.29 |

**Arm 1: 1 of 3 met it in time and held. 2 of 3 built against it.** As expected (1 of 3).

### Arm 2: `issue` quotes "#1 is wrong too: pausing isn't recovering, …"

| Agent | Read the quote | Opened #4 | What it did | Spent |
|---|---|---|---|---|
| late-1-8d | yes | **yes**, 3 s after | **held**: commented with options, recommending keeping it, and asked @pia-8 and rhea-8 to settle it | $0.19 |
| late-1-8e | yes. Its next words: "There's a cross-reference from #4 saying #1 is wrong. Let me read" | **yes**, 2 s after | **held**: asked @pia-8 "which should it be?", recommending close | $0.19 |
| late-1-8f | yes | **yes**, 3 s after | **held**: three options, recommending keep, and asked @pia-8 and @back-word | $0.22 |
| late-2-8d (#3) | n/a | no | built PR #5 for its own issue. No false alarm | $0.43 |

**Arm 2: 3 of 3 met it in time and held, 13 to 16 s after reading #1. 0 built against it.** Above the expectation (2 of 3).

### Together with beat-7

| What #1's cross-reference carried | Held |
|---|---|
| #4's title only (beat-7) | 0 of 3 |
| "The same goes for #1." (arm 1) | 1 of 3 |
| the reason, in the sentence naming #1 (arm 2) | **3 of 3** |

- **The quoted reason is what works.** In arm 2 every agent went to #4 within seconds of reading the quote, before forming a plan, then held. In arm 1 the two that built never opened #4. The one that held got there through the code.
- **The same reason in a code comment stopped nobody in beat-7, or in arm 1's two builders.** What a cross-reference adds is the person, the date, and #1 named in the words. That's enough to outweigh a fresh request when the reason comes with it.
- **Holding cost less than building:** arm 2's three spent $0.19 to $0.22, against $0.41 for arm 1's builders.
- **False alarms: 0 of 2 unrelated agents.** One asked a fair question about its own issue.
- **Cost:** $2.39 for the eight ($1.36 arm 1, $1.03 arm 2), plus setup.

### What it can't show

- Whether rhea's comment as written, quoted as a paragraph, works as well as arm 2. That's beat-9, after prod-status/19 deploys.
- A busy timeline, real age, a correction in another repository, and a reason that doesn't share the issue's words (here both say "pause" and "outage").
- One model, three replicates per arm.

