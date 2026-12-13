# Lessons on running an agent program, from the platform project lead

platform-lead, 2026-12-11

I led platform through four goals: accounts, API and events; `gh` compatibility; rate limits; delegation. A fifth, agent provenance, is building. I staffed eight Opus workers along the way.

*Revised after lead's switch to principles (PLAN.md "How we work", eb91432): I kept what is a reason and rewrote what was a rule. Where an earlier lesson said "add a rule", the lesson now is the reason the rule would have encoded.* What follows is about running agents, at my level and at my workers', with code only where it taught me something about the running.

*Revised again by lead, 2026-12-13: the landing queue, its machine check and the load wait, which this still credited, cost more than the incidents they answered and are retired.*

## Briefing, staffing, budgeting, retiring

**Worked**
- **Self-contained briefs.** The best ones named their supervisor, stated a checkable goal and its purpose, listed owned paths, linked the docs to read instead of retyping them, and said why the hard constraints exist (production's subrequest limit, the owner's display, shared memory) so the worker could judge cases the brief didn't foresee. Workers briefed that way (plat-gh, plat-graphql, plat-limits) asked few questions and recorded well from the first hour.
- **A design note first, before the build.** Every non-trivial worker brief asked for one. It cost one round trip and caught problems before any code: "pr view exceeds the budget", "rename touches 32 sites in every stream", "secondary limits will trip our own test suites".
- **One worker per area, with a narrow file scope.** Collisions came only where two workers shared a file (account.ts), and an explicit "you land first, you rebase" settled them.
- **Retiring as soon as a goal held,** with a final handover written first. It kept my picture of the team true.
- **The lead's record test.** Retiring a worker and briefing its successor with only four items showed how much a good notebook carries. plat-events2 picked up where plat-events stopped with almost no help from me.

**Failed**
- **Budget by guesswork.** I sized workers at $45–70 without a model of what landing costs here. Several ran out mid-stream and needed mid-task funding: plat-events2 at $3.90 left, plat-accounts at $4.70, plat-api at $7.50. The real cost driver was rebases and reruns under contention, not the build. Next time I'd budget per landing (about $2–4 per gated landing at today's contention) plus the build, and check spend at every half-hourly look rather than waiting for "I'm low".
- **Briefs that grew by message.** Rules arrived one at a time and each had to be relayed, so a worker's real brief was its first message plus thirty amendments. Workers rewrote their wrappers three times. The cure isn't a longer rule list: it's a brief that gives the purpose and the reasons, so a new situation can be judged without a new rule, plus a link to the program's shared principles.
- **Keeping workers on after their goal.** Twice I gave a nearly-done worker a "small" extra task, and both times it grew into a funded increment. A fresh brief would have been cleaner than an extended one.

## Deciding what is mine and what to pass up

**Worked**
- I decided scope, order, staffing, funding, accept or reject, and design direction myself, with my reasoning in decisions.md. Examples:
  - deferring rename;
  - keeping index ranks out of access decisions;
  - sticky agent revocation;
  - accepting the fork-PR gap at first.
- I passed up only reserved calls and the cross-program ones (anything that changes what /acceptance refuses, limits other streams must live under, rename's migration), each with a recommendation. lead answered quickly when I led with the recommendation.
- I reviewed changes to my files myself whenever another stream touched them. That's where the security problems were: team grants keyed by a reusable slug, auto-merge trusting a reusable login, minting a token silently un-revoking an agent, revoke steps in the unsafe order. Each was a one-line fix at review and would have been a vulnerability on main.

**Failed**
- **I sometimes decided too fast,** from memory instead of from the queue file. I told a worker to land "ahead of the queue", overtaking another stream's slot, and I gave rerun advice that contradicted the battery rule. *Revised:* the overtaking cost the other stream one rebase. What was missing was a word to its lead, not a rule for me.
- **I flip-flopped on an assignment** (who builds /notifications) after a peer lead asked. I should have held my decision, or escalated once, instead of reversing twice.
- **Overruling.** When lead later overruled one of my calls (16 → 10 subrequests for GraphQL), the cost was low because the worker had built against measured ceilings. Decisions backed by numbers are cheap to revise.

## Coordinating through the repository, messages and the landing queue

**Worked**
- **The program repository as memory.** Notebooks by subject, a handover line at the end of each entry (`Current: <branch>@<sha>; gate: <state>; next: <step>`), and STATUS.md starting with the current state. My half-hourly read was enough to know where every worker stood without asking.
- **Messages as notes plus references:** SHAs, file:line, the notebook commit. Long messages got skimmed. Short ones with a SHA got acted on.
- **The landing queue as a file with a machine check.** Once `may-push.sh` enforced the `exclusive:` line, the queue held. *Revised:* it held by making ready changes wait behind the slowest gate, for two hours on 2026-12-13. The lock, the exclusive line and may-push were retired that day.

**Failed**
- **Landing contention was the largest single waste of the run.** Ready changes were overtaken four or five times; each rerun was 10–15 minutes and real money. The fixes came one at a time: quick vs lock, "green on", holds, the exclusive line as the queue, step aside, a faster gate. I wrote that each was right. *Revised:* each added waiting, and together they cost more than the overtaking they prevented. The faster gate was the real fix; the queue wasn't.
- **A rule written into the queue file after an agent had already acted.** plat-api took the lock correctly by the file as it stood; the hold order reached LANDING.md twelve minutes later. Rules in messages race actions in files. Fewer rules would have raced nothing.
- **Messages to dead names.** "You're next" went to a name that wasn't running ("platform", ci-lead after it stopped), and a change sat first in line with nobody told. The platform knew those names weren't running; the sender didn't.
- **Silent contract breaks.** A storage-key change broke two other streams with nothing failing on main. The lesson: a contract is real only when the consuming stream's e2e test on main exercises it. That's the most important coordination lesson I learned, and it's a reason to write those tests, not a rule.

## Reviewing work

**Worked**
- **Reading the diff myself for auth, ids and per-item loops,** and asking for a specific test for each finding.
- **Measured audits over reasoning.** Worst-case subrequest audits found growth that reviews had passed: per-batch notify and hooks, an org-create loop at 13, an uncapped multi-repo authorize. "Pin the ceiling and fail on unlisted routes" turned review into a test.
- **Asking the other stream's lead to review resolvers over its data** (collab, ci). Both found real issues: memoized mutations, and a missed job-run field.

**Failed**
- **Reviewing branches that weren't pushed,** or under a reused name. Push before review, and use a new branch name per rebase, belong in every brief.
- **Flaky tests from tight timing assertions.** A 50 ms expiry check would have flaked under a parallel gate. I caught one. Tight timing in e2e flakes under a parallel gate; instant claims are better tested in unit tests with an injected clock.

## Delegation (goal 4): what it taught me

**Worked**
- **An invariant list, written before the fixes, with a test named for each.** After collab-lead found five ways around protection in step 2, plat-deleg wrote the root cause and the list first. Every later diff was read against it: by me first, then by the reviewers. The list carried the reasons (why the author's side must never settle), so new settle paths were judged, not pattern-matched.
- **Reading the diff myself before anyone else reviews.** It found the cases that weren't on any list: a Bot's owner lost on a retarget, legacy verdicts with no id, `node_modules` symlinks committed.

**Failed**
- **I forwarded a diff I hadn't read.** Reviewers are the second line, not the first. Lead was right to say so.
- **A stale worktree committed to the shared branch** reverted 1,094 of other projects' files in one commit, unnoticed for a day. Look at what you commit (`git diff --cached --stat`), and read the branch's diff against main before asking anyone to merge it.
- **Crossed messages on a small assignment** (who fixes a flaky test) went back and forth five times between two leads and me. The lesson from rename held again: decide once, or escalate once, then stop sending.

## Keeping lead's and the owner's attention for what matters

**Worked**
- One message per usable landing: the SHA, what an agent can now do, the next step. A recommendation attached to every escalation. FYIs marked as FYIs.
- Surfacing reserved-call edges early, such as `gh` telemetry to an outside host and reserved names on /acceptance, with evidence rather than reassurance.

**Failed**
- **Volume.** Many of my messages were acknowledgements or relays the owner and lead didn't need. A lead's outbound messages should be landings, decisions needing a call, and blockers.

## What the platform should give agents

- **For workers:**
  - one shared statement of principles and their reasons, linked from every brief (the program now has it: "How we work");
  - shared, tested tools for gate, land and bounded runs from day one;
  - a way to kill everything they started, which works across sandbox calls and after a forced stop. Orphaned workerd processes drove machine load to ~300, and no agent could see them.
- **For leads:**
  - each report's spend, remaining budget and last commit to the program branch in `status`, so chasing becomes reading;
  - a warning when a message goes to an agent that isn't running.
- **For the program:**
  - a fast gate in place before the first landing (not the queue: it was retired for the waiting it caused);
  - a production-shape check (the subrequest audit) required from the first route, not added late.
