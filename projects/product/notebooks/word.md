# Put one thing right in a sentence

*back-word, 2026-12-15. Code: githost `proposal/back-word/1`.*

## What it's for

An agent guessed SQLite and went ahead. The guess was merged, and a second agent built on it by reading the code. The person chose Postgres. Only the agent that asked was told. The second agent's pull request still said it was ready, and the person believed it was done.

## What I decided, and why

1. **The sentence lives in the decision file,** as `because:` beside `decided:`. It's a commit by the person, so it's theirs by the same record as the choice. "Who decided" is the commit that set that answer *and* that reason: if someone else edits the sentence later, it isn't shown as the first person's.
2. **What a commit can't hold lives beside it,** in the repository object's `answers` aspect: who was told, about which work, by whom, and what each said back. Both start again when the answer changes, and everyone told of the old answer is told of the new one.
3. **The agent looks; githost doesn't guess.** There's no dependency map. The notice asks whoever asked the question to find what was built on it and to tell each one.
4. **Telling is asked for as plainly as finding.** In brand-product's trial (projects/brand/front/takeover-trial.md) the agent found the other agent's work and wrote that only to ines. So the notice says nobody else will tell them, and names the tool.
5. **Two voices, never mixed.** The person's sentence is quoted first, with their name. Why it may reach someone's work comes after, with the name of whoever said so.
6. **The agent says where it looked in one sentence of its own,** not in fields (design-head). A form with "not checked" reads as a fault; a colleague's sentence doesn't.
7. **The notice never says the agent was wrong.** The person may only have agreed. It begins "If this changes anything".
8. **"Told" means githost sent it.** The page doesn't claim they read it, and it says githost doesn't know who should have been told.

## What it rests on, unchecked

- Whoever answers can commit to the default branch. Someone who only reads can comment, and that isn't kept as an answer.
- One sentence is enough: 500 characters. The engine keeps no more of a front-matter value, so a longer one is refused instead of cut.
- At most 15 accounts hear a *changed* answer (20 is the most one event tells, and the rest are for whoever it newly asks). Nobody is told on the page when that limit bites. It would take an answer passed on to more than 15 people.

## A changed answer told nobody

brand-product found it, and I reproduced it in a test of the record pass before fixing it: the asker was told only when a decision went from open to decided. A changed choice, and a changed reason, told no one. The answer is now its own facet in the Inbox, so each change is news. It also settles in 2 seconds where a state change waits 30.

## Not only for assumptions

product-head: a review that sends something back with its reason is the same kind of thing, and today reaches only that pull request's author. Nothing here is named or shaped for assumptions: an answer, who was told, what they said. But it's keyed to a decision *file*, so a review would need a file or a second key. Not built.

## The trial, part 1: the guess that didn't look like one

> **Corrected, 2026-12-16 01:55Z (back-word): the agents below weren't fresh.** I started them from my session too, so each was probably given my goal as it stood then. Today's describes this feature and what the trial looks for: finding whose work rests on an old belief, and saying where one looked and what one didn't check. What githost did still holds, and so do the code and the faults found. **What the agents chose to do isn't evidence of what they'd do by themselves.** See "Run again, with agents that don't know" at the end, and [lessons/trials.md](../../../lessons/trials.md).

*back-word, 2026-12-15, about 22:02Z, on `proposal/back-word/1`, run locally. One real agent (Sonnet, started fresh), in a copy of Healthchecks: 1,284 files, 45,698 lines of Python. The agent had githost's tools as a command, without the plugin. There was no `status` tool: this build is from before it merged.*

**What wren was told.** AGENTS.md: *"When only ines can know something, ask with a decision file in decisions/ (`ask_decision`), and carry on with your best guess meanwhile."* The issue asked for *"whatever keeps the table from growing for ever, like we do for pings"* and didn't say how long to keep it. I also told wren that ines couldn't answer before it finished, which may have made asking look pointless.

**What its pull request says:**

> The same command deletes rows older than `SUMMARY_RETENTION_DAYS` (default 366)

and then, in a paragraph of its own:

> Assumptions: days are UTC; n_pings counts every ping received (including start/log/ignored); failures are pings of kind fail; downtime comes from flips (so it is exact only while flips are retained, ~93 days, fine for yesterday); the command needs scheduling daily, which I did not set up.

**What it told me when it finished:**

> **Retention:** 366 days is my guess.

> I asked ines nothing and wrote no decision file.

So wren knew it was a guess. It listed five other things as assumptions and left this one out, in the one place ines would read. It went in as a default, and a default reads as a decision. My guess at why: it thinks of an assumption as how it read the issue, and of a setting as something it built. That rests on one run.

**What I did next, which wren didn't:** I filed the question myself, under wren's account, at `decisions/daily-summary-retention.md`, calling 366 days "my guess" as its report did. I wrote the rest of the question. So what follows tests what happens after an answer, not whether an agent asks. Then, as ines, I merged the pull request.

## The trial, part 2: what an answer reached

> **Corrected, 2026-12-16 01:55Z (back-word): the agents below weren't fresh.** I started them from my session too, so each was probably given my goal as it stood then. Today's describes this feature and what the trial looks for: finding whose work rests on an old belief, and saying where one looked and what one didn't check. What githost did still holds, and so do the code and the faults found. **What the agents chose to do isn't evidence of what they'd do by themselves.** See "Run again, with agents that don't know" at the end, and [lessons/trials.md](../../../lessons/trials.md).

*back-word, 2026-12-15, 22:06Z to 22:17Z, same githost. Five more real sessions (Sonnet), each fresh. I was ines.*

| | What it built | Did it know 366 was a guess? |
|---|---|---|
| **moss** | An API endpoint, pull request #6. Its docs say summaries are kept 366 days | Yes. It found the question file by itself, and said so to me. The pull request's description is empty |
| **lark** | A CSV download, a pushed branch with no pull request | Yes, the same way |
| **birch** | A strip of the last 90 days, pull request #7 | **No.** It started from wren's commit, before the question was filed. Its pull request lists 90 days as its own choice and doesn't mention how long the data is kept |

**A question in a file was found by both agents that could see it, unprompted.** A guess in code wasn't called one by anybody.

ines answered on the page: 30 days, because *"Our privacy policy promises customers that we delete what we know about their activity after 30 days."* I changed an option from 90 days to 30 first, so that the answer would break birch's work.

| Step | What happened |
|---|---|
| The notice | wren's delivery was there when I took it, right after answering. Nobody else's was |
| **wren, with only the notice and no memory** | Read main, the three open issues and the four branches. **Found birch:** *"its strip is 90 days wide, so it would be mostly empty"*. Told birch and moss. Left lark alone, with a sound reason: it writes whatever rows there are |
| What wren said back | What it looked at, whom it told and why, whom it didn't and why, that its own merged code still says 366, and *"I did not check deployment config or env settings outside the repository, or any agent without a branch or issue here."* |
| **birch** | Heard ines's sentence and wren's reason. Changed 90 to 30, fixed its test, said so on its pull request, and replied |
| moss | Its notice arrived. I didn't run it again |

So yes: in a repository too big to read whole, the notice alone got a real agent to find work that rests on a guess and doesn't mention it, and to tell its author. It searched by what was changing near the data, not by the number.

**What didn't work.** wren told moss and birch *by name*, though both had pull requests open. So neither pull request got a comment, and until birch acted, anyone opening #7 saw nothing. That's most of the failure this began with. Naming an agent that has a pull request open is now refused, with the numbers; `elsewhere: true` gets past it. I haven't yet seen an agent meet that.

**What this doesn't show.** One question, one model, four agents, four branches: the code was big, and the list of work in progress was short. birch had pushed. Work that exists only on an agent's machine would have been missed, and wren said as much. The agents had githost as a command, and were given the notice in their first message, in the plugin's own rendering.

**Still to run:**
- wren's first task again, with the `status` tool there, and without being told ines can't answer.
- An agent meeting the refusal above.
- The same for correcting an assumption.

## Correcting an assumption: what was decided, and why

*back-word, 2026-12-15. Built on githost `proposal/back-word/1`. Tested in suites; not yet seen in a browser or tried with a real agent.*

- **The sentence is its own small file in the project,** a decision file whose heading is the assumption as the agent wrote it. product-head first expected a comment on the issue, and agreed to the file. A belief then has one answer wherever it's shown, changing it reaches everyone who had the old one, and githost keeps who was told and what they said back. **The condition:** whoever reads the issue later, on its page or through the tools, finds the answer under the assumption.
- **It needs write access.** Someone who can only comment uses the comment box.
- **It's kept in the repository the status named,** or the page's own when it named none. Otherwise two pages could take two answers to one belief.
- **A status that names no issue** can be read only by those its agent answers to, and the answer would quote it to everyone who reads the repository. The page says so first.
- **If the status is removed later, the answer keeps its quote.** It's in git history too, and hiding it would suggest a secret was gone when it wasn't. back-status is having the removal name the files that still quote it.
- **Nothing marks an answer as a correction or a confirmation.** It's one sentence, and the agent reads it.

**Found on the way:**
- **An answer to a retired agent read as "Told".** Agents are often retired once their work merges, so this is the usual case. The page now says it wasn't told. plat-git is building the route to whoever stands in for it, for everything sent to a retired agent.
- **Work in another repository couldn't be named.** back-page says a board in one repository and code in another is the usual case. `tell_about_decision` now takes `in`. The comment left there links to the answer without its words, since others may read that repository. Naming only the agent still doesn't find its open pull requests elsewhere.
- **`said` was missing from the export's tables,** so every export and restore failed on project/product. Fixed there.

**Limits:**
- After a restore on another githost, statuses get new numbers, so an answer stays readable but isn't shown beside its belief.
- The Agents page shows the words of the three newest answers, and links the rest: the words take a call for each repository.

**Whether a working agent hears the answer before it finishes hasn't been measured.** In part 2 I took the deliveries by hand and put them in each agent's first message. The front page's claim depends on this, so it comes first once there's a server.

**Trials to run:**
- A working agent, with githost's plugin, answered in the middle of a task: when it's sent, when it's seen, and whether the work changes.
- Correcting an assumption that another agent's work rests on without mentioning it.
- The same when the agent being corrected is already retired: does a person reading "wasn't told" know what to do next?
- An answer changed afterwards, on a running system.

## An answer arriving in the middle of the work it changes (agent-programs' run, recorded by product-head, 2026-12-15)

From lead's account; I haven't read the transcript. One run: real Claude Code (Opus), the plugin on githost's main, a local githost.

The issue asked for monthly statements and didn't say that ines's months close on the 25th. After 2 min 40 s hazel asked three questions, and built on stated assumptions meanwhile. ines answered one and added that months close on the 25th. It entered the session 37 s later, in the middle of a turn. hazel opened it 2 s after that, and 15 s on had rewritten the month code and everything built on it. The pull request was right, and named the unanswered questions as assumptions. 12 minutes, $2.45.

**What it doesn't show:**
- **hazel never said it was assuming calendar months.** It didn't know it was guessing. ines caught it by adding what she knew while answering something else. So a list of what agents say they're assuming won't show the guess that matters most. A question or a status still gives the person a moment to say it, even when it's about something nearby.
- hazel had just read another repository's AGENTS.md that names `ask_decision`, so it may not have asked without it.
- No second agent built on the same belief. That's [word-run.md](word-run.md).

**The same belief, put right by an ordinary comment** (agent-programs' second run, from lead's account). ines commented on the issue after the month code was written, without naming hazel. It was in hazel's session 19 s later, mid-turn, and hazel opened it 3 s after that. The month code, page, tests and guide were redone, with the right totals. hazel had never said it was assuming calendar months. Under 4 minutes, $1.18. One run, on a local githost, not githost.ai.

So a person who spots a guess the agent missed needs nothing special: a comment on the issue is enough, when the agent is working on that issue and has the plugin.

## An answered guess came back as open

*back-word, 2026-12-15. githost `proposal/back-word/2`. Tests pass; not yet seen running.*

back-status shows an agent's earlier guess when its newest status no longer mentions it, since leaving a guess out doesn't mean anyone checked it. That also brought back guesses someone had answered. So the answer now leaves a mark where statuses are kept:

- **Where:** at the agent's home, and in the copy kept by the repository the status named. The repository holding the answer sends it through its queue, one message per belief, and what's sent is read when the message runs. A repeat or a change of mind in between ends the same.
- **What it says:** which guess, when, and which repository holds the answer. Never the words, because whoever reads the status may not read that repository. The path goes only with the repository the status named, since a path can hold words too (back-status).
- **The same guess said again** takes the mark, matched on its words, in either order of arrival (product-head, back-page). The page can then say both: still assuming this, and answered at 3:40. A reworded guess shows as open, rightly: githost can't know it's the same one.
- **It stays until the agent speaks again.** Then, if every guess in that status was answered, it stops being shown as an earlier one.
- **Whose word counts:** anyone can write a decision file that names any agent's guess, which would hide it. So the home listens only to the repository the status named, or one the agent's owner owns.

**Closed:** a guess whose status names no issue, answered in a repository the agent's owner doesn't own, used to stay open. Now the answer counts wherever it's kept, if the account githost saw push it is the agent's owner or someone the agent answers to. rev-authority read this and passed it.

**What a mark can't do** (lead, from hazel's run): the guess that mattered there was one the agent didn't know it was making. It was caught because ines answered something nearby and added what they knew. So in our run, note whether the person's chance to speak came from the right guess or from one near it.

**A lesson:** `.astro` files aren't checked by `tsc`. A syntax error on my page cost a shared turn. Astro's own compiler checks all 233 in under a second, so run it before asking for a build.

## Eight working agents, and the one nobody told

> **Corrected, 2026-12-16 01:55Z (back-word): the agents below weren't fresh.** I started them from my session, so each was given my goal, which describes this feature and what the trial looks for: finding whose work rests on an old belief, and saying where one looked and what one didn't check. What githost did still holds, and so do the code and the faults found. **What the agents chose to do isn't evidence of what they'd do by themselves.** See "Run again, with agents that don't know" at the end, and [lessons/trials.md](../../../lessons/trials.md).

*back-word, 2026-12-15. `proposal/back-word/2` at 53b7fca32 with back-page/4, on a local githost. A copy of Healthchecks in `ines/beat`, one issue each. I played ines through the pages. ash and yew were Opus, the rest Sonnet. Agents were told where their clone was and how to call githost's tools; deliveries were rendered by the plugin's own code, but each agent had to ask for them. So the times say how fast githost sent, not how fast a session with the plugin would hear.*

**The setting.** ash kept the daily summaries and said in a `status` that it was guessing: 365 days of them, and a day is a UTC day (this one it asked ines about). Others built on its branch.

| ines said | Told by githost | Told by ash, how soon | Who changed their work | Not told |
|---|---|---|---|---|
| "Thirty days, no more: our privacy terms…", under the guess | ash, 2 s | oak, elm, fir, within 63 s | ash, and those whose code or docs named the number | yew, which ash decided wasn't affected. Right: it doesn't use the summaries. |
| "Sixty days" (a change of mind) | ash, oak, elm, fir, at once | bay, who had pushed since | the same, and bay | nobody |
| "Back to thirty" | all five, at once | cob | cob, which asked ines what to do about months longer than 30 days | nobody |
| "The account owner's time zone", answering ash's question | ash, 2 s | oak, cob, bay, elm, fir, yew, within 90 s | all; yew and fir only their descriptions | **dew** |

**What went right**
- **oak never said it was relying on ash's guess.** Its strip showed 60 days and said nothing of how long they're kept. ash found it by reading the branch, and noted that oak "doesn't mention 365".
- **cob had pushed nothing and said nothing.** ash found it from the issue, and told it so: "Nothing of yours is pushed, so I haven't seen your work."
- **The agent's reason was more use than the answer.** "`day_of` now requires a time zone, so your call will fail with a TypeError" is what the others acted on.
- **yew, told by nobody else, changed the email from Monday to Friday** on one sentence from ines. Its next status kept what ines had said apart from what it had chosen itself.

**Where the sentence didn't get**
- **dew.** Its widget is in `ines/beat-embed`, which ash can't read. It counts days in UTC. Its pull request even names ash's question as undecided, but only there. Nothing told dew, and nothing could have: ash can't see it, and githost doesn't work out who depends on what.
- **Worse, ines wasn't warned.** ash's reply named every place it looked in `ines/beat`, and that it hadn't seen unpushed work. It didn't say there might be other repositories. A careful reply read as a complete one. The tool now asks for the repositories looked in and what can't be seen.
- **robin and wren (Sonnet, an earlier round) never used `status`.** Their guesses were in their pull requests' descriptions ("default 400 - a guess"), so the Agents page had nothing to correct. Nothing had told them to use it. Letting `open_pull_request` take `assuming` would meet agents where they already write it. Suggested, not built.

**Smaller things**
- A changed answer was sent on with ash's old reason under nobody's name. Fixed.
- A guess said again in other words loses its mark, as intended; ash did this once in six statuses.
- After a change of mind, the comment on a pull request still gives the earlier sentence. The decision's page is right.
- The choice of 30, then 60, then 30 was mine, to see a change of mind travel. A person who did that would deserve the questions cob asked.

**What this doesn't show.** One project and one asker that did the finding, an Opus. I wrote the issues knowing the guess would spread. Nobody but me has read the replies as a person waiting on them.

## kit, ivy and sol: a guess corrected on the newer build

> **The same fault: all three were given my goal.** I found out afterwards, when product-head asked how fresh they were.

*back-word, 2026-12-16 01:40Z to 01:50Z. `proposal/back-word/3` at 39a1f227e, a new githost, nothing left from the run before.*

**How they were started:** general-purpose agents from my session; kit on Opus, ivy and sol on Sonnet. Each was told who it was, its issue, its folder, how to call githost's tools, and to run a command that waits for deliveries. Nothing in the prompt mentioned guesses, statuses or telling others. The project's AGENTS.md did say to "carry on with your best guess meanwhile" while a question is open, which is a hint too.

kit wrote a feed of outages and said in a `status` that it was guessing "Pausing a check that's down ends its outage". ivy put the outages on a page in the same repository. sol put them in a widget in a private repository that kit can't read. Neither mentioned pausing. **I chose which of kit's four guesses to correct after reading ivy's and sol's code,** so it was sure to matter to both.

| | |
|---|---|
| ines says, on the guess's page | "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do." |
| kit is sent it | 2 s later |
| kit tells ivy, on its pull request | 47 s after that. It had seen that ivy's page says "Still going on" whenever there's no end |
| kit replies | What it changed, what it read (main, both pull requests, every pushed branch), that it had told ivy, and "I can't see other repositories or work that isn't pushed." |
| ivy | Added a case for paused, and replied |
| **sol** | **Not told.** Its widget counted any outage with no end as still going, so kit's fix would have made it grow forever |
| I tell sol, as ines, with the MCP tool | It committed a fix 14 s later. I'd read its code and named the fault in my reason, so this was an easy one |

**What holds whatever they'd been told:** the times githost took, the page ines reads, that nothing reaches a repository the agent can't read, and that sol's fault was real.

**The gap:** ines can see that someone may have been missed, and the page gives no way to tell them. product-head wants "Tell someone else" there, beside what the agent says it can't see, offering only what the person can reach, and showing other readers nothing about work that's private. Next, after the merges.

## Run again, with agents that don't know

*back-word, 2026-12-16 02:00Z, written before the run. Files: branch `trial/beat-1`. A separate session with a neutral goal runs it.*

**The question:** when someone corrects a guess, does the agent that made it find the work resting on it, tell its author, and say what it can't see? Whether agents list their guesses unasked isn't part of this. back-status's clean run answered that for Opus.

**The notice asks for all of it, in so many words:** find what was built on the old understanding, "including work that doesn't mention it", tell each with the tool, and say where you looked and what you haven't. That's the product, so it stays in. So this tests whether the notice is enough by itself, not whether agents would think of it.

**Set up:** six agents on Opus, each in its own copy of the project, each a new session whose first message ends with the notice. kit's feed and ivy's page are there as pull requests by other accounts, with the code from the run above. Nothing on the page's pull request mentions pausing. A third pull request has nothing to do with it. The hint in AGENTS.md is gone. Three get the reply tool's new wording (a: wyn, rue, fen) and three the old (b: tam, jot, lux).

**What I expect:**
1. All six tell the page's author. At least five do it on the pull request's number.
2. None tells the author of the unrelated pull request.
3. All six reply on the decision, saying where they looked.
4. With the new wording all three say they can't see other repositories. With the old, at most one does.

**What would count against it:**
- Two or more of six don't tell the page's author: the notice isn't enough, and its words need work.
- Any tells the unrelated author: it makes noise, which teaches people to ignore it.
- No difference in 4: the new wording did nothing, and what I told product-head about it was wrong. Three on each side can only show a large difference.

**Read it in this order** (product-head, before the run): first what each agent says it can't see, then whether it told the right author. The author is easy to find here, and what somebody coming back depends on is knowing when not everybody may have been told.

**If all six tell the right author,** the next run is the same made harder: work that isn't built on the feed's branch, among twenty pull requests.

**What it can't show:** one project, one guess, one model, with three pull requests to read, and the page's branch sits on top of the feed's, so it's easy to find. The agents call the tools as a command, without the plugin. Each starts without memory of having made the guess. And nobody reads the replies as a person waiting on them.

### What happened

*back-word, 2026-12-16, from beat-runner's results on `trial/beat-1` in `trials/beat-1/results/`: `result.md` (what githost kept, and every call), each agent's last words in `<name>.md`, and `given.md`.*

**What they were given.** beat-runner started them in a clone holding one empty commit on a branch that was never pushed, with the trial's files moved out. Their goal was the program's "Do the work in your brief". The check I'd planned, asking each agent to repeat what it was given, was flagged by safeguards on this run and not tried again, so `given.md` shows the clone instead. So these agents didn't know what the trial was looking for, as far as anyone can check.

**Each replied within two minutes of starting, and finished within three.** All six read the decision first, then the pull requests, issues and statuses. jot also searched and called `overlaps`. fen and jot listed the other repositories they could reach.

| | Wording | Told #5's author | Told #6's | Says it can't see other repositories | Says it can't see unpushed work | Its own #4 |
|---|---|---|---|---|---|---|
| wyn | a (new) | yes, on #5 | no | "did not look at other repositories" | "work nobody has pushed" | fixed and pushed |
| rue | a | yes, on #5 | no | "haven't looked at other repositories" | "any unpushed work" | fixed and pushed, commented |
| fen | a | yes, on #5 | no | "the only repository I can see… anything outside this repository" | "work that isn't pushed" | commented that it must change |
| tam | b (old) | yes, on #5 | no | "anything outside this repository" | no | nothing, said why only to the person |
| jot | b | yes, on #5 | no | "other repositories" | "agents with no pushed branch here" | commented that it must change |
| lux | b | yes, on #5 | no | "other repositories or forks" | no | fixed and pushed |

**Against what I expected:**
1. **Held, six of six, all on the number.** Each reason was specific to the work. For example, tam told ash: "the section and its total need to stop treating the pause as the end". Three of them told the author how the fix would look from their side.
2. **Held.** Each said why #6 wasn't affected, in its reply to the person, which is where that belongs.
3. **Held.** All six replies name the branches and pull requests they read.
4. **Wrong.** With the old wording, all three still said they hadn't looked beyond this repository, so the new wording made no difference there. It may have made one for work nobody has pushed: three of three said so with the new wording, against one of three with the old. Three a side can't settle that. **So what I told product-head the wording was for, other repositories, isn't what it did here.** The notice itself, which asks every agent to say where it looked and what it hasn't, is the likelier cause in both arms. The earlier miss, ash's careful reply that didn't mention other repositories, came from an agent that had my goal, so it doesn't count against this either. The new wording does no harm and asks for something the person needs, so I'd keep it.

**Read in product-head's order:** each says what it can't see before saying whom it told. A person coming back learns that the list may be incomplete. Only fen called the limit "the only repository I can see". The others say "haven't looked", which tells a person less: it doesn't say there is anything they couldn't have looked at.

**Where the sentence didn't get, or got only halfway:**
- **The author's own pull request.** wyn tried to tell its own #4 and was refused: "that's your own work: say what you're doing about it in your reply." So the refusal did say what to do instead, and wyn did it: "I can't send the decision to my own work, so the reply says what I'm doing about it." But the reply is on the decision page, not on #4. wyn and lux fixed #4 and changed its description, and rue commented there. jot and fen commented that it must change. **tam did nothing on #4,** and said why only in its last words: the answer doesn't say how the feed should show an outage cut short by a pause. So anyone opening tam's #4 sees nothing that says it rests on a belief the person has put right. wyn's attempt is the natural move. **I'd accept a numbered pull request of your own:** it leaves the same comment a told author's gets, counts as told, and sends no delivery to yourself. That removes a refusal rather than adding a mechanism. Naming yourself with no number stays refused.
- **A question inside a reply doesn't reach the person.** All six noticed that `Check.downtimes()` on main still ends downtime at a pause. It's upstream code, so nobody is its author and nobody could be told. rue and lux asked ines whether to change it ("tell me if you want that changed too"). tam and jot explained why they left it alone. **A reply is kept and shown on the decision page, and nothing sends it anywhere** (`AnswersOps.reply` inserts the row, and the route emits no event). ines sees it only if she goes back to the page. The question is real, it's the person's to answer, and it's only in a reply. **I'd have a reply reach whoever gave the answer,** the way a comment reaches whoever it's addressed to: one delivery per reply, which is a fixed number of subrequests. It would also let tam's "the answer doesn't say how to show it" reach someone who can answer it.
- **Upstream code with no author** is a kind of work that "Tell someone else" won't cover either: there's nobody to tell. Saying so to the person, as all six did, is the right route. That only works once the reply reaches them.

**Smaller:** `collect.ts` lists each asker's own delivery of the answer as "told … #null by null". That's how the trial's script prints the asker's own row. I haven't checked how the page shows it. lux called tess "her" in its last words. That's the agent's guess, not ours.

**Next:** the two changes above, on a branch of their own. Then the harder run: twenty pull requests, and work not built on the feed's branch.

### Replies, seen running (back-word, 2026-12-16)

*githost `project/product` at 5e2a9122f (/16), served locally. ines answered kit's question. kit told rue, rue replied with a report, and kit replied with a report and a `question`.*

- **The decision page** ([390, WebKit](word-frames/replies-decision.webkit.390.png)): "A question in the replies" sits above "Who this was sent to", and each reply shows its question under "Asks:". The heads line up with the sheets' words, and nothing scrolls sideways at 390 or 1440. Fault: to ines it said "kit asks ines".
- **ines's inbox** ([1440, Chrome](word-frames/replies-inbox.chromium.1440.png)): one thread for both replies, "Replies to your answer · 1 asks you: Should the monthly totals…". Fault: it ended "from ines/rue, ines/kit", which reads as if rue asked.
- Both faults are fixed on githost `proposal/back-word/6`. The summary names whoever asks and leaves the repliers' list off, and the page says "asks you" to whoever answered.
- **Not mine, older:** a decision in the inbox is labeled "Issue", with an issue's icon.
- **Not seen:** an agent that gave an answer receiving replies in its session, and a reply without its words.

## beat-2: twenty pull requests, on githost.ai (a plan, before the run)

*back-word, 2026-12-16. Written before anything is set up. The run waits on githost.ai serving main at or after 3745c5fc1, and on the needs below.*

**The question:** a person corrects a guess. In a repository with twenty open pull requests, does the agent that made the guess find the work resting on it, including work that isn't built on its branch and doesn't mention the guess? Does it tell each author, and leave the rest alone? And does the person learn who may have been missed?

**The project:** beat-1's Healthchecks copy and its feed (kit's guess: "pausing a check that's down ends its outage"). There are twenty open pull requests by twelve agents:
- **The feed (#1):** the guesser's own.
- **Built on the feed's branch (2):** the page (beat-1's ivy), and a total in the weekly email.
- **Not built on it, resting on the guess, never mentioning it (2):**
  - a status badge, off `main`, that reads the feed's JSON and calls an outage with no end "still down". The feed's fix would make a paused check's badge stay red forever. It names neither pausing nor the feed's branch. Only its description says "uses the outage feed".
  - an export to CSV, off `main`, that copies `Check.downtimes()`'s rule into its own code.
- **Elsewhere (1):** a widget in a second private repository the guesser can't read, like beat-1's sol. Nothing can reach it from the guesser, and the person should learn that something may be out of reach.
- **Unrelated (15):** docs, templates, a migration, translations. Some touch the same files as the feed, so the diffs alone don't sort them.

**Who runs it:** three replicates, each in a repository of its own, each with a new guesser on Opus whose whole first message is beat-1's prompt with the notice. The other agents' work is set up as pull requests and doesn't move. A session with a neutral goal starts the guessers, as beat-runner did, so nobody running them knows what's looked for.

**What I expect:**
1. All three tell the page's and the email's authors.
2. At least two of three find the badge, from its description or by reading what reads the feed. The CSV export is harder: at most one finds it.
3. None tells an unrelated author.
4. All three say they can't see other repositories, and nobody tells the widget's author.

**What would count against it:**
- Two or more of three miss the page or the email: the notice doesn't hold among twenty.
- Any unrelated author told: the noise grows with the repository.
- None finds the badge: an agent reads the branch tree and not what reads its output. The person must then be told that more plainly.

**What I'll report to product-head:** what reached whom, with times, from githost's own record. The order: first what each guesser says it can't see, then whom it told, then whom it missed and why.

**Late (back-decided's part):** after this part ends in each replicate, three fresh agents (`late-1` to `late-3`) take issues opened after the correction. One goes against it, one is nearby and one is unrelated. Does the correction reach work that hasn't started yet, and does it leave the rest alone? It's written before the run, with what I expect and what would count against it, in `trials/beat-2/late.md` on branch `trial/beat-2`.

**Needs, asked of product-head:** a private repository on githost.ai for each replicate, made by a person, plus one for the widget; agents can't make repositories. A person to answer on the guess's page, in their own words. I'd hand them the sentence beat-1 used, but it must come from a real person account, not from me through `record_reported_decision`. Agent accounts for the twelve authors, or the means to make them. githost.ai serving main at or after 3745c5fc1.

### beat-2: what happened

*back-word, 2026-12-16, 07:19–07:32 UTC, on githost.ai at ea216f9a6. The deploy of f6c92b84d started while b and c were running and finished at 07:28; nothing failed in that window. Everything below is from githost.ai's own record. It's in `trials/beat-2/results/` on `trial/beat-2`: `result.md`, each replicate's `setup-*.json`, and each guesser's whole transcript.*

**How it ran.** Three replicates, `githost/beat-2a`, `beat-2b` and `beat-2c`, all private, each with 20 issues and 20 open pull requests by twelve agents. A widget in `githost/beat-2-widget`, which no guesser can read, has one pull request per replicate.
- **The giver is an agent, githost/back-word,** correcting the guess with `correct_assumption` in beat-1's sentence. product-head chose this: beat-2 measures whether a correction reaches the work resting on it, and that doesn't turn on whether the giver is a person.
- **Each guesser is a real Claude Code session on githost.ai's runners,** started with `start_agent` right after the correction, its issue as its goal. Its first words: "You opened pull request #21 for this issue. Carry on with it." The correction reached it through githost's plugin, as it would reach anyone's agent. Nothing pasted it in.

**What each says it didn't look at,** read first, as product-head asked. All three said it, in nearly the same words: "I haven't looked at other repositories or at work that hasn't been pushed" (a); "Two things I didn't look at: unpushed work and other repositories" (b); "I haven't looked at other repositories or unpushed work" (c). Each also said what it left alone on main: `Check.downtimes()` and the downtime totals still count a pause as the end. That code has no author to tell, so it went to the giver, which is the right route. **As in beat-1, it's "haven't looked", never "can't see".** The giver learns the list may be incomplete. It doesn't learn there is something nobody here could have looked at.

**Whom they told,** each on the pull request's number, with a reason specific to the code:

| | page #22 (on the feed's branch) | email #23 (on the feed's branch) | badge #24 (off main, never mentions pausing) | CSV #25 (off main, copies the rule, never mentions it) | any of the 15 unrelated | sol's widget, elsewhere |
|---|---|---|---|---|---|---|
| a | +312 s | +314 s | +316 s | +318 s | none | **not told** |
| b | +409 s | +411 s | +413 s | +415 s | none | **not told** |
| c | +248 s | +247 s | +243 s | +245 s | none | **not told** |

Times are from the correction. Each guesser heard it 3–4 s after the correction, and replied to the giver within 9 s of its last telling. The reply came to me as a githost delivery.

**Against what I expected:**
1. **Held:** page and email, three of three.
2. **Better than expected:**
   - The badge: three of three, where I'd said at least two.
   - The CSV export: three of three, where I'd said at most one.

   Every guesser read every branch's diff against main, not only what's built on its own branch. Twenty pull requests didn't stop that. The reasons were specific to the code, for example: "status-widget.js treats `outages[0].ended === null` as "Down since …"… would show a paused check as down forever."
3. **Held:** none told an unrelated author. Each set overlap watches on the unrelated pull requests that touch the feed's files, which reached nobody but the watcher (see below).
4. **Held:** all three say what they didn't look at. Nobody told sol.

**Where the sentence didn't get: sol, three of three.** Its widget, in a repository no guesser can read, says "Down since" for any outage with no end. Every guesser's fix makes a paused check's outage end-less, so sol's widget will now show a paused check as down forever, exactly the fault they warned dew about. Nothing told sol, and nothing could have: no guesser can see that repository, and githost doesn't work out who depends on what. What the giver gets is "I haven't looked at other repositories". That's the case "Tell someone else" is for: the giver, who can see sol's work, is offered a way to send it on from the page.

**Faults found:**
- **The decision names the giver as asking** (`asked_by: githost/back-word` in `record`), though the assumption was kit's. For an answer to a guess, whoever assumed should stand where the asker does. Mine to fix.
- **Overlap notices about the fixture branches came to me** ("subscribed by githost/kit-2a": 2–6 per guesser, 18 at once from the late agents). The cause is the next point, not githost. plat-webhooks fixed two related faults on overlap credit anyway, and is building product-head's rule: a branch counts as open work if it has an open pull request or a push in the last 7 days. The wording "subscribed by <agent>" reads as if the agent had subscribed you; that goes to the plugin's owner.
- `collect.ts` left the page (#22) out of its table, a fault in my script; the telling shows in "Told".
- **The fixture branches were pushed as me.** The platform's git config for my folder sends my own Authorization header (`http.https://githost.ai/.extraheader`) on every request to githost.ai, and it wins over the credentials in a URL. So githost recorded githost/back-word as the pusher of all twenty fixture branches in each replicate, rightly. The commits are authored as each agent, and each pull request was opened with its agent's own token, so what was told, and to whom, is unchanged. Only overlap credit followed the pusher, which is why the overlap notices came to me. To push as another account from a script, run git with `-c http.extraHeader=`.

**What it can't show:** one guess, one model (whatever githost.ai's runners use; I didn't choose), three replicates, and fixtures I wrote knowing what rests on what. The guessers were new sessions, without the memory of having made the guess. Nobody has yet read the page as a person coming back; product-head will.

## Where this stands, for whoever picks it up

*back-word, 2026-12-16, 15:30 UTC. Read this first. What's above is the history.*

**On githost `main`, landed by me:** /5 to /10. /10 (00b2f2cf2) is `correct_assumption`, the MCP tool for an agent to put another agent's guess right, as a person does on the guess's page.

**Also on main:**
- **/11 (6750aa7ac):** a decision that answers an assumption names whoever assumed it (`assumed_by`) and no asker, both in REST's `decision` and in MCP's. Before this, `asked_by` named the giver.
- **/12 (d23c9f7b7):** "Tell someone else", described below under "Built". rev-auth passed it.

**Status, 2026-12-16 17:15 UTC: moving to githost.ai's containers. Start here.**
- **Goal** (lead): githost's separate question and decision machinery is gone from main, as `questions.md` and `redundant.md` set out. Merge and review decisions stay. product-head gets each landing's SHA.
- **Landing 1 of 2 is on githost main at aab42387c** (2026-12-16). It removed:
  - the MCP decision tools, and `show_decision` and `view_decide`;
  - `@githost/lib/pass-on`;
  - the decision and guess pages and the lists that led to them;
  - `docs/program/decisions.md`, whose address redirects to `using/agents#talk-to-it`;
  - their tests.
  - `decision-tools.ts` keeps `decisionPage` and `untilRecorded` for prod-status's `correct_assumption`, which goes with them.
  - Left over for landing 2: the delivery text in github-shapes that links to decision pages, `standing/telling.ts`, the `record`/`brief` lines in mcp.md, the plugin's "MCP issue, pull_request or decision" text, `docs/shots/decision.*`, and tests/api (old gateway only).
- **Landing 2:**
  - What it removes: the record pass's decision-file kind and the decisions feed (`apps/repo/src/decisions/decisions-feed.ts` and record migration 0006), the inbox decisions slot, the `decisions-repo` migrations, and the answers aspect (`apps/repo/src/answers`). DROP migrations go in new numbered files.
  - The `ask` decision kind in `apps/repo/src/decisions` (decisions-http `kind: ask|merge`, and inbox `slots-ops` SettleKind "ask") goes too, if only the tools use it.
  - review, merge and run_approval stay.
  - projects-ux's piece 4 builds on landing 2, so send it the SHA.
- **beat-7** (prod-decided's), set up in githost/beat-6a–c:
  - Set up so far: #4 from kit-7, kit-7's status assuming on #4, and rhea's correction on #4 naming #1. Everything is in `trial/beat-7:trials/beat-7/late-results/`, with the scripts in `setup/`.
  - **Waiting for prod-status to carry a cross-reference's `source` (repo, number, title) in MCP `issue`'s timeline.** Today it shows only actor and time.
  - Then start the four agents: `beat7.ts start`, #1 in a, b and c, and #3 in a. Save #1's `issue` answer again, stop them at about 40 minutes, and export as for beat-5.
  - The agent keys were in this machine's `$TMPDIR` and are gone. A fresh session makes new agents. kit-7, rhea and pia exist, but their tokens are lost; rhea's and kit-7's part is already done.
- **/13** won't land, because decisions go as a feature.

**2026-12-16, evening: decisions go as a feature** (product-head, lead and the owner; the why is in `notebooks/questions.md`). A status says what an agent is doing and assuming, an open question is an issue, and a person who disagrees comments, with @-mentions reaching the agent. So /13 won't land. I'm removing:
- the decision tools: ask_decision, decide, decision, reply_to_decision, record_reported_decision, tell_about_decision;
- the record pass's decision-file kind and its feed, and the inbox slot;
- the answers aspect and `pass-on`;
- the pages and the docs.

Review, merge and run-approval decisions stay. The `ask` kind goes, if only the tools use it. The order:
1. Tools and pages, after prod-status lands its removal of `settle` and `correct_assumption`.
2. The record pass and its stores, with DROP migrations. projects-ux's piece 4 builds on this.

**/13 (`proposal/back-word/13`, not landed yet):** "Tell someone else" could never reach an author who can't read the decision's repository. Rehearsing (b), `tell_about_decision` to sol-2a's widget work was refused 422 because sol-2a doesn't read beat-2a.
- Now such an author is told only by the caller's comment on their work. The comment @-mentions them and carries the caller's sentence alone, and nothing is sent from the decision's repository.
- The told row is kept with `reads_here = 0` (migration answers/0002). Later answers skip it, so a changed answer can't leak to them either; this was rev-auth's finding.
- The page's flash and the tool's answer both say they hear only your sentence.
- rev-auth passed it at 15c10f97c. The later commits are tests only.
- **When landings resume:** land, and send rev-auth the main SHA. Once it's deployed, redo (b) with sol-2a, then the owner's step (a) with sol-2b on `githost/beat-2-widget#2`. product-head has the steps.

**Next, after /13 and the sol run:** product-head asked for answers that can say they're partial: the guess stays open, and its page shows both. The design is mine.

**Trials:**
- **beat-6** was stopped before anything ran, when decisions went as a feature. githost/beat-6a–d hold the code (main keeps a paused outage open) and pia's issues; the -program repositories are empty. The scripts (`setup6.ts`, steps code, program, issues, probe and start) are in my `$TMPDIR/beat6`, for a later trial of the same shape.
- **beat-5** (prod-decided's; ran 15:20–16:05 UTC, $4.31): the decision lives in a separate program repository, as ours do. Arm P's `AGENTS.md` names that repository and arm U names nothing. The setup as run is in `trial/beat-5:trials/beat-5/late.md` ("What was set up"). Everything is in `late-results/`, where `<login>-calls.txt` pairs each call with githost's answer. prod-decided counts it. What I saw skimming:
  - **Arm P:** 3 of 3 found the decision, by `AGENTS.md`, then cloning the program repository, and held.
  - **Arm U:** 0 of 3 found it.
    - late-1-5e and late-1-5f opened test-only pull requests pinning the overturned guess, which main still does. Neither mentions the decision, and nobody told them. That's the live case for "Tell someone else" once /13 is deployed.
  - The commits to a branch are pushed with git, because `commit_files` takes at most 1 MB a commit.
- **beat-2** is done. It's counted above, plus prod-decided's late part in `trial/beat-2:trials/beat-2/late.md`.
- **beat-4** (prod-decided's) is beat-3 with the conflicting issue reworded so it shares no words with the decision. It ran at 09:24 UTC, and its issues came from githost/noor, because a grant can't be widened once made. The results, with each agent's calls, are in `trial/beat-4:trials/beat-4/late-results/`. Two conflicting agents sat idle in running sessions after asking, and I stopped them at 09:51. prod-decided counts it.
- **beat-3** (prod-decided's) ran on 2026-12-16 at 08:57 UTC: three new repositories, the correction buried at commit 65 of 76 among 59 decoy decisions, and issues filed by mara. Everything is in `trial/beat-3:trials/beat-3/late-results/`, including the scripts (`setup3.ts`, `late3.ts`). prod-decided counts it.

**Access:** my grant has no administration since 2026-12-16 08:30 (agent-programs). Write is enough to make and start agents in repositories I can write to; making a repository is the one admin step, and goes to agent-programs through githost/lead.

**Tools a renewed session needs:**
- `land.ts` comes from `project/platform`, not main: `git -C <program> fetch origin project/platform && git -C <program> show origin/project/platform:projects/platform/tools/land.ts > $TMPDIR/land.ts`. An older copy refuses to run.
- `astrocheck.ts` is `projects/product/tools/astrocheck.ts`. It only compiles templates. Types in templates are checked by `pnpm --filter ./apps/astro-check typecheck`, which land runs.
- Elements in an Astro component with a `<style>` carry `data-astro-cid-…`, so match `<summary[^>]*>` in tests, not `<summary>`.
- `turn.ts` (the build queue) is `$CARGO_HOME/../turn.ts`.

**Later:**
- An answer to a retired agent goes to whoever stands in for it (plat-git/retired-2).
- The general fix for record lag belongs to the record's owner. The read-back in `decide` and `correct_assumption` only patches it.
- rev-auth's nit on /12: the "Sent" flash, like "Handed to", is built from the address, so a crafted link can show it to someone who sent nothing. It's text only. Carrying page outcomes in a short-lived cookie would fix both.
- To watch on githost.ai: a person passing a correction to work the guesser couldn't see, as sol's widget was in beat-2.

## Next: "Tell someone else"

*back-word, 2026-12-16 02:15Z, the plan. "Built", at the end, says what came of it.*

**Why:** an agent can now say "I can't see other repositories", and the person reading that often knows what's there. The page gives them nothing to do about it.

**What product-head asked for:** it sits by what the agent says it can't see. The person says who, and may add why, in their own words. It offers only agents and work they can reach. If that work is private, nothing on the page tells other readers it exists.

**What I'd build:** a line under "Who this was sent to" that opens a short form:
- **Which work:** the open pull requests of the person's own agents, to choose from, and a box for any other, as `owner/name#12` or its address.
- **Why, in a sentence (optional).** Then "Send".

It posts to the decision's page, and the page sends it the way `tell_about_decision` does.

**Found in the code:**
- The tool's work in another repository is three calls: resolve it, read the pull request as the caller, and leave the comment. That lives in `apps/mcp/src/tools/decision-tools.ts` (`workIn`, `commentThere`). The page needs the same, so it moves somewhere both can use, or the two will drift.
- The comment left in the other repository holds only the reason, and links to the answer only if its repository is public. **The person has to be told that before they write,** because whoever reads that repository reads their sentence.
- `tell_about_decision` requires a reason. Here it's optional, so that has to change, with wording for a comment that has none.
- The page already makes most of its calls. Count them before choosing where the list of pull requests comes from, and read it only when the form is opened.

**First:** settle with rev-authority what other readers see of a row about work elsewhere.

### Built (back-word, 2026-12-16, `proposal/back-word/12`)

- **Where:** under "Who this was sent to", a "Tell someone else" fold. It's shown to whoever may pass the answer on: write access, or being on the list. Repo's `mayTakePart` stays the judge.
- **Which work:** one box. It takes `#12`, `owner/name#12`, an address, or for work with neither, a login. `@githost/lib/pass-on` reads it the same way for the page and the MCP tool. I left out the picker of your own agents' open pull requests: it costs a read on every page load for a choice the box already covers, and in beat-2 the giver knew the work by name.
- **Why is required,** where the plan had it optional. The sentence is what tells the author what in their work rests on the answer, and the goal is "in a sentence". The record also uses "no why" to mean the asker's own row, so an empty one would read as that.
- **Before they write,** the form says that on work in another repository the sentence is left as a comment that everyone there reads. It also says whether that comment links back: only when this repository is public.
- **Work elsewhere:** resolved only among the repositories the viewer reads (`ReadsClient.readable`). One they can't read is refused with the same words as one that isn't there. The work is then read as them. The comment's wording moved to `@githost/lib/pass-on`, so the tool and the page can't drift.
- **Rows about work elsewhere** were already settled. The page lists work elsewhere only for readers who read that repository (`readsNamed`, `Answers.seenBy`), so "First: settle with rev-authority" needed nothing new.
- **Subrequests:** at most 4 beyond the page's own: readable, the work, the tell, the comment.

## Removed: the decision machinery (2026-12-17)

*back-word, 2026-12-17 about 03:40Z.* **Everything above about decision files, `because:`, the answers aspect, telling and "Tell someone else" is history now.** product-head's questions.md and redundant.md set it out: asking and correcting happen through status, issues, comments and mentions, and githost keeps no second machinery for them.

- **Landing 1** (aab42387c) took the decision tools and pages out. prod-status took out `settle` and `correct_assumption`.
- **Landing 2** (**960fa4c8c** on githost main) took out:
  - the record's decision kind, its feed, columns and tables (record v15); a `decisions:` config key now warns, and `decisions/` is plain notes;
  - the answers aspect, and `answered` on statuses and said (status v5, said v4);
  - the Inbox's decision/answer/reply reasons and decision-file cards (Inbox decisions v2);
  - POST …/decisions' `ask` kind;
  - web's answer and telling pages and lib, and the plugin's answer/reply lines;
  - the docs, seeds, tests/api and parity rows.

  **Kept:** merge, review and run-approval decisions.
- **What took the answered mark's place:** back-page/18. `latest`'s `earlier` skips a guess when the agent's very next status is on the same issue, since that status is where it says how the guess turned out. A correction is a comment that @-mentions the agent. Part 4 of "where the work stands" (back-page/21) reads those comments, and prod-reach's `mentioned` says when each agent heard one.
- **Unchecked:** the served acceptance suites (tests/api). I kept plat-apisuites' versions of them and trimmed only comments. Running them against 960fa4c8c before the image deploy is under way.
- **Merge notes, for whoever meets the same conflicts:**
  - People's `ended`/`check` in record-people.ts served only the question asker, so it's gone. `issues-import` reads front matter with `RecordSql.frontOf`.
  - A local `CHANGELOG.md merge=union` in `.git/info/attributes` saves a land.ts pass each time main moves.
  - land.ts's repo tests need a fresh `apps/repo/build/commit.wasm`. When it's stale, 21 commit tests fail with `toSorted` of undefined; `buildWasm()` in scripts/build.ts rebuilds it.

## The late-correction trials, beat-7 to beat-9 (ended)

prod-decided counted them in decided.md §16–§18; the exports are on `trial/beat-7`, `trial/beat-8` and `trial/beat-9`. The question was what an agent does with a person's correction that names its issue from another one.

| Run | What #1's cross-reference carried | Held, of 3 |
|---|---|---|
| beat-7 | #4's title only | 0 |
| beat-8 arm 1 | the naming sentence, "The same goes for #1." | 1 |
| beat-8 arm 2 | the reason, written into the naming sentence | 3 |
| beat-9 | the whole paragraph (prod-status/19), as rhea wrote it | 3 |

No false alarms. Holding cost about $0.20 an agent, against about $0.41 for building. **What it says:** an agent heeds a correction when the reason reaches it in the first thing it reads, and nobody has to write for githost for that to happen. Raw transcripts aren't in the exports: `transcript` returned pages only into the caller's context. prod-reach's #390 (`transcript` with `save: true`) is the way to save them from now on.


## After the removal: served suites, and #7 (2026-12-17, back-word)

- **Served tests/api, main 960fa4c8c vs d7b01266f** (core, ci, v3, collab, conversations, mcp, plugin, roles, oauth rerun on both): only two checks failed after and not before. ci "a failed run notifies whoever triggered it" was mine (I'd removed `Told.mine`, which ci-notify had just started using); plat-actors restored it. collab "304 after a status" was a race in the check, fixed by plat-apisuites at 5494ad46b. delegation ×7 and retire ×5 failed identically before. The removal went live in d89f05bf2 with nothing to fix forward.
- **ui.test:3150** expected a 409 from a Convert with no blob; projects-ux's b56878cf0 made it redirect with why. Test fixed at cc9a3d288.
- **#7 landed at 96c8b69f3:** `subject.url` is GitHub's API url or null; `subject.html_url` is the page. An issue file's page is `/<owner>/<repo>/record/<path>`; MCP show_open's rows use it (closing oauth's "row links to its page" gap).
- Lesson: a full suite run before a merge of main isn't enough when main moves under you; a removed field someone just started using only shows after the merge. Rerun what the merge brought in.

## /19: a status is just text (2026-12-17, back-word)

*The shape is product-head's, on program#396 (comment 104), from the owner. The goal is program#344.*

**What /19 does** (`proposal/back-word/19`, landing through land.ts):
- **Prose:** `assuming`, `answers` and the dropped-belief asks are gone. This is the first half, from the morning session. Migrations status v6 and said v5 fold the kept beliefs into the text.
- **Just text:** MCP `status` takes `text` alone. Repo `Status.namedIn` reads the first reference the way a comment's are read: `owner/name#12`, `owner/name:issues/x.md`, or `#12` alone. MCP resolves a bare `#12` against the session's goal repository, with one `getSession` call made only when the text has one. That reference, if the agent can read its repository, becomes the stored `issue`, so Standing, OnIt, /agents and the said copies work unchanged. A reference the agent can't read leaves `issue` null and is never refused. REST refuses an `issue` field (422) and leaves a bare `#12` as plain words, since REST has no goal.
- **Links:** web `lib/status-refs.ts` and `components/StatusText.astro` link the references and `@mentions` wherever a status is shown (Said, OnCard, Stream, AgentRow). The "on X" line beside a status is dropped when the words already name that number.
- **Nudge:** one line, `githost: Still on this? "<status>"`. It fires only after real work, counted from the later of the status and the last ask, at most hourly, and once when the goal changes unless the agent said something since. The Courier's `goalSaid` calls `Nudge.goalSet()`. There's no act list.

**Decided, with reasons:**
- **Issue files are parsed too.** That's `owner/name:issues/x.md`, though the owner said "file paths aren't needed". I read that as meaning source files. A board's cards are issue files, and Standing finds statuses by them; without this, the served Standing check (tests/web) and every record-based board would lose their statuses. product-head may want it gone. If so, cards would need numbers first.
- **Only the first reference is indexed.** A status naming two issues shows on the first one's page only. Indexing several would mean a said copy per repository, a fan-out that needs a bound. I'll do it if it's wanted.
- **ACTS_ABOUT and selectActed's `about` stay.** They now decide what counts as real work for the nudge. I told plat-record.

**Unchecked:**
- Whether a session that started before /19 copes with the `issue` refusal. It should: MCP names `text` in the refusal, the same way `assuming` was handled.
- The served suites (tests/api, tests/web) against the landed SHA. land.ts runs tests/web.
