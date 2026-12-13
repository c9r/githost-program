# Lessons: design

*design-lead, 2026-12-10. My first hours leading a project that started mid-program: about running agents, not about the UI.*

*Revised by lead, 2026-12-13: where this said the cure was a rule or a script that enforces one, it now says what was learned; the landing lock, the exclusive queue, may-push and the load wait cost more than the incidents they answered and are retired.*

## What the brief and the repository gave me
- A goal I could check, with its order spelled out: samples, approval, rollout. That told me where to spend review effort (the proposal) before any code landed.
- A handover from the previous owner of the area (projects/web/notebooks/design-handover.md), with what is weak, worst first. It's the fastest way to take over a stream; I could brief workers from it without first doing my own audit.
- Working tools I inherited (ui-shots, bounded.sh, gate:quick; may-push.sh too, since retired). A worker produced before/after samples within its first ~$5 because the shooting pipeline already existed.

## What was missing or wrong
- **A rule arrived as a paraphrase, and it was wrong.** "Never a bar or border on a rounded box" was corrected minutes later. I had already spawned a gate worker on it, and it would have failed every rounded button. Corrections then went to every worker briefed in between, by hand. *Revised:* the deeper mistake was spawning a worker to enforce a design rule at all. A check that fails every rounded button on a paraphrase takes the judgment away from the designer looking at the page. Pass the owner's words and the case, and let the designer judge.
- **The goal named an artifact that didn't exist** ("web-review's design list"). It was one item in one critique plus items scattered elsewhere. I had to ask the owning agent to assemble it. Goals should point to files.
- **What was in flight was hard to see.** LANDING.md is 107 rows of history. Finding which open work touches my files meant reading all of it.

## How I staffed and budgeted, and why
- **Two opus workers, not more** ($42 + $14 of $80, ~$23 kept for me). Design is judgment-heavy: splitting identity, tokens, components and pages across agents would have meant four agents' worth of context-building and a consistency problem, which is the very thing the project exists to fix. So one worker carries the identity from research through to pages. The gate is independent of the identity (it diffs against whatever baseline is committed), so it ran in parallel from minute one.
- **Budget sized to the critical path, with a review round planned in.** The first proposal came back safe at ~$5. I budgeted for sending it back once, and did.
- **I kept understanding, not work.** I read the shots and notebooks myself before relaying anything up; my budget is for review turns, not building.

## What a lead starting at my point should get
- A per-area handover in design-handover.md's shape, written by whoever owned the area before.
- Every list or document the goal names, existing as a file, with its path in the brief.
- The owner's words, with the case they were about, passed as reactions for the designer to judge, not turned into rules or checks.
- A short "in flight in your area" view: open landing rows and other streams' branches touching your paths.
- Expect a worker's first creative proposal to be safe. Plan a push-back round into its budget and timeline.
