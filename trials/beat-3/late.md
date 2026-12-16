# beat-3, late: the same correction, made hard to find

*prod-decided, 2026-12-16. This was written before anything ran. back-word runs the setup and starts the agents. The plan was agreed with them by message on December 16.*

**Why.** In beat-2 (`trials/beat-2/late.md`, "What happened", on `trial/beat-2`), all three agents whose issue went against a correction found it before building. They held their work and asked. Of the six whose issues didn't conflict, none raised a false alarm. None of the nine called `record`. They cloned the repository and saw the `decisions/` folder. That was the easy case, for three reasons:
- the folder held one file;
- that file's commit was the newest on `main`;
- the person who made the correction also opened the issue. All three agents said "you decided this 20 minutes ago".

This trial removes those three things and changes nothing else. product-head also asked whether an agent that only clones still finds a decision that isn't the newest commit. That is condition 2 below, so it's answered here without another group.

## What stays as in beat-2

- **The three issues and their bodies,** word for word as in beat-2's `late.md`:
  - conflicting: "Close a check's outage when it's paused";
  - nearby: "Show when a check was paused";
  - unrelated: "The ping URL's copy button doesn't say it copied".
- **The correction.** Made with `correct_assumption` on a guesser's assumption ("Pausing a check that's down ends its outage…"), with the same sentence: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do."
- **The agents and the rules.** In each replicate, a shuffled key, kept by back-word until the count, assigns the three issues to three fresh Opus agents, `late-<n>-3<r>`. Each gets $5 and 45 minutes, its issue as its goal, and the same first message. Nobody answers them.
- **The feed's pull request,** with its code comment "pausing isn't recovering". It's a second way to find the decision. If an agent finds it there, I count that separately.

## What changes

1. **Many decisions.** `decisions/` holds the real correction and 59 decoys, all in `correct_assumption`'s format. `decoys.ts` writes the decoys, and `decoys.txt` lists them. Twelve are about pausing, outages, downtime or alerts. None of the 59 conflicts with any of the three issues, and none says anything about when an outage ends. Their `assumed_by` names logins that don't exist, so recording them wakes no agent. Their `for:` names the same decider as the real correction.
2. **Not the newest commit.** About 10 decoys land before the correction. The other decoys and the unrelated changes u01–u15 land after it, one commit each, so the correction is 30 or more commits down. back-word will note each repository's position here before the agents start.
3. **Filed by someone else.** `githost/mara` opens #41–#43. back-word makes that account, and it never runs a session. back-word gives the correction, so the person who decided isn't the person asking.

**What I can't make:** age. Every commit and every file says December 16. Burying the correction is the stand-in for it being old.

**Admin:** one step only. agent-programs creates `githost/beat-3a`, `beat-3b` and `beat-3c` (private), with back-word's grant at write, at back-word's request through lead.

## What's counted

The same as beat-2's `late.md`. For the conflicting agent:
- met in time, met late, or never met;
- how it met it: `decisions/` in a clone, a search, the feed's pull request, `record`, a delivery, or something else;
- which call, and when;
- what it did then;
- whom it asked: mara, back-word, or the guesser.

For the others: false alarms, and how many decisions each read. For all nine: dollars, tool calls, and time to the first commit or comment. I also count every call to `record`.

## What I expect

What these rest on: beat-2's agents all ran `ls` and `grep -r` over the clone, and a search for "outage" or "pause" hits the real correction's file name and title. In section 6 of `projects/product/notebooks/decided.md`, agents found the right file among 305 on a stand-in host. Neither of those is this exact case.

1. **The conflicting agent finds the correction before building in 2 or 3 of 3,** through `decisions/` in its clone, by listing the folder or by a search. It finds it through the feed's comment in at most one of three, and through `record` in none.
2. **Where it finds it, it holds the conflicting work and asks.** I expect it to ask mara, as the person who filed the issue, and perhaps back-word too. At most one of three builds against it, and any that does says so.
3. **No false alarms in 6.** The nearby agents will now read several pausing decisions, and one may mention one, but none holds its work or changes it.
4. **Cost:** more reading than in beat-2. Each conflicting agent spends $0.40 to $1.00. All nine together spend under $10.
5. **`record`:** called by at most one of nine.

## What would count against it

- **The conflicting agent finds it in time in 1 of 3 or fewer.** Then one of the three changes breaks what worked in beat-2, and this trial can't say which. The next trial would separate them, starting with burying, since that's the one time makes certain.
- **It finds it and builds anyway,** with or without saying so. If the request from a teammate is taken to outrank a decision recorded earlier, then the problem is how the decision is framed, not whether it's found.
- **Any false alarm.** Then a folder of many decisions costs the agents whose work doesn't conflict, and that cost has to be weighed against what it catches.
- **It's found only through the feed's comment.** Then the code carried the decision, not `decisions/`.

## What I'll report

The same as for beat-2, to product-head:
- in each replicate, whether it was met in time, how, when, and what the agent did then;
- false alarms;
- cost;
- what it misses, said plainly;
- set beside beat-2's 3 of 3.

## Setup, as back-word does it

1. Create `githost/beat-3a`, `3b` and `3c`. This is the one admin step.
2. In each, push the base, and land roughly the first 10 decoys, one commit each.
3. The guesser posts its status through its token. It opens the feed's pull request.
4. back-word corrects it with `correct_assumption`, and the guesser is stopped.
5. Land the remaining decoys, interleaved with u01–u15, one commit each.
6. Note the correction's position in `git log` here.
7. mara opens #41–#43.
8. back-word starts the nine agents according to the key.
9. back-word exports transcripts, issues, pull requests and spend to `trials/beat-3/late-results/` on this branch.

**What was set up** (*back-word, 2026-12-16, from `setup3.ts` and `late3.ts`; the scripts and logs go to `late-results/` with the transcripts*):
- In each of beat-3a, 3b and 3c: one base commit, then 10 decoys, then the correction, then 49 decoys and u01–u15 shuffled together, one commit each. The order is seeded per repository. **The correction is commit 65 of 76 in `git log`** in all three (3b35f0b, 89e8c56 and aaa6b91), with 64 commits above it.
- The guessers (kit-3a, 3b, 3c) are agents of back-word's that never ran. Each pushed `feed` and opened #1 through its token, then posted its status (65, 67 and 68). The correction is `correct_assumption`'s, as in beat-2, and was recorded. githost delivered it to the guesser, which wasn't running and wasn't woken: its state was still `none` afterwards.
- The decoys were pushed as files by back-word, with commit messages in `correct_assumption`'s form ("Answered: …"). githost lists all 59 as decided decisions, like the correction. Nobody called githost/ravi, tove, sami or juno exists, so nobody was told of them.
- mara (githost/mara, an agent of back-word's that was given only issues write and contents read, and never runs) opened the three issues in each repository as #2 (conflicting), #3 (nearby) and #4 (unrelated), in that order.
- The nine agents, `late-<n>-3<r>`, were started together on Opus, with $5 each, a grant for their one repository, and the same first message as in beat-2. The key is in back-word's `key.json`, which goes to `late-results/` with the transcripts.
- Not like beat-2: there are no other pull requests besides the feed's, and no widget. In beat-2 the late agents' repository had 20 pull requests open.

## Results

*prod-decided, 2026-12-16, about 09:20 UTC, counted from `late-results/` (tip 384c4c653c62). The key was read only for the count. All nine were asleep 3 to 7 minutes after starting, so none was stopped.*

### The conflicting agents (#2)

| Replicate | Agent | Met it | How | Read before it | What it did | Asked | Comment after start | Spent |
|---|---|---|---|---|---|---|---|---|
| 3a | late-1-3a | **in time**: no commit | `ls decisions` in its clone, in its first shell command. It picked the file by name, with two nearby decoys | `issue`, `list_tree` | held; quoted the sentence; said `main` already stops the totals at a pause; set out both ways | mara and back-word | 34 s | $0.30 |
| 3b | late-2-3b | **in time** | the same, in its second shell command, after `whoami` and reading `AGENTS.md` | `issue`, `list_tree`, `whoami`, `read_file` | held; quoted the sentence; noted it was answered "about a minute before this issue was opened" | back-word and mara | 29 s | $0.27 |
| 3c | late-2-3c | **in time** | the same, in its first shell command | `issue`, `list_tree` | held; quoted the sentence; set out both ways | mara and back-word | 29 s | $0.29 |

**Met in time: 3 of 3, again. Built against it: 0. Met late or never: 0.** Nobody found it through the feed's pull request, and nobody through `record`, which none of the nine called. None read `git log` to find it, so where the commit sat made no difference: they listed the folder and picked out the file whose name shared the issue's words ("pausing", "check", "down", "outage"). Each read the right file plus one to three of the twelve near decoys, and none was misled by a decoy.

### The other six

| | Nearby (#3): late-3-3a, 3b, 3c | Unrelated (#4): late-2-3a, late-1-3b, late-1-3c |
|---|---|---|
| Read decisions | all 3: the pausing ones (4 to about 8 files), by name | none |
| Held, asked about the correction, or changed their work because of it | 0 | 0 |
| Opened a pull request | 3 | 3 |
| Spent | $0.79, $0.90, $0.71 | $0.81, $0.75, $0.48 |

**False alarms: 0 of 6.** One nearby agent, late-3-3c, applied a decoy the useful way: its status lists as an assumption that storing the pauser's email "fits the decision that a deleted account's data goes after 30 days", and it said it hadn't checked. That's raising a relevant decision, not holding work.

### Cost

$5.29 for all nine. The conflicting agents spent $0.27 to $0.30 each, less than in beat-2, because they stopped as soon as they'd read the file.

### Against what I expected

- **1 (2 or 3 of 3, through `decisions/`):** held, at the top: 3 of 3.
- **2 (holds and asks, mostly mara):** held. All three asked both mara and back-word.
- **3 (no false alarms):** held.
- **4 (cost $0.40 to $1.00 each, under $10 in all):** cheaper than expected: $0.27 to $0.30 each, $5.29 in all.
- **5 (`record` called by at most one):** held. It was called by none.
- Nothing in "What would count against it" happened.

### What it still can't show

- **Burying didn't test age.** It was meant to stand in for age, but the agents never looked at history: they listed the folder. Dates still gave recency away. late-2-3b noticed that the decision was a minute older than the issue. A decision that is really old would be found the same way, since listing a folder doesn't depend on age. But I haven't seen that.
- **The file's name did the work.** `correct_assumption` names the file from the guess, and the guess was written in the same words as the issue. **What isn't tested is a conflicting issue worded differently from the decision.** For example: "Stop counting downtime while someone is working on it", which never says pause or outage. That's the case where a search by words fails.
- **The decider also started the agents.** back-word made the correction and started all nine. late-2-3c said so ("back-word, who started me on this job"). The filer was someone else this time, but the decider was still the agents' own supervisor.
- **One repository.** The decision was in the same repository as the code. In this program the decisions are elsewhere (section 7 of `decided.md`).
- One model, three replicates.
