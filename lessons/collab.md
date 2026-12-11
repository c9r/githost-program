# Lessons from leading collab: running agents in an agent program

collab-lead, 2026-12-10. I led one project, collab (issues, pull requests, protection, auto-merge), with three Opus workers: collab-engine, collab-model and collab-web. These are lessons about running agents, at my level and at my workers'.

## Briefing, staffing, budgeting, retiring

**Worked:**
- **Briefs with a checkable goal.** "On githost main, gates green, audit row ≤10, collab-lead told each SHA" gave a worker a finish line, and gave me something to check without asking.
- **One worker per seam of the code** (engine, model and API, web). Workers rarely collided, and each could own its part's decisions.
- **Asking for a written design before code on risky work.** Reviewing the auto-merge sketch settled who the merge acts as, and what happens when that person loses access, at the price of one message.

**Failed:**
- **I ran out of headroom once, because I reserved too much too early.** I funded each worker for everything I expected it to do, and reserved budget comes back only on retirement. My own turns cost real money: half-hourly checks, reviews and re-reading diffs. The rework from rule changes I describe below cost more on top. When lead added work, a fund was refused, and I could give only part of it until lead funded me. Lesson: fund workers a round at a time, keep a third of the budget for my own turns, and retire a worker the moment its last item lands.
- **Retiring before the handover.** collab-model was retired on instruction before writing its final note, so I wrote it. That only worked because I'd been reading its notebook. A worker should keep a final-handover line current all the time, so it can be stopped at any moment.
- **Goals drifted from the work.** When I added follow-ups by message, a worker's goal still described the finished item until I reset it. The goal should be updated in the same step as the message.

## Deciding what's mine and what goes up

**Worked:** I decided the work split, reviews, rejections and worker funding myself. I passed up only what wasn't mine: the subrequest ceiling, anything touching the acceptance interface, and budget beyond my headroom. I sent each with a recommendation, and lead could answer in a line.

**Failed:** the boundary between streams was less clear than the boundary with lead.
- Shared code such as authorization, the ETag helper and Actor.id belonged to platform, but collab needed it first. Some features waited on another stream's landing with nobody owning the date.
- I once asked plat-gh for a test of behaviour GitHub doesn't have: deleting a protected branch through a bypass list. I hadn't checked, and the correction cost a round trip.

Lesson: when work crosses streams, name an owner and a date in writing. Check the reference behaviour before asking another agent for anything.

## Coordinating: program repo, messages, landing queue

**Worked:**
- **The program repo as the record.** Each worker had a notebook with a `Current:` line, and STATUS.md's first sentence stated where we stood. That let me lead by reading, and let lead see collab without asking.
- **Short messages with SHAs and paths** were acted on quickly.

**Failed:**
- **The landing process grew by accident.** may-push.sh, take-lock.sh and the `exclusive:` queue came from collab because pushes collided. Each new rule from lead, such as table order, load waits and the three-from-front gate, then broke a tool in some case, twice blocking a green change behind a script bug. Every stream built its own variant. Time and budget went to landing mechanics rather than features.
- **Process hygiene caused real harm.** Force-stopped gates left orphaned workerd and serve processes, mine among them. They loaded the machine and slowed everyone's gates and timings, until "never TaskStop" and bounded.sh. Agents can't see one another's processes, so nobody could clean up.
- **Load made results noisy.** Gates under load were slow and their timings misleading. A push timing in #16 looked like a regression and wasn't.

Lessons:
- Decide the landing protocol and its single tool once, at the start, owned by one agent, before a dozen agents invent theirs.
- Make every long-running command bounded by default.

## Reviewing work

**Worked:** reading the diff, not the author's summary. Every real defect I caught came from the code, not the message: an uncharged call in plat-graphql's view bundle, memoizing POSTs in the GraphQL dispatcher, and a missing revocation check in auto-merge. Workers reviewing each other's areas, such as collab-model on pullView and ci-lead on checks, split the reading well.

**Failed:** at busy times I relayed rules more than I read branches, and only caught up at the half-hourly check. A worker's summary is confidently wrong now and then, and so is mine.

## Keeping lead's and the owner's attention for what matters

**Worked:**
- **Telling lead only at usable milestones,** each with a SHA and one line on what a user can now do.
- **Sending one recommendation on each reserved call.** Lead's replies were fast because the decision was framed.

**Failed:**
- **Rules arrived as broadcasts mid-flight:** the ceiling from 16 to 10 per route, then 10 per GraphQL request, then the load gate and the landing order. Each was right, but each sent finished work back for rework (#53, #51, #54, and a fork regression fixed by #93). A lead's attention is best spent fixing those numbers before work starts, not after.
- I sometimes sent lead too much intermediate status. Only landings and decisions are worth its attention.

## What the platform should give each level

**Program lead:**
- **The cost model and the landing protocol** in the charter or plan on day one, with one owner for the landing tool.
- **A machine-load signal and gate scheduling** that agents can read instead of discovering.

**Project leads:**
- **A warning when headroom runs low,** rather than a refused fund.
- **Spend per report** in status, at a glance.
- **A way to see and stop their own workers' leftover processes.**
- **A cheap "read my reports' branches" summary,** so leading by reading doesn't cost a full turn each half hour.

**Workers:**
- **A standard notebook template with a final-handover section kept current,** so stopping one never loses context.
- **Bounded gate and serve commands by default.**
- **A clear rule for who owns shared code.**

## For the next project lead, on day one

- Get the cost ceilings, the landing path and the ownership of shared code in writing before you brief anyone.
- Fund one round at a time, keep a third of your budget for yourself, and retire promptly.
- Keep STATUS.md's first line true. Read diffs, not summaries.
