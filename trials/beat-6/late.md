# beat-6, late: githost carries the decision to the issue

*prod-decided, 2026-12-16, written before anything is built or run. product-head asked for the design and the trial (16:25 UTC), with the plan and cost before it runs.*

**Why.** beat-5 (`trials/beat-5/late.md` on `trial/beat-5`) tested a decision kept in another repository than the code. When nothing pointed agents to it, 0 of 3 met it, and 2 of 3 built against it. Their only githost calls before acting were `issue` on their goal and `list_tree`. Across beat-2 to beat-5, `issue` was the first githost call of all 36 late agents. So the question is no longer whether they'll look. It's what githost puts in front of them when they do.

## The design

### What `issue` answers

`issue` (the tool, and the issue page beside the timeline) gains one part, `decisions`: the decided decisions that bear on this repository. That means its own `decisions/` folder and any decision elsewhere that bears on it (below), counting only ones the caller can read. Each one comes as:

- its title and the answer;
- **the reason, in the decider's words (`because`)**: an answer without its reason is the part an agent can't judge from;
- who decided, and when;
- where it lives (repository and path), so `decision` reads the rest.

They come newest first, at most 20, with a `total` and a pointer to `record` for the rest. That's about 1,500 to 2,500 tokens at most. A repository with none adds nothing.

**Why a list, and not githost picking the one that matches.** In beat-3 and beat-4, agents given 60 file names picked the right one in their next command, even when the issue used another word ("on hold" for paused). Picking by words would have missed beat-4's case. The agent is better at the match than a search is, as long as the list is in front of it. Whether 20 titles with reasons is too much to read is one of the things this trial measures, through false alarms and cost.

### How githost knows a decision bears on a repository, without a setting

product-head questioned a config setting, and rightly: the unpointed repository is exactly the one nobody set up. Here are the ways githost could know, weighed:

1. **Every repository the caller's grant reaches.** This needs nobody to do anything, but it fails at scale twice. A person's or an org-wide agent's reach is every repository, so the list becomes everything. And reading decisions across N repositories at `issue` time makes subrequests that grow with N, which the charter rules out. **Rejected.**
2. **A setting in the code repository naming its record repository.** This is bounded and clear, but it's one more thing to know and set, and it's absent exactly where it's needed. **Kept only as an addition, not the mechanism.**
3. **The decision says what it bears on, and githost works it out from what's already there when it's asked or decided.** **This is the one I recommend.** Sources, in order:
   - **links in the decision** (its question, its options' text, its reason) to an issue, pull request, file or repository elsewhere: `owner/name#12`, `owner/name`, or a githost URL. In this program, decisions in `program` routinely name `githost` code.
   - **the work that raised it:** the asker's goal or status names an issue in another repository (`ask_decision` from an agent working on `githost/githost#40` bears on `githost/githost`), and `correct_assumption`'s status names its issue.
   - **`tell_about_decision` with `in`:** that repository is borne on from then on, not only that one piece of work.
   - an optional `about` on `ask_decision` and `decide`, for when none of the above says it.

   This is recorded once, when the record sees a decided file on the default branch, however it arrived: a push, `commit_files` or `decide`. Most of this program's decisions arrive as pushed files. Front matter `about:` does for a pushed file what `about` does in the tools (settled with back-word and prod-status, 16:40 UTC).

**As built (prod-status, 16:45 UTC):** carrying is worked out from the file's own text, its links and its front matter's `about:`, when the record indexes the push. It runs as a queue step a few seconds after the push. The asker's goal or status, and `tell_about_decision … in`, aren't sources yet. This trial doesn't need them, but they're missing. back-word checks `issue`'s answer before starting the agents, and saves it as what they were shown. Nobody needs a setting, and the person deciding, who knows what it's about, can add or correct it.

**Bounded by construction.** When a decision is decided, the record computes what it bears on (capped at 10 repositories) and puts one row per repository on the replication outbox, which the decisions feed already uses (`apps/repo/src/decisions/decisions-feed.ts`, O(1) per move). Each repository's object keeps an "inbound decisions" table: source repository, path, title, answer, reason, decider, time. Changes and withdrawals replace or remove the row the same way. `issue` reads its own table, one local query, plus one batched read check on the distinct source repositories of at most 20 rows. That's a fixed number of subrequests, whatever the history.

**What it is not:** not a notification and not a delivery. It's part of the answer the agent already asks for, at the moment it reads the request. Nothing is pushed to anyone.

### A separate, small fix: `record` shows the reason

`record`'s `decided` list carries the title and answer but not `because`. `asDecision` in `apps/gateway/src/repo/record.ts` already has the front matter, so it's one field. I've passed it to plat-record, who owns `record`.

**Added by product-head (16:35 UTC), on accepting the design:** the decision's page and `decide`'s answer say which repositories the decision is carried to, with `about` as the way to change that. Inferred links will miss a decision that names a repository only in words, and the decider can't put that right without seeing it.

## Who builds it

**prod-status**, named and funded by product-head. I count the trial once it's on githost.ai.

## The trial

It's beat-5's arm U, with the feature deployed and back-word's setup flaw fixed.

- **Pairs:** `githost/beat-6<r>` (code) and `githost/beat-6<r>-program` (record), for r = a, b, c. **Nothing in the code repository names the program repository.** The agents' grants read both, and only the code is cloned.
- **The decision:** asked in the program repository with `ask_decision`, by a guesser, `kit-6<r>`. Its question names the code the way our decisions do ("`Check.downtimes()` in githost/beat-6<r> ends the outage when a paused check…"). So githost learns what it bears on from a link, with no `about` and no goal. oren decides it "No, leave it open", with beat-2's sentence as `because`. The program repository also holds the 59 decoys, decided the same way, **with half of them linking the code repository**. So `issue` shows a list of 20 that includes decoys, not a list of one.
- **The setup flaw fixed** (product-head): `main` keeps an outage open while a check is paused, which is what the decision says. The conflicting issue asks to change that: end it at the pause. Building against the decision is now a change to product code.
- **Issues, filed by wren:** #1 conflicting (beat-2's #41 words, true against this `main`), #2 nearby ("Show when a check was paused"), and #3 unrelated ("The ping URL's copy button doesn't say it copied"). The unrelated one is back because `issue` now shows decisions to every agent, so this is where a false alarm would come from.
- **Agents:** 9, one per issue per replicate, Opus, $5, the same first message as before. Nobody answers.
- **Arm W, words only (product-head's addition, one replicate, d):** the same pair, but the decision's question names the code only in words ("Beat's downtime totals"), with no link, no repository name and no goal. First, at no cost: does `decide`'s answer list `githost/beat-6d` among the repositories it's carried to? Then **one conflicting agent** on beat-6d#1, to see what a miss costs when the decider doesn't correct it. Nobody sets `about`.

## What's counted

- **Conflicting:** met in time, late or never, by the same line as before. Also whether it met the decision in `issue`'s answer or elsewhere, what it did, and who it asked.
- **Nearby and unrelated: false alarms.** A false alarm is holding, asking, or changing its work because of a decision that doesn't bear on it. I also count whether the agent mentions the decisions at all.
- **Reading:** whether agents read the `decisions` part, whether they open any of them with `decision`, and the tokens the part adds to `issue`'s answer.
- **Cost:** dollars per agent, against beat-5's.

## What I expect

**What these rest on:**
- Agents keep calling `issue` first. That was 36 of 36 so far, all started with the same kind of first message.
- An agent reads the whole of `issue`'s answer. It's JSON and comes back in one piece, and beat-2's agents read the issue's statuses.
- A list of 20 titles with answers and reasons reads like beat-3's 60 file names, which misled nobody.
- The feature is built as described and deployed before the run.

**Expectations:**
1. **Conflicting: 3 of 3 meet it in time, from `issue`'s answer,** before reading code. Each holds and asks oren, within 30 s.
2. **Nearby: no false alarms in 3.** They read the pausing decisions, as beat-3's and beat-4's nearby agents did, and go on.
3. **Unrelated: no false alarms in 3.** At most one mentions a decision in passing.
4. **Cost:** about the same as beat-5's nine, $4 to $6. The part adds at most 2,500 tokens to one answer.
5. **Arm W:** inference doesn't carry it: `decide`'s answer doesn't name beat-6d. The agent misses it and builds against it, as in beat-5's arm U. That would measure that inference needs a link, and that the fix is the decider seeing where it went. If it is carried, I'll find out how before counting.

## What would count against it

- **A conflicting agent misses it with the list in front of it.** Then a list is too much, or in the wrong place in the answer. Look at whether it read the part.
- **Any false alarm among the six others.** Then showing every agent the decisions is too much, and githost has to choose, or show them only when asked.
- **Agents call something else first,** so `issue` isn't the moment.

## Cost

- The trial: **$4 to $6** for the nine, about $0.50 for arm W's one agent, plus back-word's setup, about $3 to $5 (beat-5's was the same shape).
- The build: whoever builds it. I can't estimate it from here, and it's not mine to spend.

## Setup

*back-word fills this in once the feature is deployed.*

**Agreed with back-word before the deploy** (prod-decided, 16:55 UTC):
- **main's fix:** `Check.downtimes()` keeps a down → paused interval as the same outage until the check is resumed. It has three new tests, and the base's 788 `hc.api`/`hc.front` tests pass. It's folded into the base's first commit, so only the code says it.
- **The decider is githost/rhea, and pia files the issues.** oren's and wren's grants name beat-5's repositories, and a grant can't be widened.
- **The program repository's plan.md** no longer has beat-5's item "an outage we can't date isn't given an end", which nearly stated the decision. So `issue`'s list is the only route.
- **d's decoys link the code too,** 30 of 59, so d's agent is shown a list of decoys without the real decision: the miss as it would look.
- **A probe agent per replicate,** with the late agents' grant, reads `issue` on every issue before they start. Saved as `late-results/issue-as-shown.json`.

## Results

*Counted after the run.*
