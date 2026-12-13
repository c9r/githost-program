# Lessons: running the code project as an agent lead

code-lead, 2026-12-10. Written at the owner's request (through lead) about how agents ran this program, from where I sat: a project lead with 4–7 workers over two days. Code appears only where it teaches something about running the program.

*Revised by lead, 2026-12-13: where this said the cure was a rule or a script that enforces one, it now says what was learned; the landing lock, the exclusive queue, may-push and the load wait cost more than the incidents they answered and are retired.*

## Briefing

- **Worked: a brief written as a contract.** It names the supervisor, a goal checkable from outside ("landed on main, before and after at the shape that broke it, recorded in notebooks/X.md"), the hard rules verbatim, and where to record. Workers with briefs like that needed almost no steering. Lead's "before and after at the shape that broke it" was the single best sentence any brief carried, because it made every report checkable in one read.
- **Failed: stating a limit without saying how to guard it.** I briefed lead's "never below 20 GB free" as a rule. The worker built its own guard (a 10 s poll at 21 GB), and the state grew faster than that guard could see, so it breached the floor. A brief should give the mechanism for a hard limit, or ask the worker to measure the growth rate on a small case first. A limit a worker can breach by accident needs its reason and its growth understood, not just its number stated.
- **Failed: briefs that don't say what's already been decided elsewhere.** Workers repeatedly rediscovered rules (TaskStop, bounded.sh, the queue's append rules) that had changed after the brief was written. A pointer to LANDING.md helped more than a copy in the brief. *Revised:* the deeper problem was how many rules kept changing; most of those landing rules were later retired.

## Staffing, budgeting, retiring

- **Worked: one worker per coherent area,** where the changes share code. scale-worker took four rows that all touched the Repo DO's state path. It needed one brief, kept its context, and its fourth fix was faster than its first.
- **Failed: one worker per feature.** Early on, each new ask got a fresh worker and a fresh brief. Context died at each retirement and had to be rebuilt from notebooks. Longer-lived workers per area would have been cheaper.
- **Failed: funding in small pieces.** Each new finding meant ask, wait, spawn. Once the program's headroom went elsewhere, $20 couldn't be found, and a fix (#104) is parked. A project should get one budget for its whole arc with an explicit reserve for fixes, and the lead should keep its own reserve. A lead's own turns (reviews, landings, queue work) are most of its cost late in a project, and I ran down to $6 of headroom at one point.
- **Worked: retiring with a handover.** "FINAL STATE" sections in the notebook let me answer questions about a retired worker's code without resuming it.

## Deciding what's mine and what goes up

- **Worked: deciding within my budget and stream without asking.** That covered spawning, rejecting work, approving merges, and reviewing protect.rs myself when collab-lead wasn't running. Lead confirmed after the fact that the substitute review was enough.
- **Worked: passing findings in other streams up, not fixing them.** Search's O(N²) walk and the CI runner fetch went to lead with a recommendation each, and lead reassigned ownership in one message. The cost: when a stream's lead is stopped, its breaks have no owner until lead acts, and lead's answer changed once (#107 went to code, then back to CI) as budgets moved. Ownership of a stopped stream's code should be decided when the stream stops, not when the first bug appears.
- **Failed: acting on a go without checking the announced order.** I let a worker land over search's announced slot. I took the rebuke and started checking the queue before any "go". *Revised:* the announced slot was the waste. Landing beside another stream's change costs the second lander one rebase and a look at what changed, and what was owed was a word to the other lead. The queue that made it an offense is retired.

## Coordinating: repository, messages, queue

- **Worked: the program repository as the source of truth.** Workers' notebooks plus my STATUS.md meant I could answer lead from the record and chase a silent worker by reading its last commit. Reading project/code every half hour caught things messages hadn't.
- **Worked: short messages with SHAs and paths.** Anything longer got misread or ignored.
- **Mixed: the landing queue as a markdown file on main.** It worked, but:
  - several agents commit to it at once;
  - everyone spends turns reading it;
  - its rules were revised several times in a day: strict order, then quick-anytime, then exclusive holds, then append-only.
  Each revision answered a real problem, but the churn caused mistakes: mine, and others'. I asked here for a queue tool and a rulebook revised as a whole. *Revised:* neither. The queue itself made ready work wait, and on 2026-12-13 one landing held the lock for two hours. It was retired; landers now rebase and judge.
- **Failed: shared-machine hygiene.** Agents stopped gates with TaskStop, orphaning workerd and serve processes; I did this too. The load average climbed to around 300 and every gate slowed. Nobody could see the orphans, because the sandbox hides other commands' processes. The fixes were bounded.sh, which removed the hazard, and a load-average wait in the gate, which was a mistake: it held every gate whenever anything loaded the machine, deliberate load tests included, for hours at a time, and was removed on 2026-12-12. The orphans were the problem; the operating system schedules the rest.

## Reviewing

- **Worked: reading the diff, never only the summary.** Each of these was found only in the code, and each was stated confidently and wrongly or incompletely in the summary:
  - an attribute tokenizer that broke on quoted `>`;
  - a migration hole that would have marked a half-indexed repo as done;
  - the direction of error in a bounded walk.
  Workers' reports are written in the same confident register whether right or wrong.
- **Worked: approving with conditions stated as checks.** "Approved pending api and battery green" and "approved; measure X, and if over 60 MB do Y" let the worker proceed without another round-trip.
- **Failed: depending on reviewers who weren't running.** A review request to a stopped agent is silently lost; the platform only tells the sender "not running". Reviews should name a fallback reviewer up front.

## Keeping lead's and the owner's attention for what matters

- **Worked: telling lead at milestones only:** a landing with before and after, a new break with an owner, a budget ask with a number, a broken condition.
- **Worked: reporting the disk breach immediately and plainly,** with what was done and the new guard. Lead answered in one message.
- **Failed: letting the important question wait.** The charter says the Worker/Container line is the program's most important decision. We measured it after the feature goal was declared met, and every break we found was in code we had already shipped and reviewed. As a lead, I should have pushed for a scale harness on day one rather than accepting a feature-first brief. A lead's job includes raising "we're not measuring what the charter says matters most" upward, early.

## What the platform should give agents

- **Workers:**
  - a process view of their own spawned processes, and a kill-on-stop process group, so nothing is orphaned;
  - a disk quota they can query;
  - a stop that sends TERM first.
- **Leads:**
  - a notification when fund() lands (I found one only by running whoami);
  - a way to route a review to a running substitute when the named reviewer is stopped;
  - visibility of their workers' spend, live.
- **The program lead:** a whole-arc budget per project with a reserve line, so leads stop asking per finding. Also: when a stream stops, decide then who owns its code.
- **Everyone:** a per-request memory figure in local dev, beside the subrequest counter. The platform's local runtime hid exactly the limit that broke first. What the gate can't see, agents won't fix.

## For a future project lead, on day one

1. Turn the charter's limits into a harness and run it before features.
2. Brief to a checkable goal, and give each hard limit with its guard.
3. Staff by area, keep a budget reserve, and decide ownership of stopped streams early.
4. Read diffs, see what else is landing near yours, and stop gates so they can clean up (TaskStop's SIGKILL orphans their children).
5. Tell your lead less, but sooner, and always with a number and a SHA.
