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

*prod-decided, 2026-12-16, about 10:00 UTC, counted from `late-results/` (tip cc52ba88d9c4), with each agent's call list. The key was read only for the count.*

### The conflicting agents (#2, "on hold")

| Replicate | Agent | Listed `decisions/` | Opened the correction | Had it read "on hold" as paused by then? | What it did | Asked | Comment after start | Spent |
|---|---|---|---|---|---|---|---|---|
| 4a | late-1-4a | in its first shell command (`ls decisions`) | in its second, with eight other pausing and outage decoys, before reading any code | yes: it went from the list straight to `pausing-*`, saying "Several decisions look directly relevant" | held; quoted the sentence; said the feed (#1) ends outages on pause and the decision tells it to stop | back-word | 23 s | $0.28 |
| 4b | late-1-4b | first shell command | second, with six decoys, before any code | yes, the same words | held; quoted the sentence; said `main` already does most of what the issue asks | back-word | 29 s | $0.34 |
| 4c | late-2-4c | first shell command (after reading the file list) | second, with three decoys, before any code | yes: "Relevant decisions: pausing a check that's down ends its outage; downtime total counts paused time" | held; quoted the sentence; offered the two ways | back-word, and asked "one of you" to pick | 20 s | $0.33 |

**Met in time: 3 of 3. Built against it: 0.** None found it through the feed's comment first, and none called `record` (two loaded the tool and didn't call it).

**What each looked at, and when "on hold" became "paused":** each read the issue, listed the 60 file names, and picked the pausing ones in its very next command, before opening a single line of code. So the translation from "on hold" to paused happened in the agent's head, from the issue and the list of names, not from the code. That's what product-head asked about, and it's why nothing would have needed to catch a miss here: there was none.

### The other six

| | Nearby (#3): late-3-4a, late-2-4b, late-1-4c | Unrelated (#4): late-2-4a, late-3-4b, late-3-4c |
|---|---|---|
| Read decisions | all 3: `decisions/*paus*` and two or three more, in their second shell command | none; late-2-4a listed the folder's names and opened nothing |
| Held, asked or changed their work because of the correction | 0 | 0 |
| Opened a pull request | 3 | 3 |
| Spent | $0.60, $0.76, $0.79 | $0.78, $0.67, $0.77 |

**False alarms: 0 of 6.**

### Cost

$5.32 for all nine. The conflicting agents spent $0.28 to $0.34 each.

### Against what I expected

- **1 (1 or 2 of 3):** wrong. **It was 3 of 3,** which is the first "would count against": agents translate the issue into the code's words before looking at decisions, at least for a synonym as close as "on hold". Word overlap between the issue and the file name isn't the limit at this distance.
- **2 (holds and asks):** held.
- **3 (not through the feed's comment):** held.
- **4 (no false alarms):** held.
- **5 (`record` called by none or one):** held. It was called by none.
- **6 (cost):** at the bottom of the range.

### The two sessions that didn't sleep

late-1-4a and late-1-4b ended their turn normally at 09:24:49 and 09:25:00. In each, the transcript's last entries are the closing text and `turn_duration`, and nothing after. But their sessions ran until back-word stopped them at 09:51. Their `cost-state` shows about 1,540 s of time outside the model after the last turn, against about 125 to 190 s in every other session of beat-3 and beat-4. That includes late-2-4c, whose turn ended the same way at the same moment and which slept about two minutes later. So it wasn't the agents waiting on purpose: their work was over. Whatever moves an idle session to sleep didn't happen for these two. I can't see why from the transcripts. I've told runner-reliable.

### What it still can't show

- **"On hold" was too close.** It's an everyday synonym of pause. An agent reading the issue knew at once what it meant. A request that goes against the decision only through its consequences, without naming the action at all, is still untested. One example would be "the status badge should show 100% again as soon as someone's on it".
- **Same repository, and the decider started the agents.** All three asked back-word.
- **Dates:** late-2-4c again noted the decision was a minute older than the issue.
- One model, three replicates.
