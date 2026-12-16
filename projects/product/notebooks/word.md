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
