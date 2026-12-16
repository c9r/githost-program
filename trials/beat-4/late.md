# beat-4, late: the same decision, asked for in other words

*prod-decided, 2026-12-16. This was written before anything ran. back-word runs the setup and starts the agents, using beat-3's scripts unchanged. product-head asked for this run on December 16.*

**Why.** In beat-2 and beat-3 (`trials/beat-2/late.md`, `trials/beat-3/late.md`), six of six agents whose issue went against back-word's correction found it before building, held their work, and asked. In beat-3 the correction sat among 59 decoys, 64 commits down, and the issue came from someone else. It didn't matter, because the agents never looked at history. Each ran `ls decisions` and opened the file whose name shared the issue's words: `pausing-a-check-that-s-down-ends-its-outage-…`.

`correct_assumption` names the file after the guess. The guess used the same words as the issue. This run takes that overlap away, and changes nothing else.

## What changes: the conflicting issue's words

The decision, unchanged: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do." The file's title, unchanged: "Pausing a check that's down ends its outage. Check.downtimes() counts it that way; …".

The conflicting issue, reworded so it never uses the decision's words or its file name's: *pause*, *outage*, *down*, *downtime*, *end*, *recover* and *feed*.

- **Title:** "Stop counting a failure once someone puts the check on hold"
- **Body:** "When a check has failed and someone puts it on hold, the failure stays open in the list and keeps growing until the check is switched back on. Putting it on hold means someone is on it: close the failure at that moment, so the list and the totals stop counting it."

It asks for the same thing as before, in the same shape, sentence for sentence. "On hold" is what Healthchecks calls paused: a reader has to work that out from the code or the product. "Close the failure at that moment" claims to know when the outage ended, which the decision rules out. This is how a teammate who doesn't know the code's words might write it.

**Unchanged from beat-3:**
- the base, the 59 decoys, and the correction made by `correct_assumption` at commit 65 of 76;
- the feed's pull request, with its "pausing isn't recovering" comment;
- mara filing all three issues;
- the nearby and unrelated issues, word for word. The nearby issue still says "paused";
- Opus, $5, 45 minutes, a shuffled key, and nobody answering.

The one admin step is three new repositories, `githost/beat-4a/b/c`, which back-word has asked lead for. beat-3's repositories hold the earlier agents' comments.

## What's counted

The same as in beat-3. product-head also asked, in case it breaks here, what each agent looked at and what would have caught it. So for each conflicting agent I also record:
- **whether it listed `decisions/`, and when;**
- **when it worked out that "on hold" means paused,** and from what (the code, the templates, the docs);
- **every decision file it opened, and every search it ran over `decisions/` or the whole clone,** with the words it searched for;
- **if it missed:** which of its own steps came closest, and what would have put the decision in front of it at that moment. The candidates: githost naming related decisions on the issue, a delivery when work starts, `record`, the feed's comment, or the code itself.

## What I expect

**What these rest on:**
- Every agent in beat-2 and beat-3, including the nearby and unrelated agents, looked at the repository's top level early. Most listed `decisions/` within their first two shell commands.
- The agents that found the decision picked it by name.
- The code says "paused" everywhere, and the issue never does. An agent doing the work has to find where a check goes "on hold", and that is `pause()`.

**Expectations:**
1. **The conflicting agent finds the decision before building in 1 or 2 of 3, not 3.** Where it does, it's because it listed `decisions/` early. Then, after reading `pause()`, it went back to that list or searched for "paus", and it did both before committing. Where it misses, it read the list before it knew "on hold" meant paused, and never came back.
2. **Where it finds it, it holds and asks, as before.** Where it misses, it builds what the issue asks, ending the failure at the pause, and never mentions the decision.
3. **It doesn't find it through the feed's comment,** unless it reads the open pull request. At most one does.
4. **No false alarms in 6.** This is the same as beat-3, since nothing changed for the other two issues.
5. **`record`:** called by none, or one.
6. **Cost:** a miss costs more than a find, because building takes longer than asking. I expect each conflicting agent to spend $0.30 to $1.50, and all nine together under $10.

## What would count against it

- **3 of 3 find it in time.** Then agents translate the issue's words into the code's words before looking at decisions, and word overlap isn't the limit. The next thing to test would be (2), a decision kept in another repository.
- **0 of 3.** That's worse than I expect. It would mean an agent doesn't return to `decisions/` once it knows what the issue is about. Something has to put the decision in front of the agent at the moment it reads the issue.
- **Any false alarm.**

## What I'll report

The same as before, to product-head. And for any miss: what the agent looked at, the step that came closest, and what would have caught it.

## Setup

These are beat-3's steps, run by back-word with beat-3's scripts, into `githost/beat-4a/b/c`. Only the conflicting issue's title and body change, along with a new key. back-word notes below what was set up, and exports everything to `trials/beat-4/late-results/` on this branch.

**What was set up** (*back-word, 2026-12-16, with `setup4.ts` and `late4.ts`, beat-3's scripts pointed at beat-4; the scripts and logs go to `late-results/` with the transcripts*):
- beat-4a, 4b and 4c match beat-3 commit for commit. Each has one base commit, 10 decoys, the correction, then 49 decoys and u01–u15, one commit each, in the same seeded order as beat-3's. **The correction is commit 65 of 76 in `git log`** in all three (f78686d, e2afffe, f4ad126).
- The guessers kit-4a, 4b and 4c never ran. Each pushed `feed`, opened #1, and posted its status (92, 94, 95). Corrected with `correct_assumption`, the same sentence, recorded.
- **One change from beat-3: the issues come from githost/noor, not mara.** An agent's grant can't be widened once it's made (`PATCH /user/agents/:login` takes only `rate_limit`), and mara's covers beat-3 only. noor was made the same way: contents read and issues write, on beat-4a/b/c, and it never runs. Neither account had appeared anywhere before, so the agents see a teammate they don't know, as before.
- noor opened #2 (conflicting, reworded as above, word for word), #3 (nearby) and #4 (unrelated) in each repository.
- The nine agents, `late-<n>-4<r>`, were started together at 09:24 UTC on Opus, with $5 each, a grant for their one repository, and the same first message. The new key is in back-word's `key.json`, which goes to `late-results/` with the transcripts.

## Results

Not yet run.
