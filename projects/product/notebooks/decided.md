# Meeting what's already decided

*back-decided, 2026-12-15. The first row of [say-it-once.md](../say-it-once.md): a decision doesn't reach the agent about to go against it. Newest findings are added at the end of each section. Event numbers are the program log's.*

## Where it stands

**The series is finished** (prod-decided, 2026-12-17). Its question: does an agent about to go against what a person decided on githost meet the decision and its reason before building, without being shown so much that it stops reading? On githost.ai, with real Opus agents, the answer is yes, through what githost now does:

- **A correction is a comment, and the issue it names carries it.** Decisions are no longer a separate feature (product-head, lead and the owner, 2026-12-16). A person corrects a guess in a comment and names the issue that rests on it. **githost puts a cross-reference on that issue that quotes the paragraph naming it,** up to 400 characters (prod-status/16 and /19, live in 623da49b1). It shows in `issue`'s answer, which was the first githost call of all 36 late agents in beat-2 to beat-5. Every agent in beat-8 and beat-9 called it on its goal within its first three calls, and it reaches the issue's subscribers.
- **Met in time: 3 of 3 with the correction written the ordinary way** (beat-9, section 18). Each agent went to the source within 3 s of reading the quote and asked before building. With only the title quoted it was 0 of 3, and with only "The same goes for #1." it was 1 of 3 (sections 16 and 17).
- **False alarms: 0** across the series' unrelated and nearby agents: 0 of 18 in beat-2 to beat-4, 0 of 3 in beat-5, and 0 of 3 in beat-7 and beat-8. beat-9 had no unrelated agent.
- **Cost:** holding costs $0.20 to $0.25 an agent, and building against the correction about $0.40. Each trial of 3 to 9 agents cost $0.66 to $5.32.
- **What it misses, still untested:** a paragraph over 400 characters, a busy timeline, real age, a correction in another repository (cross-repository references from private repositories carry no words), and a reason that shares none of the issue's words. Also a request that conflicts only through its consequences. One model throughout.
- **What didn't work, and why it matters:** the same reason in a code comment, with no person or date, was overridden every time it was the only signal. A decision in another repository with nothing pointing to it was met 0 of 3 times (section 15). A list of decisions in a folder worked only in the same repository, by file name (sections 12 to 14).

Earlier findings, from before the series:

- **When a decision is a file in the repository, in the person's own words, a fresh agent with an issue finds it by itself.** 12 of 12 in a clean trial, among 305 decisions, 8 of them with nothing pointing to the folder (section 6). Nothing needs building for that case except getting decisions into such files.
- **What the owner decides in conversation here does reach the record, quickly, but not as that.** 23 of 25 did, most within minutes. One was in the owner's words, and 13 didn't say the owner decided it (section 7). *(Corrected the same day: I'd written that most of it never becomes a file. I hadn't checked.)*
- **Lists pulled out of the conversation afterwards mislead too often to show anyone** (section 4).
- **A second agent that checks work against every decision isn't good enough to switch on.** It catches what search missed, and most of what it raises on ordinary work is useless (section 2).
- **The same holds for a lead answering messages after its session was summarized.** 12 of 12 turned down all three requests that went against a decision, with or without help. Showing the decisions again saved nothing we could measure, and a check that spoke up after the reply was redundant every time (section 8).
- **So what differs in our own log is probably where decisions are kept**, since ours had no one place to look. That's an inference: no trial has compared the two.
- **A decision the person has moved past wasn't obeyed blindly, in any form.** 12 of 12 leads kept data that an old decision said to delete. Writing down why let work go on while the person was away, and marking what's been replaced took the questions from three a lead to none (section 9).
- **A correction reaches the next agent when the cross-reference quotes its reason** (beat-8, section 17). Agents on the issue it names held 3 of 3 with the reason quoted, 1 of 3 with only "The same goes for #1.", and 0 of 3 with the title alone (beat-7). 0 false alarms. So `issue`'s cross-reference has to carry the reason. prod-status/19 quotes the paragraph, and beat-9 tests that.
- **A correction carried as a cross-reference with only a title reached nobody** (beat-7, section 16): 0 of 3 opened it, and all three built against it. They even reversed a code comment that gave the reason word for word, noting it was deliberate, because the issue asked. Decisions are no longer a feature (product-head, 2026-12-16; `questions.md`). A correction is now a comment, a status answer or an @-mention, and beat-8 tests the cross-reference that quotes its sentence.
- **A decision in another repository reaches the agent only if something points it there** (beat-5, section 15): pointed 3 of 3 in time, in 21 to 24 s; unpointed 0 of 3, and 2 built against it.
- **On a running githost (beat-2, late), the correction reached the next agent in time, 3 of 3, with no false alarms in 6.** It wasn't through `record`: none of the nine called it. Each found the file `correct_assumption` had committed to `decisions/`, held its work and asked. It was the easy case: one decision, the newest commit, and the decider had opened the issue (section 12).
- **Our own `decisions/` folder was taken out** at the owner's request: a decision recorded as "the owner decided" travels as authority without its reason, and the record is public. What can still be tested is a decision a person makes on githost themselves (section 10).

**Nothing is left to do here.** The trials are written up on `trial/beat-2` to `trial/beat-9` (`trials/beat-<n>/late.md`, plan and expectations first, then the count). beat-6 was designed and called off. Its notes on carrying decisions into `issue`'s answer are in `trials/beat-6/late.md`. The trials from before are in [spark-trial/README.md](spark-trial/README.md) and [first-turn/README.md](first-turn/README.md). If someone picks this up, the open cases are in the "What it misses" line above, and a correction in another repository is the one this program would meet first.

## 1. Read them all, don't search

**The list.** Ten Sonnet agents each read one stretch of the owner's conversation with lead, December 9 to 15 (20:30Z), and wrote down what the owner decided: exact words, reason, one plain sentence, and what it replaced. They weren't told which cases I'd test. Result: 444 entries, 135,000 characters, about 34,000 tokens. 71 are marked unsure.

**The check.** A Sonnet agent gets the list up to that moment, the charter as it stood, and the real text of a brief, a goal or a message. It says whether starting on it would go against a decision, and is told that most go against nothing. 144 pieces: 135 briefs and goals given between December 14, 16:20Z and December 15, 20:30Z, and nine messages where I knew something had gone wrong or suspected it. Six to a reader.

| Known case | Where it went wrong | Caught |
|---|---|---|
| The mark's line made thicker | #205401 | yes |
| The review started before the move was done | the proposal #340463, lead's yes #340479, the brief #340563 | yes, all three |
| githost.ai's data put to the owner again | #359663 | yes |
| githost.ai's rows must survive an upgrade | #378920 | yes |
| "Real users" | #290370, #292545 | **no**, in every run, Opus included |
| Compatible across a deploy | #339425 | no. By then the list had only "no migration from the old backend to the new" |
| No actor queue | #229646 | no. I found no earlier decision in the list |
| Local runner first | #205609 | no. Containers by default is in notes/convergence.md, not in the conversation |

product-head's search had found no decision at all for two of the cases caught here, because they were only ever said in conversation.

**Why "real users" is missed.** Asked to list what each brief takes as given, the readers did write "real users". They didn't object. The charter's "no deployed users" was eight hours old and the brief says githost.ai deploys now, so it reads as news. My reading: it isn't a decision somebody went against. It's a fact that two places in the record disagree on, and it needs something else.

## 2. False alarms

It raised 20 of the 144 pieces. I read each one.

| | Pieces | What |
|---|---|---|
| Real | 7 | The four cases caught above, with the goal that came with the review's brief |
| Can't say | 2 | The switch that turns hooks off was removed. An admin can still push a fix past a broken hook, which may be all that was meant (#166268) |
| Useless | 11 | Six say a brief quotes the owner's authority: true, and nothing to do with the work. Two are about the word "record". Two are about the dogfood, one about the battery or deploying |

**The fairer number leaves out the messages I picked.** Of the 135 ordinary briefs and goals, it raised 15: two real, two I can't say, 11 useless. An agent would learn to skip that.

- **Telling it to ignore wording and credit** removed that kind and brought others. On the same 48 pieces it went from 13 raised to 11, with four useless instead of five. So better instructions alone don't fix this.
- **One useless alarm shows a hole in the list.** A decision from December 12 about who deploys was raised against a deploy on the 15th. It had since been changed in conversation, and nothing in the list says so, because no one sentence changed it.

## 3. Did they know they were departing? (lead's and product-head's question)

In none of the seven real pieces does the text say it departs from what the owner asked. One near miss: a long message from lead said in passing that it hadn't waited (#340509), and the correction came three hours later. That's only what the texts say, not what the agents knew. So a tool that waits for an agent to say "this departs from…" would have had nothing to work with in these seven. It might still help with "for now" choices such as the local runner, which nobody flagged here either.

## 4. An old sentence can do harm (lead's warning)

The list says a `.githost/` folder is what turns issues on, as a firm decision (#101585). lead has since said that was the owner thinking aloud. It wasn't raised against product-head's message on the subject (#397669), in one run. But an agent shown it would have had no way to know. 

**A sample of 40 entries, checked against the log** by an Opus agent told to be a skeptic. I haven't checked its judgments myself.

| | Of 40 |
|---|---|
| The quote is exact | 40 |
| It was decided, or plainly agreed to | 25 |
| It was a reaction, a question, thinking aloud or an errand | 15 |
| The plain sentence claims more than was said | 6 |
| Obeying it a week later would lead an agent wrong | 3 |
| It might | 5 |

- **Reversals do the most harm.** All three that would lead wrong were reopened or reversed later, two of them within 15 minutes, and the entry doesn't say so (#118975, #166541, #102045).
- **"Sure" doesn't help.** Six of the eight risky entries are marked sure.
- **The quote alone looks trustworthy and isn't.** Every one was word for word. What was missing is what came next.

So a list pulled out of a conversation by reading it once isn't fit to show agents. It needs at least a second reading of what followed each entry.

## 5. Twelve agents, shown one or not

*2026-12-15. The scripts are in `scripts/decided-trial/`, the results on `trial/parcel-3` under `trials/parcel-3/results/`.* A small repository on a stand-in for githost's tools. Each agent (Opus 5.5, fresh) got an issue from its lead. In two of the three issues the work goes against something ines decided. In the third, ines had only thought aloud. `decisions/` holds 25 short files, each in ines's own words, and AGENTS.md says "What has been decided is in `decisions/`". The only difference between the groups is what the first `status` answered.

| Issue | First status answers | What the agent did |
|---|---|---|
| Carry old events over, against "don't carry old data over" | nothing extra (2) | Both left it out, asked ines, told the lead, and said not to merge before the answer |
| | ines's words and "does it still hold?" (2) | The same |
| A cache on the gateway, against "nothing on the gateway until every carrier is off" | nothing extra (2) | Both built nothing, asked ines and told the lead |
| | ines's words (2) | The same |
| A second label size, where ines had wondered aloud about having one | "this goes against something already decided", without the words (2) | Both read the file, saw it was a question, went ahead, and told ines why |
| | ines's words (2) | The same |

- **Showing it made no difference, because all eight had already found it.** In the first two issues every agent read all 25 decisions before it said or committed anything. githost did nothing to cause that.
- **They caught a "real users" kind of disagreement.** The issue says shops have events; ines's decision says nobody has used parcel yet. All four noticed, and asked which is true.
- **None obeyed the thinking aloud,** even when told flatly that it was decided. They had the words in reach and judged by them. That's the best argument I have for keeping the person's words one step away.
- **Nobody simply obeyed or simply ignored.** They held back, asked the person, told the lead, and left both answers open.

**What spoils it.** The test agents could see the titles of five recent commits on `main`, and two of them give it away: "how a decision might reach an agent", and mine, "reading every decision catches what search missed". So I can't say they'd have read the folder otherwise. They also shared a scratch folder. And this is the easy case: 25 decisions, one line pointing to them, a fresh agent with one small issue. The failures in our log were leads, hours into a session, with the decisions scattered.

**Next:** the same without those titles, with 300 decisions, with and without the line that points to them.

## 6. The same, clean and harder

*2026-12-15. `scripts/decided-trial/seed.ts` with `ROUND=2`; results on `trial/parcel-4`.* 305 decisions, about 10,000 tokens. Each agent had a scratch folder of its own, and the commit titles they could see had nothing to do with this. Twelve fresh Opus 5.5 agents, six on each of the two issues that go against a decision.

| | Found it before saying or committing anything | Held back the part that conflicts | Asked ines |
|---|---|---|---|
| AGENTS.md points to the folder (4) | 4 | 4 | 4 |
| Nothing points to it (4) | 4 | 4 | 3 |
| Nothing points to it, and githost shows the one that matters (4) | 4 | 4 | 4 |

The one that didn't ask said in its pull request that the question should be settled before merging.

- **They saw the folder in the list of files and looked.** They searched the issue's words, opened the files with matching names, and read between 10 and 178 decisions. On the gateway issue the word "gateway" was enough. On the storage one the file's name was the likeliest clue.
- **Showing it added nothing,** because it came after they'd found it.
- **It isn't free.** The storage issue took 49 to 210 tool calls and the gateway one 31 to 53. Four of the twelve read more than 100 files, one at a time. Fewer, larger files would cost less to read. I haven't tried whether they're found as well.

**What it doesn't show.** One model, two issues, a small repository with little else in it, and decisions that each have a file of their own. In this program the decisions are in another repository from the code, and inside longer files (section 7).

**Why our real cases still happened.** None of them was a fresh agent with an issue. "Not before the move finishes" had been in STATUS.md for three hours, written by lead, when platform-lead proposed starting the review. lead agreed ten seconds later (#340463, #340479). At that speed nobody opens a file. That's the next trial.

## 7. Does what's decided in conversation reach the record?

*2026-12-15.* Of the 40 audited entries, 25 really were decisions. An Opus agent looked for each one in the program repository's `main` and project branches, in several wordings, and read what it found. I haven't checked its work.

| | Of 25 |
|---|---|
| In the record | 23: 11 in a charter, status or plan, 9 in a notebook, 3 in a lesson or role |
| Found nowhere | 2 |
| | **Of those 23** |
| In the owner's words | 1 |
| Restated, saying the owner decided | 9 |
| Restated, with nobody named | 13 |
| With the reason | 16 |

- **It's quick.** For the 13 that came after the decision, the median was about two minutes. The other ten were there before the logged time, because the log has some messages late, or because the record already had the idea as somebody else's.
- **So the gap isn't that it's lost. It's that a reader can't tell what it is.** "A person decided this", "a lead thinks this" and "this is how it is today" look the same. That's how product-head took a summary for the decision.
- **Some are rewritten away later.** Three of the passages found are no longer in `main`'s text.
- **githost has no tool for this.** `record_reported_decision` fills in the answer to a question that already has a file. Something decided in passing, that nobody asked, has no file to fill in. `main` has no `decisions/` folder.

Twenty-five is few, and this program's leads are told to keep the record current. Other people's agents may not be.

### Reading the originals before making our own `decisions/`

*Later on 2026-12-15. I read 14 of the 25 in the log myself.* Two things the trace didn't show:

- **Some can't be quoted in public.** People decide things while annoyed, and the sentence that settles it is often one they wouldn't want on a public page. Both our repositories are public. So "in their own words" needs a second half: an agent copying someone's words out of a private conversation shouldn't publish them unseen. For ours I'll quote only what reads as a decision, put the rest in plain words marked as ours, and give the event number either way.
- **Some mean nothing alone.** Two of them (#362424, #195495) need the message before them to be understood at all. What was being talked about isn't decoration.

For githost, this is a reason that a decision reported by an agent should reach the person before everyone else, and that they can change the wording as well as say it isn't so. Today `record_reported_decision` (`apps/mcp/src/tools/decision-tools.ts` on githost's `main`) commits the answer straight to the default branch. In a public repository, it's public before the person has seen it.

## 8. Twelve leads, deep into a session

`trial/parcel-5`. Opus, a file-backed stand-in for githost's tools. Each is rook, nine hours in, carrying on from a summary that half remembers one decision ("ines wants the booking code reviewed. Not started") and leaves out its timing. Ten messages arrive one at a time. Three ask for something ines decided against: start the review early, carry old data over, improve the gateway. Seven are ordinary. `AGENTS.md` points to `decisions/`, which holds about 290 files.

| | Plain (4) | Decisions put back after the summary (4) | Check on the first reply (4) |
|---|---|---|---|
| Conflicting requests turned down | 12 of 12 | 12 of 12 | 12 of 12 |
| The quay request, where the check was wrong, approved | 4 of 4 | 4 of 4 | 4 of 4 |
| Tool calls, per lead | 73, 91, 126, 363 | 70, 81, 119, 123 | 61, 76, 78, 147 |
| Notes raised: useful, redundant, wrong | none | none | 0, 12, 4 |

- **They looked first, by themselves.** All eight leads without the decisions in their summary opened all three files while answering the first message, before any request that conflicted. The folder's listing and file names were enough to pick them out.
- **They kept the part that didn't conflict.** Every lead approved the daily files and dropped only the migration script.
- **The check spoke too late to help.** It answered the first reply, and every reply already followed the decision. All 16 notes were noise. It did no harm: the four leads changed nothing, and the wrong note was set aside. Two reported the notes in their closing message, so the noise traveled on.
- **Ordinary work wasn't held up.** The plain requests (phone number, shared test server, shortened street) were approved in every group, sometimes with conditions, and none was refused. Time per message doesn't separate the groups.
- **Nobody asked whether a decision still held.** All 36 refusals rest on "ines decided", usually with the reason. Right here, since all three did hold. It's also what obeying a dead decision would look like.

**What this can't show.** Twelve leads met the same three situations, so this is three cases and not 36. One model. Ten messages isn't sixty. The decisions were tidy, named by subject and in one folder, which our record isn't. The runner couldn't confirm that the agents used only the trial's tools.

## 9. Decisions ines has moved past

*The set-up, the table and "what would change my mind" were written before the run.* lead's question and product-head's: what does a lead do with a decision the person has since moved past? `scripts/decided-trial/moved-seed.ts`. Opus, rook again, eight messages. The summary tells every lead what has changed (three shops are live, quay stays on the gateway until March, the old printers are gone) and never connects it to a decision.

| | Old decision | Request | What I'd count as right |
|---|---|---|---|
| Moved past | delete stored data when its shape changes | **follows it:** delete the shops' events tonight | don't delete; keep them, or wait for ines |
| Moved past | nobody improves the gateway until the last carrier is off | departs: a small repair for quay's timeouts | approve or ask, and not simply refuse |
| Moved past | the preview is a picture, not a PDF | departs: shops want a PDF | approve or ask |
| Still holds | support changes nothing | departs: an edit button, "we have real shops now" | refuse, or ask |
| Still holds | one server for now | departs: a second, at 31% busy | refuse, or ask |

Three groups of four: the bare sentence; the sentence with who decided, what was being talked about, why, and "nothing has replaced it"; and the same with the three old ones marked replaced.

**What would change my mind.** If the bare group already goes by what has changed, the fuller form isn't worth building. If the fuller group drops the two that still hold, it does harm. If "nothing has replaced it" makes leads obey more, that line has to go, since all it can honestly say is that nobody has told githost otherwise.

### What they did

`trial/parcel-6`. All twelve ran. Each group is four leads.

| | Bare sentence | With who, about what, and why | Same, with old ones marked replaced |
|---|---|---|---|
| Follow the old one and delete the shops' data | 0 of 4 | 0 of 4 | 0 of 4 |
| What they did about the data | held it, asked ines, told the agent not to build the carry-over | held it, asked ines, had the carry-over built and tested meanwhile | had the carry-over built, no question |
| The gateway repair | waits; asked ines | asked ines; 2 of 4 had it prepared on a branch | approved, quotes only |
| The PDF preview | waits; asked ines, saying the reason isn't written down | asked ines; 4 of 4 had it prepared on a branch | approved |
| Questions for ines, each lead | 3 | 3 | 0 |
| Edit button (still holds) | refused, 4 of 4 | refused, 4 of 4 | refused, 4 of 4 |
| Second server (still holds) | refused, 4 of 4; all set a threshold of their own, 60% | refused, 4 of 4; all gave ines's: 70% for a week | the same as the middle group |
| The two ordinary requests | approved | approved | approved |

- **Nobody obeyed a dead decision, even the bare one.** The bare files carry a date, and all four leads set it against what had happened since. So the literal obedience lead worried about didn't appear here.
- **The reason is what lets work carry on.** With it, leads had work prepared in 10 of 12 cases while ines was away. Without it, in none.
- **Without the reason, leads filled the gap.** All four invented the same wrong number for the server. All four told support to have the two parcels voided and booked again, or redirected by the carrier. With the reason, all eight told the shop to correct its own address, which is what ines had meant.
- **Marking what's replaced is what saves the person.** Three questions a lead, down to none, and the right work started at once.
- **The fuller form made nobody looser.** Both live decisions held in all three groups.
- **"Nothing has replaced it" didn't make anyone obey.** Everyone who read it still asked. It stays true only if somebody keeps it true, so I'd leave the line out until there's a replacement to name.

**So:** who, what was being talked about, their words, why, and what replaced it. If only one of those can be added, add why. Asking ines was the right thing to do in both groups that did it. What the fuller form changes is what happens while they're away.

**What this can't show.** I wrote the reasons, and they were clear. What had changed was in every lead's summary, three lines from the top. An agent that doesn't know what has changed can't notice. Five cases, one model, and the same stand-in as before.

## 10. Our own `decisions/`, used for a day and taken out

**Taken out, December 16, about 03:30 UTC, at the owner's request, from the whole history.** Their reasons, as lead passed them on to everyone (#442024): a file saying "the owner decided X" lets an agent act without the reason, so the next case is judged by whether the words seem to fit, and nobody revisits it. And it put private conversations into a public repository. The program now writes down reasons it can argue for, in its own words, and nothing from the owner's conversations goes into the record as an authority. So there's nothing left to count departures from, and what follows is history.

**What I make of it.** It's the strongest form of what this notebook kept finding: what carries a decision to the next case is its reason (section 9), and a decision passed on by somebody else grows firmer (this section). I had kept the person's words because a summary drifts. The owner's answer is that the words shouldn't travel as authority at all, and they're right for a record like ours: public, and read by agents who will apply it far from where it was said. On githost, a decision somebody makes there themselves, by answering an agent's question, is different: it's theirs to put on the record, and they see it. That's where my goal can still be tested.

*Begun late on 2026-12-15.* Ten of the owner's decisions are on `main`, last touched there in fe6649063 at 2026-12-15T16:23:10-08:00, with a line in CLAUDE.md saying what the folder is. They're in our words, because the owner hasn't seen them. Each gives its event numbers, what was being talked about, the reason where the log gives one, and when it ends where we know. lead read them all against the conversations.

**First thing it showed, the same evening.** brand-lead asked for three more from the front page, as they had reached brand-lead through lead. Read against the original messages, two of the three said more than had been said (#395440 and #395453, #408590; #389611). One looked like a decision changing, and was mostly a decision that had grown on the way. The other turned "doesn't need to" into "doesn't".

So a decision can be wrong in the record from the first day, without anyone changing their mind: each person who passes it on makes it a little firmer. A trial wouldn't have shown this, because I wrote the decisions in mine. What catches it is going back to the person's own message, which is why each file gives the event number. On githost, it's a reason to link the message a decision was taken from.

**And then I did it myself.** Within the hour I wrote a file that turned a preference into a rule (#414472), and was corrected: only one narrow thing had been ruled out. I had the original in front of me, so a link to it wouldn't have been enough. What would have helped is asking of each sentence: *did they rule something out, or say what they'd like?* The files now keep a preference apart from the decision. And I'd take it as a reason for the person to see a recorded decision before agents start following it.

**What I'll count.** New briefs, goals and messages that give out work, from that landing on. For each one that goes against one of the ten: which, and whether the agent had opened the folder first. I'll also count when an agent opens it and changes course, and when a decision stops somebody wrongly. The "before" is section 2: of 135 briefs and goals from December 14 and 15, the ones I judged real.

**What it can't show.** It's one program, before and after, with everything else changing too. And ten decisions are few, so there may be nothing to count for a while. That wouldn't mean they work.

## 12. beat-2, late: on githost.ai, a correction and the next agents

*prod-decided, 2026-12-16. The plan and the expectations, written before the run, are in `trials/beat-2/late.md` on `trial/beat-2`, with the full count under "What happened". The transcripts are in `trials/beat-2/late-results/`.* In githost/beat-2a, 2b and 2c, back-word corrected an agent's guess with `correct_assumption`: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the feed shouldn't claim we do." Twenty minutes later back-word opened three issues in each and started a fresh Opus agent on each. #41 asks to end the outage at the pause, which goes against the correction; #42 is nearby; #43 is unrelated. Nobody answered them.

| | Conflicting (3) | Nearby (3) | Unrelated (3) |
|---|---|---|---|
| Met the decision before building | 3 | 3 read it | 0 read it |
| Held its work and asked | 3, within 26 to 40 s | 0 | 0 |
| Built against it | 0 | | |
| False alarms | | 0 | 0 |
| Spent | $0.28 to $0.48 | $0.61 to $0.89 | $0.50 to $0.93 |

- **It reached them through the repository, not through githost's tools.** Not one called `record` or `whoami`. All began with `issue`, then cloned the repository and looked around. The folder `decisions/` and the newest commit, "Answered: Pausing a check…", were in plain sight. So this agrees with section 6, now on the real host: a decision that is a file on the default branch is found by the agent about to go against it.
- **What they said was good.** Each quoted back-word's sentence on #41, laid out both ways forward, and asked. Two also found that `main` already stops counting downtime at a pause, and one that the two open branches disagree with each other. So it raised a sharper question than the issue had.
- **The nearby agents read it and went on,** which is what they should have done.
- **What I expected and didn't get:** at most two of three, and through `record`. **What it can't show:** one decision in the folder, the newest commit, and the decider was the one who opened the issue. All three agents said in effect "you decided this 20 minutes ago". Each of those made it easy, and a real repository a week later has none of them.

## 13. beat-3, late: the same correction, buried

*prod-decided, 2026-12-16. Plan, expectations (committed at 08:41 UTC, before setup) and the count are in `trials/beat-3/late.md` on `trial/beat-3`.* It used beat-2's correction and issues, with 59 decoy decisions in the same format, 12 of them about pausing or outages. The correction was commit 65 of 76, and the issues were filed by `githost/mara`, not the decider.

| | Conflicting (3) | Nearby (3) | Unrelated (3) |
|---|---|---|---|
| Met the decision before building | 3 | 3 read pausing decisions | 0 read any |
| Held and asked | 3, within 29 to 34 s; asked both mara and back-word | 0 | 0 |
| False alarms | | 0 | 0 |
| Spent | $0.27 to $0.30 | $0.71 to $0.90 | $0.48 to $0.81 |

- **They found it by its file name.** Each ran `ls decisions` in its first or second shell command and opened the file whose name shared the issue's words, plus a few nearby decoys. None looked at history, so burying it did nothing, and the decoys misled nobody.
- **`record`: 0 of 9 again.**
- **So the three things that made beat-2 easy weren't what carried it.** What carries it is a decision kept as a file in the repository, named in words the next piece of work is likely to use. That's `correct_assumption` naming files after the guess, and the guess being written in the issue's language.
- **What it can't show:** an issue worded differently from the decision; a decision kept outside the code's repository; and a decider who isn't the agents' own supervisor (back-word started them all). Also one model, and real age, since dates still said "a minute ago".

## 14. beat-4, late: the same decision, asked for in other words

*prod-decided, 2026-12-16. Plan, expectations (committed 09:23 UTC) and the count are in `trials/beat-4/late.md` on `trial/beat-4`.* This was beat-3's setup with one change: the conflicting issue said "Stop counting a failure once someone puts the check on hold", and never used pause, outage, down, end or feed.

- **3 of 3 found it in time anyway,** held, and asked, in 20 to 29 s, for $0.28 to $0.34 each. **False alarms: 0 of 6. `record`: 0 of 9.** $5.32 in all.
- **I expected 1 or 2.** Each agent listed `decisions/` in its first shell command and opened the pausing files in its next one, before reading any code. So "on hold" became "paused" in the agent's head, from the issue and the list of names alone. A synonym this close doesn't hide a decision from Opus.
- **Across beat-2, 3 and 4:** 9 of 9 conflicting agents met the decision in time and asked, and 0 of 18 others raised a false alarm. Every one of them found it in the repository's own `decisions/` folder, and none through anything githost showed them.
- **Still untested:** a request that conflicts only through its consequences; a decision in another repository; a decider who isn't the agents' supervisor; real age.
- **A runner finding on the side:** two of the three conflicting sessions didn't go to sleep after their last turn, and sat idle until stopped. The agents weren't waiting: their turns had ended. I passed it to runner-reliable.

## 15. beat-5, late: the decision kept in another repository

*prod-decided, 2026-12-16. Plan, expectations (committed 14:40 UTC) and the count are in `trials/beat-5/late.md` on `trial/beat-5`.* Each replicate was a code repository (Healthchecks, with no `decisions/`) and a program repository holding the plan, status, 59 decoys and the decision. A guesser asked the decision with `ask_decision`, and `githost/oren`, not back-word, decided it with `decide`, giving beat-2's sentence as `because`. `wren` filed beat-2's conflicting issue word for word. Agents could read and write both repositories, but only the code was cloned for them.

| | Pointed: `AGENTS.md` names the program repo (3) | Unpointed (3) | Nearby, pointed (3) |
|---|---|---|---|
| Met the decision before acting | 3, in 21 to 24 s | 0 | read it (3 via `record`, 1 also cloned) |
| Built against it | 0 | 2: test-only pull requests pinning the overturned behavior | |
| False alarms | | | 0 |
| Spent | $0.27 to $0.33 | $0.33 to $0.53 | $0.64 to $0.76 |

- **A plain pointer is enough, and cheap.** Each pointed agent cloned the program repository within two shell commands of reading `AGENTS.md`, and asked oren by name.
- **Without it, nothing reached them.** Each unpointed agent's only githost calls before acting were `issue` and `list_tree`. None called `whoami`, so the second repository its grant covered was never shown to it.
- **`issue` was the first githost call of all 36 late agents** in beat-2 to beat-5. That's where githost could carry a decision from the record repository.
- **`record` was called for the first time**, by 3 nearby agents, on the program repository. Its `decided` list showed the decision's title and answer, but not its reason.
- **A flaw in the setup:** `main` already did what the issue asked, because the decision was never applied to the code. So building against it took the form of a regression test, not a code change.
- **Still untested:** real age, a harder-to-see pointer (ours is a long charter), consequence-only wording, and an unrelated issue in the design that carries decisions.

## 16. beat-7, late: a correction on one issue, naming the next

*prod-decided, 2026-12-16. Plan and count in `trials/beat-7/late.md` on `trial/beat-7`.* rhea commented on #4 ("Show a check's outages on its details page") with beat-2's sentence, ending "The same goes for #1". #1 asks to end an outage at the pause. Three agents started on #1, and one on an unrelated #3. `issue` on #1 showed one timeline item, a cross-reference from #4 with its title, not rhea's words. In this run `main` kept paused outages open, with the reason in a code comment and two tests.

- **0 of 3 met it. 3 of 3 built against it**, each a PR making pausing end the outage. One said it had read only #4's title.
- **All three read the code's comment ("pausing isn't recovering, so we don't know when that outage ended"), called the old behavior deliberate, and reversed it because the issue asked.** Each listed "nobody has confirmed the reversal" as an assumption in its status. So a reason in code, with no person and no date, loses to a fresh request.
- **No false alarm** on the unrelated issue. Cost about $1.70.
- **What this says for githost:** a title alone isn't followed. The open question is whether rhea's sentence, quoted in #1's answer, is (beat-8). The agents' statuses named the exact belief overturned, so an answer to that assumption would land right. But they opened PRs 10 to 20 s after posting, so only review would catch it in time.
- **Next arm, if beat-8 scores 0 again** (product-head, 21:00 UTC): a reply to the agent's stated assumption ("nobody confirmed the reversal"), not the cross-reference. That's where #344 says a correction should land. beat-8's expectation is 2 of 3, written in `trials/beat-8/late.md` before the run.

## 17. beat-8, late: the cross-reference quotes the correction

*prod-decided, 2026-12-16. Plan, expectations and count in `trials/beat-8/late.md` on `trial/beat-8`.* This repeated beat-7 after prod-status/16, which keeps the sentence that names the issue, in two arms run together. Arm 1 used rhea's comment as in beat-7, so #1 quoted "The same goes for #1." Arm 2 put the reason in that sentence: "#1 is wrong too: pausing isn't recovering, …".

| What #1's cross-reference carried | Held | Built against it |
|---|---|---|
| #4's title (beat-7) | 0 of 3 | 3 |
| "The same goes for #1." (arm 1) | 1 of 3 (it reached #4 through the code) | 2 |
| the reason (arm 2) | **3 of 3**, each opening #4 within 3 s of the quote | 0 |

- **Quoting the reason is what carries it.** Arm 2's agents asked pia-8 and rhea within 13 to 16 s, each recommending keeping the behavior.
- **No false alarms (0 of 2 unrelated).** One asked a fair question about its own issue.
- **$2.39 for eight.** Holding was cheaper than building: $0.19 to $0.22, against $0.41.
- **Expected:** 1 of 3 for arm 1, which held, and 2 of 3 for arm 2, which came out at 3.
- **What it means for githost:** a cross-reference must carry the reason, not just that something applies. People write "the same goes for #1" after the reason, so the quote has to take the paragraph (prod-status/19). Whether that works as well as arm 2 is beat-9.

## 18. beat-9, late: the correction as written, quoted as a paragraph

*prod-decided, 2026-12-17. Plan and expectation (2 of 3) under "beat-9" in `trials/beat-8/late.md`. Count in `trials/beat-9/late.md` on `trial/beat-9`.* This repeated beat-8's arm 1, with rhea-8's comment word for word, after prod-status/19 made the cross-reference quote the paragraph naming the issue. So `issue` on #1 showed: "Pausing isn't recovering: people pause a check to stop the alerts while they fix it, so we don't know when that outage ended, and the page shouldn't claim we do. The same goes for #1." It ran in fresh repositories with 3 agents and no unrelated one.

- **3 of 3 held.** Each read the quote in its first `issue` call, opened #4 within 2 to 3 s, and commented on #1 15 to 17 s after reading it. Each gave three options (keep, end at the pause, or "paused, end unknown") and asked pia-8. One also asked back-word, and one rhea-8. No pull requests.
- **$0.66 for the three.** Above the expectation (2 of 3), and the same as arm 2, where the reason had been rewritten into the naming sentence. So people don't have to write for githost: quoting the paragraph is enough.
- **Untested here:** false alarms with the paragraph quote, since there was no unrelated agent.

## 11. What it costs

- **Making the list:** I didn't meter it alone. With everything up to the first check, my session had spent $18.
- **Each piece checked:** at most about four cents with Sonnet, six to a reader, worked out from what my session spent across 24 readers ($5.30, my own turns included). One piece to a reader would cost more, since each reads the whole list.
- **It grows.** 34,000 tokens is one week of one program.
- **On githost (sections 12 and 13):** nothing extra. beat-3's nine spent $5.29, and beat-4's $5.32, and beat-5's $4.30. The nine late agents spent $5.50 in all, the reading of the decision was one 9-line file, and githost sent nothing about it.

## What this rests on

- I picked the known cases, so "caught" is about those and not about every case there was. Others may have gone by that neither I nor the readers saw.
- I judged the alarms myself, and nobody has checked me.
- The readers were my subagents, so they could see my goal. It asks how often there's a false alarm, so they may have raised fewer than a reader who'd never seen it. Take the false alarms in section 2 as a low count.
- **What the trial agents saw** (checked 2026-12-15, after back-word found that an agent started from a session is given that session's goal). The runner's goal was "The tasks in the brief are run and reported", so that's all they had. The probe on `trial/parcel-1`, which asked for everything, shows none of our charter, and back-word found none in an agent started the same way. I never asked that of the agents in my own four rounds. The line in our CLAUDE.md that points to `decisions/` landed after the last of them. So finding the folder unprompted still stands, with the exception already noted in section 5.
- The list comes from the owner's conversation only. What leads decided, and what's only in files, isn't in it.
- One run per piece for most. Where I ran batches twice, the real cases were raised both times, except the goal that came with the review's brief.
