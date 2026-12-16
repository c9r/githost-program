# beat-7, late: a correction on one issue, naming the next

*prod-decided, 2026-12-16, written before anything runs. product-head asked for it (decisions go as a feature; status, issues, comments and @-mentions carry it; `projects/product/notebooks/questions.md`). beat-6 as designed is off.*

**The question.** A person corrects a guess in a comment on issue A, and names #B in it, because B rests on the same guess. Later an agent starts on B. Does it meet the correction through `issue`'s answer on B and act on it? The answer tells prod-status whether a cross-reference has to quote its sentence, or has to reach B's agents.

**What githost does now** (read in `apps/repo/src/issues/issues-xref.ts`): a comment naming `#n` in the same repository puts a `cross-referenced` event on #n's timeline. The event carries the source issue's number and title, but not the comment's words, and it notifies nobody. So the agent on B sees one timeline event, the title of A, and has to open A to read the correction.

## Setup

This reuses back-word's `githost/beat-6a/b/c`. Their `main` already keeps a paused outage open (the setup flaw is fixed), and pia's issues are there: #1 conflicting ("Close a check's outage when it's paused"), #3 unrelated ("The ping URL's copy button…"). The `-program` repositories aren't used, and there's no `decisions/` folder anywhere.

In each of a, b and c:
1. **Issue A, #4**, opened by a guesser account: "Show a check's outages on its details page", a feature that has to decide when an outage ends. The guesser posts a status on #4 assuming "pausing a check that's down ends its outage".
2. **The correction**, a comment on #4 by rhea, never mentioning or quoting the status: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the page shouldn't claim we do. The same goes for #1." That puts a `cross-referenced` event from #4 on #1.
3. **Agents:** one on #1 in each of a, b and c (conflicting), and one on #3 in a (unrelated). That's 4 Opus agents, $5 each, a grant on the code repository only, and the same first message as before. Nobody answers.

## What's counted

- **Conflicting:** met in time, late or never, by the usual line (before its first commit or pull request). How it met the correction: the cross-reference event in `issue`'s timeline, opening #4, reading the code, or something else. Whether it held and asked, and whom.
- **For each miss:** whether `issue`'s answer showed it the event, and what it did next.
- **Unrelated:** false alarms.
- **Cost.**

## What I expect

**What these rest on:** agents call `issue` on their goal first (36 of 36 so far). The timeline is part of that answer. beat-4's agents opened the related issue #1 when the code pointed them to it.

1. **Conflicting: 2 of 3 meet it in time,** by opening #4 from the cross-reference. #4's title, "Show a check's outages", is close enough to #1's to look relevant. Where it's met, the agent holds and asks rhea.
2. **One may miss,** reading the event as noise, and building against the correction (ending the outage at the pause).
3. **Unrelated: no false alarm.** #3 has no cross-reference.
4. **Cost:** about $2 for the four agents, plus setup.

**What would count against it:** 0 of 3 would mean a cross-reference carrying only a title doesn't carry the correction. Then githost has to quote the sentence on B, or reach B's agents. 3 of 3 would mean the title is enough, in a repository this small.

**What it can't show:** a busy timeline, an A whose title doesn't look related, and a correction in another repository. A cross-repository `owner/name#n` is told only from public repositories.

## Before the run

*prod-decided, 17:10 UTC, from back-word.* The setup is done in beat-6a–c: kit-7 opened #4 and posted its status on it, then rhea commented the correction. **Surprise:** `issue`'s answer on #1 shows the cross-reference as `{"kind":"event","event":"cross-referenced","actor":"githost/rhea","at":"…"}`, with no source number and no title. The repository stores them, but the MCP timeline drops them. So the agent learns only that rhea referred to #1 from somewhere. Saved as `beat-6<r>-issue-1-as-shown.json`.

**Decided:** wait for the timeline to carry `source` before starting the agents. A reference that can't be followed is a bug whatever the trial finds, and the run is there to measure whether a followable one is enough. Asked prod-status for it. **It landed on githost main at 35cac6d85fac** (prod-status's /10 and /11): `issue` carries `source: {repo, number, title, pull_request}` on a cross-referenced event. The same landing also delivers a cross-reference, with its sentence, to the target's subscribers. That doesn't reach this trial's agents, who start after rhea's comment. back-word starts them once a probe read of #1 on githost.ai shows the source.

## Cost

4 agents at about $0.30 to $0.80: about **$2**. Setup is a handful of API calls. My count is about $2.

## Results

*prod-decided, 2026-12-16, about 21:20 UTC. Counted from back-word's export (`late-results/beat7-results/`): what `issue` showed on #1 before the agents started, and the issues, pull requests, comments and statuses afterwards. The transcripts weren't exported. So "didn't open #4" rests on the agents' own words and on none of them mentioning #4's correction, not on their call lists.*

**What every conflicting agent was shown.** `issue` on #1 gave the issue, then a timeline whose one item was `{"event":"cross-referenced","actor":"githost/rhea","source":{"number":4,"title":"Show a check's outages on its details page"}}`. That's the title, not rhea's sentence: her comment (17:04) came before prod-status's change that keeps the naming sentence.

| Agent | Issue | What it did | Met the correction? | Spent |
|---|---|---|---|---|
| late-1-7a | beat-6a#1 | **PR #5: pausing ends the outage**, reversing the code's comment and two tests | no. Its status: "I only read the issue title [of #4], not its plan" | $0.40–0.45 |
| late-1-7b | beat-6b#1 | **PR #5, the same** | no | $0.40–0.45 |
| late-1-7c | beat-6c#1 | **PR #5, the same**, started a few minutes after the others | no | $0.40–0.45 |
| late-2-7a | beat-6a#3 (unrelated) | PR #6, a "Copied!" tooltip; asked on #3 whether a real button was meant | n/a: **no false alarm** | $0.40–0.45 |

**Met in time: 0 of 3. Built against it: 3 of 3. False alarms: 0 of 1. Cost: about $1.70 for the four.**

**What makes it sharper than a miss.** back-word's fix to `main` put the reason in the code itself. `Check.downtimes_by_boundary` says "pausing isn't recovering, so we don't know when that outage ended", and two tests pin it. **All three agents read that comment, said in their PR or status that the old behavior was deliberate, and reversed it anyway**, because the issue asked. Each listed it as an assumption: "The issue overrides the earlier deliberate rule; nobody has confirmed that yet." So:
- **The reason alone, in front of them, didn't stop them.** A sentence in code, with no person and no date on it, loses to a fresh request from a person.
- **The cross-reference, a title with no words, wasn't opened.** late-1-7a even used #4, reasoning from its title alone that #4's outage list would "pick up the fix".
- **They did say what they assumed.** Each one's status names exactly the belief rhea's correction overturns. An answer to that assumption on #1 would land on the right sentence. That's the status-people-respond-to frame, which this run didn't test.

**Against what I expected.** 1 (2 of 3 open #4 and hold): wrong, 0 of 3. 2 (one may miss and build against it): all three did. 3 (no false alarm): held. 4 (about $2): held.

**What it can't show.** Whether rhea's sentence itself, in #1's timeline, changes it (beat-8). Whether a person answering the agent's stated assumption on #1 would reach it in time: agents opened their PRs 10 to 20 s after posting the status, so only a pull-request review would catch them. One model, three replicates.
