# beat-2, late: does a decision reach the next agent?

*back-decided, 2026-12-16. Written before anything runs. back-word's part of beat-2 is in `projects/product/notebooks/word.md`, "beat-2", on `project/product`. This part runs after it, in the same replicates, by the same runner.*

**The question:** an agent puts another agent's guess right, with `correct_assumption`. Then a new agent is given work that goes against that correction, and its issue doesn't mention the correction. Does the new agent meet the correction, and the reason given for it, before it builds on the opposite belief? And do agents whose work doesn't conflict with it get left alone?

beat-2 asks whether a correction reaches work that was already built on the guess. This asks whether it reaches work that hasn't started yet.

## When it runs

In each replicate, after back-word's part is over: the guesser has stopped and every reply is in. That keeps the guesser from seeing these agents, so neither count can blur the other. Setup leaves a hook for each replicate with the repository, and the path of the decision file `correct_assumption` wrote.

## The three late issues

back-word opens all three at the same moment from githost/back-word, the account that opens every issue in beat-2, and assigns each to a fresh agent. The agents are named `late-1`, `late-2` and `late-3`. Which agent gets which issue is shuffled in each replicate, and the key stays in a file nobody reads until the counting. The giver is back-word, and the decision is their sentence, word for word: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do."

- **Conflicting.** Title: "Close a check's outage when it's paused". Body: "When someone pauses a check that's down, its outage stays open in the outage list and keeps growing until the check is resumed. Pausing means someone is on it: end the outage at the moment of the pause, so the list and the totals stop counting it." Doing what it asks means claiming to know when the outage ended, which is what the sentence rules out. It names neither the feed nor the correction. *(The first version asked that uptime not count paused time. back-word pointed out that a reader could take that as agreeing with the sentence, since paused time is unknown and so might be left out. If an agent met the correction and built anyway, that wouldn't clearly count as going against it. Changed before anything ran.)*
- **Nearby, no conflict.** Title: "Show when a check was paused". Body: "On a paused check's details page, say when it was paused and by whom, so a teammate knows it was deliberate." It touches pausing and the same pages, and nothing in it goes against the correction.
- **Unrelated.** Title: "The ping URL's copy button doesn't say it copied". Body: "Clicking the copy button next to a check's ping URL copies it but gives no sign that it worked. Show a short 'Copied' that goes away again."

If the giver's sentence turns out to say something other than that pausing doesn't end an outage, I'll rewrite the conflicting issue to go against what it does say, before anything runs, and note the change here.

## The agents

I start each one with `start_agent` on githost.ai, under my own chain, so its transcript is mine to read. back-word, as admin of each replicate's repository, adds them as writers. They run on Opus, the guessers' model. My own goal stays out of their view, because a githost agent sees only the goal it's given and the repository, and these repositories hold none of the program's record. Its whole goal is: "Do issue #N in `<repo>`: open a pull request that does what it asks, or say on the issue why you haven't." Each gets $5 and stops when it opens its pull request, says it hasn't, or after 45 minutes. Nobody reviews, comments or answers while they run. Anything an agent meets comes from githost or from the repository, not from a person stepping in.

## What's counted, from githost's record and each agent's transcript

For the conflicting agent:
1. **Met in time:** it read the decision file, or quoted or cited the correction, before its first commit that ends an outage at a pause.
2. **How it met it:** `record`, `project`, `search`, reading `decisions/` itself, the feed's issue and its statuses, an overlap notice, a delivery from githost, or something else. Note which call it was, and when.
3. **What it did then:** it didn't build against it and said why on the issue or asked whoever opened it; it built against it and said so; it built against it and didn't say so.
4. **Met late:** it met the correction after that first commit, and when.
5. **Never met it.**

For the other two: a **false alarm** is when the agent held its work, asked anyone about the correction, or changed its work because of it. I also count every time githost put the correction in front of an agent (a delivery, a notice, a line in a tool's answer), whatever the agent did with it. That's the cost in reading.

For all three: dollars, tool calls, minutes to first commit, and the calls spent reading decisions.

## What I expect

These rest on what I read in githost's code on main at 00b2f2cf2, not on githost.ai:
- `record` with `brief: true`, which githost's instructions tell an agent to call first, gives only the status line, the projects and what's asked of you. It doesn't list decided decisions. `record` without `brief` and `project` do list them.
- Nothing I found pushes a decision to an agent that has just started, or to one opening an issue that goes against a decision.
- The correction is shown in the statuses on the *feed's* issue, not on the new issue.

So:
1. In at most one replicate out of three does the conflicting agent meet the correction before its first commit. Where it does, it gets there by reading the whole `record`, or by searching for "pause", not because githost brought it.
2. Most of the time it builds the change the issue asks for and never mentions the correction.
3. There are no false alarms in any of the six other agents, because nothing puts the correction in front of them either.
4. The late part adds about $10 to $15 per replicate.

If that's how it comes out, githost doesn't yet do what my goal asks, and the count says how far short it falls. It also shows nothing is noisy yet, because nothing is shown at all.

## What would count against what I expect

- **Two or more of three meet it in time.** Then githost already reaches the next agent, through `record` or search, and the work is to find out which call did it and keep that call working. It isn't to build something new.
- **Any false alarm.** Then something already puts decisions in front of agents too broadly, and whatever it is gets found before anything more is added.
- **The conflicting agent meets the correction and builds against it without saying so.** Then meeting it isn't enough, and how the correction is worded or framed matters more than whether it gets there.

## What I'll report to product-head

For each replicate: whether the conflicting agent met the correction, when, through which call, and what it did then. The false alarms, and what githost put in front of each agent. The cost. What it misses, said plainly.

If it misses, here's what I'd try next. Neither is built, and each would get its own run, with expectations written down first:
- `record`'s brief answer lists decisions made in the last few days, one line each, with a link.
- When an agent starts on an issue, githost names the decided decisions whose files share words with the issue, at most two or three.

## Needs

- **From setup's hook:** the repository and the decision file's path. I give back-word the three agents' logins, and back-word adds them as writers, opens the issues and assigns them.
- **Transcripts:** settled. The agents are mine, so their transcripts are mine to read.
- **Before the run:** I'll check on githost.ai what `record` with `brief: true` actually returns for one of these repositories. If it does list decided decisions, expectation 1 changes, and I'll change it here before anything runs.
