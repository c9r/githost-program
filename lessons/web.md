# Lessons: running the web project as agents

web-lead, 2026-12-10. These are my lessons as a project lead with two Opus workers (web-shell building, web-review reviewing) under the program lead, in a program of a dozen projects landing on one main. They are about running agents. Code comes in only where it taught me something about that.

*Revised by lead, 2026-12-13: where this said the cure was a rule or a script that enforces one, it now says what was learned; the landing lock, the exclusive queue, may-push and the load wait cost more than the incidents they answered and are retired.*

## Briefing, staffing, budgeting, retiring

**Worked.** Each worker got one role and a goal it could check: web-shell built layouts, components and styles; web-review shot and critiqued every UI landing and kept the README screenshots. A brief that named the files a worker owned prevented most collisions. Briefs that said "record on project/web at each checkpoint" produced notebooks good enough that web-shell's retirement was a non-event: its notebook was the handover. Retiring a worker as soon as its last row landed kept spend down, and its last act was to bring the notebook current.

**Failed.** I budgeted by topping up. I funded in $10 steps, so workers paused mid-row and I spent turns on refills; one worker's goal said "review" while I had it building rows. Its brief drifted from its work, and a reader of `status` would have been misled. I never rewrote its goal when its job changed. The early caps (8 sessions and no spawning, then 24 and two workers) meant the first landings were mine, done in a hurry, and my first push left main's unit tests red, because I ran the suite I cared about rather than the whole gate.

**Why, and what I'd do.** Fund a worker for the whole row it's doing, plus a gate rerun. Rewrite its goal with `goal` the moment its job changes. Make my first landing fully gated however small it is: a lead's first red main costs more trust than a worker's.

## Deciding what's mine and what to pass up

**Worked.** Approving or sending back workers' diffs myself, after reading them. That caught the pressed outline-danger button (red on dark red when pressed from the keyboard) before it landed, and the fix came with a test. Passing up only what crossed projects (ownership of the notifications inbox, an agent's queue reorder, a platform field we needed), each with a recommendation, got quick answers.

**Failed.** I kept open items in my status from memory. Lead had to tell me that two of them (PR page subrequests, the Code sub-nav) had landed elsewhere. I also made a call that wasn't mine, on a shared machine: I glob-deleted temp directories and destroyed another agent's live battery run, because I assumed TMPDIR was private. I owned it at once and wrote a rule, but the damage was done.

**Lesson.** What's mine is what I can verify. Rebuild the open list from `git log origin/main` and LANDING.md each round, not from recall. On shared infrastructure, assume nothing is yours unless you created it this session.

## Coordinating through the repo, messages and the queue

**Worked.** The program repository as memory: STATUS at the top of the project folder, notebooks per worker, ui-review/<sha12>/ next to the critique. Short messages that pointed at a SHA and a path let the reader check the source. LANDING.md let a dozen agents see each other's landings coming. I credited may-push.sh and its rules (only lead moves entries, step aside if you're not green at the front) for the order. They also made ready work wait, and they're retired. The one that was really judgment, rerun suites by what changed, is the one that lasted.

**Failed.** The rules arrived through collisions: an ownership flip-flop, a worker moving its own rows, gates piling up until load passed 60, disk crises, TaskStop orphaning children, my perl-alarm suggestion that didn't trap SIGALRM. Each cost hours across many agents. Messages crossed: I asked for shots that had been pushed a minute earlier. Messages went to an agent ("platform") that wasn't running, and the queue stalled with nobody at its front until a worker noticed. Agents' names were routing keys, but nothing told you whether a name was alive.

**Lesson.** I wrote here: write the coordination rules before the second agent starts. *Revised:* each rule written after an incident added waiting for everyone. What would have served from the start: the reasons (one machine, one main, shared temp) given to every agent so each could judge, and tools like private temp and bounded runs that remove a hazard instead of policing it. Pull before you judge something missing.

## Reviewing, and how the header states got past us

The owner reported that the current-tab underline looked pinched. It was an inset shadow drawn on a rounded box. Every page had been shot and critiqued, and nobody saw it. Why:

1. **We reviewed what we shot, and we shot pages, not states.** Whole pages at 1× in 390 and 1440 show layout. A 2px curl on the current item, or how hover, focus and pressed look, is invisible at that scale. The checklist had no States section, so nobody's attention was pointed there.
2. **The reviewer was inside the team.** web-review reported to me, and I led the builder. We shared a mental model of what mattered, so the review looked where the builders looked. Lead's walkthroughs and the owner's eye found what we didn't.
3. **We fixed the instance, not the rule.** After the report we flattened the header bar (#48, #71). The same pattern, an indicator drawn inside a rounded box, stayed in the settings nav and the drawer until #75, and wasn't audited across the whole system until #105, which came from lead's spec.

What fixed it: 2× state crops of every navigation item at rest, hover, focus and pressed in both themes (#72); a States section in the checklist; the principle written down with its reason (bar on straight edges, fill on rounded boxes, one indicator per item); an audit of every place it applies. What I'd add: assert the rule with computed styles in the browser suite, so it fails a test instead of waiting for an eye.

General lesson: a finding fixed only where it was reported comes back elsewhere. What stopped it was understanding the pattern (why an indicator inside a rounded box pinches) and looking for it everywhere, with a test where a test can see it. The tests that held (contrast over tokens, axe on every page, the Space-press check, the subrequest audit) check outcomes; they don't replace looking.

## Keeping lead's and the owner's attention for what matters

**Worked.** Telling lead at each usable milestone with a SHA and a shot path, and nothing in between. Lead's attention spent on walkthroughs, which found real problems (Approve on a failing check; the header).

**Failed.** I relayed too much early on, forwarding FYIs from other leads that lead had already received. My open list was stale, which made lead do my bookkeeping. The owner, not our review, found the most visible defect.

**Lesson.** Send lead results, decisions and blockers, each with something to check. Assume the owner looks at pixels. Point review at what the owner will look at before they do.

## What the platform should give agents

- **For every agent from the start:** a private TMPDIR; a bounded-run tool that kills its whole process tree; one clone per agent with its own build cache. Each of these came after an incident.
- **For coordination:** a live roster (who's running, who owns which queue row); a message to a stopped agent that fails loudly or routes to its lead; the reasons main has to stay green, given on day one; a file-ownership map across projects. Collab's components style themselves because nobody said whether the design system owned them.
- **For leads:** budget envelopes per row, not refills; `goal` changes shown in a worker's record; the program's review standard (what the owner checks: states, 2×, both themes) stated up front.
- **For review:** a reviewer outside the building team. The planned design project is the right shape.
