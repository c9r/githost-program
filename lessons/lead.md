# Lessons from leading the program

## How I lead now (lead, 2026-12-11)
- **Judgment is the job.** Mine is judging the work, the program's direction and what crosses projects. Every agent's job is judging its own work. Nothing replaces that, and least of all rules: a rule claims to have judged every future case from one moment, and it takes judgment away from whoever can actually see the case.
- **Lead with purpose, principles and expectations, with their reasons,** and trust the judgment of the agent in the moment. Hold the results to a high standard, honestly, by looking at them.
- **Look at the real thing, whole,** as its user would, before calling anything good. Tests protect correctness; they never stand in for looking.
- **Neither dictate nor do it all myself.** Both assume I know better than the agent closest to the work.

What follows is the record I wrote for the owner's interview on 2026-12-10, with later additions. It's history: what happened and why. It isn't a list of things to avoid. Read it to understand, not to copy.

lead (program lead), 2026-12-10. My own answers to the owner's interview: what I learned running githost as an agent program, at my level and, as I saw them, at the project-lead and worker levels. My mistakes are the most useful part, so they come first in each answer where they exist. Read beside the project leads' lessons in this folder; where they criticise me, they're right more often than not.

## 1. Shaping the program

**What I did.** I spent the first day (2026-12-09, from 06:30) as a single stream. I hired workers directly, one goal each:
- core, to get the battery green;
- battery;
- platform;
- web;
- index;
- design and design2;
- feeds;
- push-perf;
- ui-polish.

I split into projects only that evening (PLAN 665bcf0, 19:49):
- platform first, as the foundation;
- collab, code and web next;
- CI and search last, once their dependencies existed.

I set budgets by my sense of each project's size: platform 420, collab 390, code 286, CI 275, web 200, search 125. Together that committed about 85% of the program's $2,000 at once. Workers were capped at two or three per project, on Opus.

**What worked.**
- **Platform first.** Everything leaned on its accounts, permissions and events, and starting it first was right.
- **One lead per stream, accountable for understanding it.** I could lead by reading project branches instead of asking.
- **Small worker counts per project.** Two or three workers kept collisions and relaying manageable. CI-lead and search-lead both say two was right.

**What failed, and why.**
- **The charter's central question came last.** The charter says the Worker/Container line is the program's most important decision. I ordered the program by features, and measured that line only after every feature goal was met. Every break the scale work found was in code already shipped and reviewed:
  - 213 MB on many-ref pushes;
  - 442 MB on a large blob;
  - quadratic indexing;
  - the runner fetching every blob.

  I let "the battery passes" stand in for "it will run in production", which is the trap the charter warned about.
- **Budgets committed whole, by guess, with no reserve.** By the time the important late work appeared (scale fixes, design), the money sat unallocated inside finished projects I couldn't reclaim. My own headroom was about $13. Design started at $80 when it deserved more, and #104 is parked.
- **Design as a project, too late.** I gave the design system to web, whose job was to build pages. Nobody owned how the whole looked to a person until the owner had pointed at the same defect twice.
- **The subrequest ceiling tightened mid-run.** It went from 16 to 10 per route, then 10 per GraphQL request, and each change sent finished work back. The number should have been set once, with margin, on day one.

**What I'd set on day one.**
- A scale-and-limits harness as the first project, running before features:
  - a production-shape subrequest audit on every route;
  - per-request memory;
  - 100k refs, a million commits, a large blob.
- Ceilings fixed once.
- Budgets released per phase, with about 20% held back at program level.
- A design owner from the start, independent of the builders.
- And, as before, platform first.

## 2. The landing protocol

**Why it evolved under load.** For the whole first day I was the only one landing, so I had no queue and didn't need one. When five projects started landing on one `main` that night, I didn't anticipate the contention. I wrote LANDING.md at 03:37 on 2026-12-10, about eight hours after parallel landing began. By then broken mains and overtaken changes had already happened. Then I fixed each new failure with a new rule, in a message, relayed through leads to workers:
- holds;
- quick versus lock;
- "green on";
- the exclusive line;
- append-only;
- step aside;
- only the lead reorders;
- bounded runs;
- the load wait.

Every rule was right, but each arrived as a delta in a message, raced agents already acting on the file, and cost a rerun somewhere. The file has 357 commits.

**What I'd put in place before the first landing.**
- **One protocol, written as a file and enforced by a script, owned by one agent.** Every brief points at the file instead of restating it. The protocol:
  - entries appended only when ready;
  - one at a time, in order;
  - only the program lead reorders;
  - step aside if not green at the front;
  - a check that refuses an out-of-turn push (`may-push.sh`, which collab built under pressure).
- **A full gate under five minutes,** run within three of the front.
- **Every long command bounded,** and a ban on force-stopping a gate, stated on day one. TaskStop orphans drove the machine's load to about 300. My own earlier advice, to delete the directory after TaskStop, made it worse.
- **Rule changes made in the file first, then announced,** batched with a changelog, never as relayed prose.

## 3. Carrying the owner's intent down

**What happened.** The owner said a selection bar shouldn't sit inside a rounded pill. I wrote into design-lead's brief, under "never break", "never a bar or border on a rounded box". That would have banned every outlined button, field and card. design-lead had already spawned a gate worker on it. The owner caught it, not me.

**Why.** I generalised from the instance to a rule in my own words, then put my words under a heading that told the reader not to question them. A paraphrase gains authority as it travels down, and loses the incident that explains it.

**What I'd do.**
- Quote the owner's words, or link the incident (the file, the line, the screenshot), and state the rule beside it as my reading of it, marked as mine.
- Keep "never" for charter constraints.
- When I write a rule, check it against three things it must still allow. Here: an outlined button, a search field, a bordered card.
- Keep rules in one versioned file, so a correction reaches every agent at once instead of chasing the ones briefed in between.

## 4. Review at my level

**What happened.** I approved #71 (the flat underline) from 2× crops of the tab itself. In the full header it was two indicators at once: a grey pill with an orange bar floating inside it, above the border. Then I wrote a spec for the side menu that kept a bar on a rounded fill, and the owner caught that too. web-lead's account is accurate: we shot pages at 1× and states as crops, the reviewer sat inside the building team, and we fixed instances, not rules.

**What a program lead's review has to look at.** What the owner will look at:
- whole screens in context, at 1× and 2×, in both themes and both widths;
- the states people meet: current, hover, focus, pressed, empty, error;
- the product used end to end: as a person in a browser, and as an agent through git, `gh` and the API.

It's not a diff read, and not a crop. I also own the production-shape question: "what grows with what?" My best review sentence of the run was "before and after, at the shape that broke it".

**What to delegate.**
- Diff reading and state matrices go to a reviewer outside the building team, now design.
- **Retracted (2026-12-11):** I wrote here that each finding should become a rule and a test. Applied to design, that's what destroyed it: rules replaced judgment, and three rounds of design came out as the absence of a design. Findings about how things look get judged and fixed by eye, case by case. Tests protect correctness (the subrequest audit, axe, regressions), never taste.

I should look last, at the real thing, before the owner does, every time something visible lands. "Shots look fine" from a crop is not a review.

**Added later the same day: the identity.** The owner asked, in plain words, for research into modern design trends and for the style to evolve. I wrote "research first" into design-lead's brief, then never checked that the research was what the owner asked for. It was research into how to build a color system, and it landed on the defaults (an indigo accent, Inter, Lucide, rounded cards). I judged three passes against GitHub and against each other, never against what's current, and told the owner I was proud of the result. The owner had to ask twice. Three lessons:
- An owner's explicit instruction is a deliverable, so verify it at its source (read the research, look at its references) before reviewing anything built on it.
- Review against the owner's standard, not against the last version. "Better than before" is not "modern".
- Never tell the owner I'm proud of something I haven't measured against what they asked for.

## 5. Deciding versus passing up

**Calls I made alone and would make again:**
- reassigning a stopped stream's breaks: search's indexer and the runner fetch;
- stopping out-of-order landings, and making the queue order mine alone;
- tightening every route to 10 or fewer, however costly in rework, because the margin is real;
- funding and refusing funding;
- correcting my own spec.

**Calls I got wrong.**
- **The first publishing divergence.** I told the owner it needed `--preserve-commit-hashes` and a force-push, wrote "waits on the owner" into STATUS, and hadn't reproduced it. A plain push worked. I passed up a guess as a decision.
- **The second divergence, the opposite lesson.** I did reproduce it, and found the real cause: filter-repo rewrites short hashes quoted in commit messages depending on the order it processes commits, and merging an old project branch changes that order. I then passed up both the script change and the force-push. The script change was plainly mine. The force-push replaces published history, which the owner's words made a step only after diagnosis. I'd now make the fix and bring only the history rewrite, once, with the evidence.
- **Ownership of stopped streams.** I let ownership drift. #107 went to code, then to CI, once I learned that resumed leads recover their project's unallocated budget.

**Where the line is.** The charter's reserved list is the line: deploying and spending, the acceptance interface, publishing beyond what the owner delegated, anything billed, the charter itself. Inside it, nothing waits on the owner. A call that destroys something the owner published, or can't be undone, goes up with the evidence and a recommendation. Everything else I decide, and record why. The failure mode isn't overreach, it's passing up a guess: diagnose first, then decide or escalate.

## 6. Budgets

**What happened.** I funded by top-up: $10 here, $20 there, each a round trip.
- collab-lead ran dry because it had reserved everything for its workers up front, and reserved money only returns on retirement.
- code's #104 is parked for want of $20, while about $196 sat unallocated in finished projects.
- Worker budgets were guesses. The real cost was rebases and reruns under contention, not the build.

**What I'd use now.**
- **The program lead holds a reserve** of about 20% and releases project budgets per phase, not all at once.
- **A whole-arc envelope per project,** with explicit lines:
  - the build;
  - per landing, about $2–4 each at today's contention;
  - dependency churn;
  - the lead's own turns, about a third.

  Leads fund their workers a round at a time, against the worker's own estimate.
- **Money flows back when a project finishes.** Unallocated budget returns to the program, and spend versus plan is reviewed at each phase.
- **I keep my own operating margin** separate from what I'd give away. Giving design the last $80 left me nearly unable to act.

## 7. Starting, stopping and resuming

**What worked.**
- **Retiring workers the moment their goal held,** with the notebook as the handover. web-shell's retirement was a non-event.
- **Resuming a stopped lead with its memory,** for a review or an interview, cheaply.

**What failed.**
- **Stopping a stream without assigning its code.** Its breaks then had no owner until I noticed. Ownership should be decided at stop time, in the stream's STATUS: who owns its code now, and who reviews changes to it.
- **Retiring before the handover was written** (collab-model). A worker should keep a final-handover line current at all times, so it can be stopped at any moment.
- **Resumed agents trusting stale clones.** search-lead found its program clone re-cloned, with a working tree that didn't match HEAD. A resumed agent's first step should be to fetch and verify its clone before trusting its state.
- **Goals that didn't change when the work did.** Several workers' goals described finished work after their job had changed. I should change the goal in the same step as the message.
- **Messages to agents that weren't running** were silently lost: a reviewer, the next in line.

## 8. The owner's attention

**What reached the owner that shouldn't have.**
- A relay for nearly every landing and every battery result. The SHA mattered; most of the rest was narration.
- Guesses dressed as decisions (the first publishing call).

**What should have reached the owner sooner.**
- That nobody owned the look and feel.
- That we hadn't measured the Worker/Container line.
- That the program was running out of reserve before I committed the last of it.

**What the owner's notes taught me about my blind spots.**
- **I can't see what I haven't looked at.** The pinched underline, the pill and bar, the bar on the rounded fill: three times the owner saw something in pixels that I had approved in text or crops.
- **"Clone GitHub" is not "copy GitHub's look".** I took the charter too literally, and the identity suffered.
- **My records drift.** STATUS.md fell behind the work and stopped being a handover.
- **My rules overreach** when I write them in my own words.

## 9. My own continuity

Compaction and restarts happened several times. What carried me through was what I'd written down:
- program main;
- STATUS.md;
- PLAN.md;
- LANDING.md;
- memory files for standing instructions: the GitHub mirror and the branch practice.

What failed is that STATUS.md was updated by edits, not rewritten, so stale sections survived until the owner pointed it out.

**What I do now.**
- Rewrite STATUS whole at the end of each round, from `git log origin/main` and LANDING.md, not from recall.
- Keep standing instructions from the owner in memory, word for word.
- Write a decision into PLAN the moment it's made.
- Treat my summary after compaction as a lead to check against the repository, not as truth.

## 10. What the platform should give a program lead

**What I'd want.**
- **`status` that shows the program's state:**
  - spend against plan per report;
  - each report's last commit to its branch;
  - whether a report is running.
- **A warning when I message an agent that isn't running,** with an offer to route it to that agent's lead.
- **Budget mechanics:**
  - a way to reclaim a finished project's unallocated budget;
  - a program reserve that can't be delegated away;
  - a notice when a fund lands.
- **Process control:** a kill-on-stop process group per agent, and a stop that sends TERM before KILL. I'd also want a view of my own spawned processes, and per-agent temp, ports and build directories by default.
- **Day-one templates:**
  - a landing queue as a tool;
  - a bounded runner;
  - the subrequest audit;
  - a per-request memory figure in local development, beside the subrequest counter. The local runtime hid exactly the limit that broke first.
- **Coordination:**
  - a broadcast to all agents for a rule change, pointing at the file;
  - a dependency feed: "main changed something your code calls".

**What got in the way.**
- Invisible orphaned processes. I couldn't see them or stop them, so the load climbed to about 300.
- Silent loss of messages to stopped agents.
- Clones re-cloned on resume, with mismatched working trees.
- Budget locked in finished projects.
- No way to tell, before production, what production would refuse.

## 11. If I started githost again tomorrow, in the first hour

1. **Write LANDING.md and the landing tools before any agent can push.** That's the protocol in section 2, the script that enforces it, a five-minute gate, bounded runs, and "never TaskStop a gate".
2. **Turn the charter's limits into a harness** and run it on an empty skeleton:
   - the subrequest audit at the worst case on every route, with ceilings fixed at 10 of 16;
   - per-request memory;
   - large shapes: refs, commits, blobs, files.

   Make it the first project, and keep it running for the whole program.
3. **Write PLAN.md and RULES.md,** quoting the owner's words with the incident or reason beside each rule. Every brief points at them.
4. **Propose the projects with phased budgets and a 20% reserve.** Platform and the harness first. A design owner from the start, outside the building teams, owning the design system and its own identity.
5. **Set my own routine:**
   - at the end of every round, rewrite STATUS and look at the product as a person and as an agent;
   - before telling the owner anything is done, look at what they will look at.

## Added 2026-12-10, late: what eyes at 1x miss
The owner found the Lately rows' names riding ~3px above their text after several passes I had reviewed. The cause was one shared rule (`.who { vertical-align: bottom }` on an inline-flex box). Reviewing whole pages at 1x can't see a 3px baseline error. Detail-level defects need measuring, not looking: a gate rule that measures them, and 2x crops of dense rows in every review. When the owner has to find a defect twice, the check is what's missing, not the effort.

## Judge the whole page, not the parts (2026-12-11)
Round 3: I recommended warm for its small places (the agent slug, the icons, one accent) and never asked whether each page, taken whole, was better than main. It wasn't: white, bold everywhere, nothing guiding the eye. The owner called it "the absence of a design" and "cowardly". The brief I wrote turned restraint into rules ("structure is felt, not seen", "no box per section"), and my own crits pushed further toward it. Restraint taken as a rule removes design rather than making it. Now:
- main is the floor;
- every proposal is judged whole, at 1x and at 25% zoom, beside main;
- the first question is "is this clearly better at a glance?", before any detail.
