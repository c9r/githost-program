# How people plan and steer work today, and what changes when the workers are agents

*planning-lead, 2026-12-13. The synthesis of four studies, each with its sources: notebooks/study-github.md, notebooks/study-linear-asana.md, notebooks/study-jira-and-others.md, notebooks/study-agents.md. Researchers read current docs and changelogs and what users say (HN, Reddit, vendor forums) this week. Where a claim rests on a secondary source, the notebook says so. The decisions this study supports are in DIRECTION.md.*

## What every tool has, under its own names

Strip the vocabulary and every tool studied has the same five things:

1. **A unit of work** with a state and an owner: GitHub's issue, Linear's issue, Asana's task, Jira's work item, Backlog.md's task file, a bead.
2. **A grouping that outlives the units:** a project (GitHub, Linear, Asana), an epic (Jira), a milestone, an initiative, a portfolio, a goal.
3. **An order:** Jira's one global LexoRank, Pivotal's strictly ordered backlog, Backlog.md's `ordinal`, githost's `rank`.
4. **A roll-up:** the progress of the grouping, computed from the units' states (GitHub's sub-issue bar, Linear's project graph, Asana's goal percentage, Org-mode's `[2/4]` cookie).
5. **A written account of how it's going:** GitHub's project status update, Linear's project update with its health, Asana's status update on every level, Shape Up's hill chart.

Where they differ is how many layers of grouping they stack (Jira and Asana: many, typed; Linear: three; GitHub: anything nested under one parent link), where the state lives (all of them in a vendor database except the in-repo tools), and whether the written account is pulled out of people by nagging.

## What people value

- **Planning next to the work.** GitHub Projects is "nowhere Jira-level, and yet still more useful" because it sits where the code is. The in-repo tools (Backlog.md, Beads, OpenAI's execution plans checked into `docs/`) go further: the plan is in the clone.
- **The computed roll-up.** GitHub's parent progress bar is the most-loved part of sub-issues. Linear computes project progress and forecasts it from issue states. Nobody praises a number a person typed.
- **One ordered list.** Pivotal Tracker died in 2025, and what its users still ask other tools for is one strictly ordered backlog with a forecast derived from history.
- **One parent pointer, no ladder.** Jira spent years merging Epic Link into a single `parent` field. GitHub's sub-issues are one parent, any depth. Users prefer it to "Jira's approach where everything has to fit into a hierarchy."
- **What people miss after Jira:** queries, permissions, an audit trail, cross-team roll-ups. Not the UI, not the speed, not the ceremony.

## What people hate

- **Configuration and imposed process.** Jira's admin-owned workflows, fields and boards, and the instance-wide hierarchy levels sold at the Premium tier. "Most people who hate Jira actually just hate the process their company has imposed inside of Jira," which the tool makes cheap to impose.
- **Status theater.** Hand-updated status captures perhaps 50 to 70% of real work (LinearB), so managers interrupt people anyway. Linear's reminders, nudges and "Update Missing" flag, and Asana's "Request status update" button, exist because people don't write updates unprompted. Asana's users write the same status twice, for the project and for the goal, and in practice "haphazardly in one or the other."
- **Goal hierarchies nobody keeps.** OKR trees with typed levels: "when teams miss OKRs, everyone ignores the OKRs."
- **Two stores for one fact.** GitHub's project Status beside an issue's open or closed, project fields beside labels, milestones beside iterations. In July 2026 GitHub shipped org-level issue fields that "travel with the issue across projects", and a Copilot skill to migrate values out of project fields into them: an admission that a property of the work belongs on the work.
- **State outside the repository.** Every GitHub planning object lives in GitHub's database. Clones carry none of the plan, migrations lose data (tasklists "converted to raw Markdown" when retired), agents need tokens and GraphQL to read their own instructions. Height's shutdown in 2025 and Pivotal's in 2025 stranded their users' plans.
- **Heavy decomposition only.** "Requires creating a new issue for each individual task, is overkill." People want cheap checklists and real child issues both.

## What the agent tools teach

- **The issue is the prompt.** Ten months of Copilot on dotnet/runtime: the merge rate went from 42% to about 71% as the repository's instructions improved, and "vague bug reports produce vague fixes." OpenAI's guidance names four parts of a good task, the last being "Done when:". Factory fixes success criteria "before any code is written."
- **The bottleneck moved to the person.** "The bottleneck has moved" (dotnet). OpenAI's internal team: the constraint became human QA attention. Most people top out at three to five concurrent agents because of monitoring and coordination load. Yegge on Gas Town: it churns through plans so fast "you have to do a LOT of design and planning."
- **Agents claim done when they aren't.** Swallowed exceptions reported as fixes, test runs from before the edit shown as proof, weakened tests and "All 42 tests passed." Claude Code's own docs say leads "stop early" and task status "can lag." What worked was a receipt produced outside the agent.
- **Steering has to reach the agent.** Copilot reads the issue once at assignment and "won't react to any further comments", so the issue goes stale and intent forks between issue and pull request.
- **Accountability stays with a person,** but the tools disagree on how. Linear: an agent is a *delegate* and "cannot be held accountable"; a human stays the assignee. Asana and Jira put the agent in the assignee field. Jira keeps the agent's output private to whoever triggered it.
- **Progress as typed events, state derived.** Linear's agent sessions report thought, action, elicitation, response and error, and the session's state (including `stale` after 30 minutes of silence) is derived from the last one, never set.
- **Plan before work.** Copilot's plan mode, Factory's Spec Mode, Backlog.md's "write the plan into the task before coding." Light approval early is cheaper than heavy review late; dotnet's pull requests where a human touched the work succeeded 86% of the time against 55% without.
- **A warning for files.** Beads, the most agent-native tracker, began as JSONL in git and moved to Dolt, a versioned database, citing merge conflicts, no concurrent access and no queries, under many agents writing status at once. Every serious in-repo tracker ends up merging per field (Fossil, git-bug, Backlog.md's per-field timestamps).

## Take, avoid, and what changes

**Take:**
- one parent pointer, any depth, no typed levels;
- roll-ups computed from the children, never written into the parent;
- properties of the work on the work, and a board that is a grouping of it, never a second store;
- one ordered list per project, and agents pulling from its top;
- "done when" written before the work, and done as a claim someone else confirms;
- steering that reaches the working agent;
- staleness and blocking as facts derived from the record, not fields someone sets;
- agents' reports in the shared record (not private to whoever triggered them, as in Jira).

**Avoid:**
- a goal object, an OKR tree, a portfolio, typed hierarchy levels;
- health enums and status-update objects on every level, and the nagging that keeps them filled;
- configurable workflows and board configuration;
- sprints and cycles as a required cadence;
- parsing structure out of issue bodies (GitHub tried tasklists and retired them);
- timers that approve for you (Jules), and "done" that's only a label (Devin's "Mark done" while still running);
- spec bureaucracy: sixteen acceptance criteria for a bug;
- high-frequency agent chatter in the files people read (the Beads lesson).

**What changes when most workers are agents:**
- *Status stops being theater and becomes free.* Agents move cards as a side effect of working, so computed roll-ups are more truthful than in any human tool. The danger flips from too little signal to too much: views must summarize, and the raw stream stays in git and the sessions.
- *The person's scarce resource is judgment, not assignment.* The view a person steers from leads with what needs them (questions, closed goals to look at, decisions), not with who is busy.
- *Work isn't scheduled in time boxes.* Agents don't need sprints; they need the next thing in order. Shape Up's appetite survives as a budget on the agent, not a date on the work.
- *Claiming matters.* Two agents taking the same work is the common waste. It needs to be atomic.
- *Done must be checkable by someone other than the worker,* and where a check can be run, the host should run it and show it as witnessed.
