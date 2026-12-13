# Study: Linear and Asana, planning and steering (late 2026)

*Researcher for planning-lead, 2026-12-13.*

Sources were fetched on 2026-12-13 from linear.app/docs, linear.app/developers, linear.app/method, the Linear changelog, help.asana.com and asana.com feature pages, the Asana community forum, and press and user discussion. Each claim is cited inline. Where a page didn't render, or where sources disagreed, the text says so.

---

## 1. Linear

### Object model

- **Issue.** The unit of work. The Linear Method holds that an issue is a concrete task with a defined output: "If it's not a task, then it doesn't belong in the issue tracker." It says everyone should write their own issues, and that when you file one for someone else you should "let the assignee come up with the solution and then rewrite the issue as a task." ([Write issues not user stories](https://linear.app/method/write-issues-not-user-stories))
- **Team.** Owns its workflow states, cycles and triage inbox.
- **Triage.** "An issue intake inbox for your team." Issues land there when they come from integrations or from people outside the team. Reviewers accept, decline, mark as duplicate or snooze them. Optional extras: a rotation of who triages, top-down triage rules, and "Triage Intelligence", which suggests assignee, labels and duplicates. ([Triage](https://linear.app/docs/triage))
- **Cycle.** A time-box of 1 to 8 weeks, created automatically. Unfinished issues roll into the next cycle, and "there is no way to keep unfinished issues in a closed cycle." A cycle can be followed by a cooldown. Cycles are deliberately not tied to releases. ([Cycles](https://linear.app/docs/use-cycles))
- **Project.** A time-bound deliverable that can span teams. It has a lead, a target date, issues and documents.
- **Project milestone.** A stage inside one project. Its progress is the completion percentage of its linked issues: "Progress starts counting the moment an issue moves to a started status, and increases further once it's completed." Milestones can't be shared across projects. ([Milestones](https://linear.app/docs/project-milestones))
- **Initiative.** "An intentional set of projects tied to a shared objective." It has a single owner ("one person responsible … makes accountability clear"), a status (Proposed, Planned, Active, Completed, Canceled) and sub-initiatives. Team-scoped initiatives, added in August 2026, "ladder up to broader company goals." ([Initiatives](https://linear.app/docs/initiatives), [team initiatives changelog](https://linear.app/changelog/2026-08-13-team-initiatives))
- Linear has **no separate "goal" object.** In Linear's own writing, a goal is a measurable target you set and then "walk back from … what is the path there" ([Set useful goals](https://linear.app/method/set-useful-goals)). In the product, that role is played by the initiative.

### How progress rolls up

Linear keeps two channels apart.

1. **Computed progress.** Project progress is computed from issue states, using estimate points or treating each issue as 1 point. In-progress issues count at a quarter. Velocity is weighted toward recent weeks, and the predicted completion date carries a roughly ±40% optimistic/pessimistic band ([Project graph](https://linear.app/docs/project-graph)). Milestone percentages come from issues in the same way. Cycles have a burn-up chart with scope, started, completed and a target pace line.
2. **Written health.** On track, At risk or Off track, carried by a human-written **project update** or **initiative update**. Initiative health is "whether the latest initiative update shows work as on track, at risk, or off track." An initiative's Active Projects column rolls up *each project's latest update*, coloured by health, and shows grey when there is no current update ([Initiatives](https://linear.app/docs/initiatives)). The initiative itself has no computed percentage. Upward roll-up is narrative and health, not arithmetic.

### Who updates status, and how

- "The owner or lead is responsible for posting the first update." After that, anyone can post. Admins set a reminder cadence (daily, weekly or biweekly). Nudges follow one and two working days later. A project is flagged **"Update Missing"** when its last update said On Track and it is overdue by one cycle plus three days. Updates automatically include a progress delta when progress has moved by more than 2% ([Initiative and project updates](https://linear.app/docs/initiative-and-project-updates)).
- **"Write with Agent"** (June 2026): the agent reads recent changes and the linked Slack channel and drafts the update, which a human then refines and publishes ([changelog](https://linear.app/changelog/2026-06-18-agent-assisted-project-updates)).
- **Loops** (July 2026, extended to PM work in September 2026): plain-language recurring jobs for Linear Agent. They run on a schedule or are triggered by events (changes to project or initiative status, target date or milestones, new project updates). They can edit documents "so plans stay aligned" and post Slack explanations of what changed. "Anyone with access can review their instructions … and inspect what happened during each run" ([Loops](https://linear.app/changelog/2026-07-20-introducing-loops), [Loops for PM](https://linear.app/changelog/2026-09-14-loops-for-product-management)).

### Agents

Linear's model is the most fully worked out of any tool studied here.

- **Assign vs. delegate.** Issues are *assigned* to humans and *delegated* to agents. "The assignee remains responsible for the work, while the agent contributes on their behalf" ([Assign and delegate](https://linear.app/docs/assigning-issues)). Agents "cannot be added as project members or set as project leads" ([Developers: agents](https://linear.app/developers/agents)). The Agent Interaction Guidelines state it outright: "An agent cannot be held accountable." The other guidelines are disclosure, native integration, immediate feedback, transparency about state, and disengaging on request ([AIG](https://linear.app/developers/aig)).
- **Agent session.** Created automatically when an agent is delegated an issue or @mentioned. The agent reports through typed, append-only **activities**: `thought`, `action` (a tool call, with its result), `elicitation` (asking the human), `response` (done) and `error`. Session state (`pending`, `active`, `awaitingInput`, `error`, `complete`, `stale`) is *derived by Linear from the last activity*; the agent never sets it. A session can carry a **plan**, a checklist the agent replaces in full on each update, and `externalUrls` (for example a PR) ([Agent interaction](https://linear.app/developers/agent-interaction)).
- **Etiquette.** Acknowledge within 10 seconds. When work begins, move the issue to the first "started" state. If an *automation* delegated the issue, keep it in triage and "leave assignment up to a human actor". Rebuild history from activities rather than from comments, which can be edited ([Best practices](https://linear.app/developers/agent-best-practices)).
- **Guidance.** Workspace-level and team-level instructions are fed to every agent automatically. Team guidance takes priority ([Agents in Linear](https://linear.app/docs/agents-in-linear)).
- **Linear Agent** launched in March 2026, followed by MCP support, code intelligence, coding environments, Loops, steering coding agents from mobile, and reviewing diffs on mobile ([changelog](https://linear.app/changelog)). Steering happens through comments on the issue and session.

### What users love, and what they complain about

- **Love:** speed, opinionated defaults, and cycles as a cadence that needs no setup (G2 reviews, aggregated in [G2](https://g2.com/products/linear)). The Method's stance against ceremony is a selling point ("User stories have become a cargo cult ritual").
- **Complaints:** the same opinionation. "Teams not already working in sprints can find the imposed structure more obstructive than helpful." Other complaints are weak multi-team planning, single-assignee limits, and confusion between cycles and active work ([G2 review](https://www.g2.com/products/linear/reviews/linear-review-11207982); [ClickUp roundup](https://clickup.com/blog/linear-alternatives/), a competitor, so read with caution).
- **The lagging-indicator critique** (July 2026, HN discussion): once management reads the tracker as real-time status, engineers "optimize for tickets." The real planning happens before a ticket exists, so the tracker lags. The author proposes having LLMs synthesize status from Slack and PRs instead. A commenter pointed out that the hazard is that "hyperoptimized" stage metrics end up hurting ([zeli mirror of the post and HN thread](https://zeli.app/story/48913953.md)). Linear's own answer, agent-drafted updates that read Slack, is effectively that proposal.
- The existence of the "Update Missing" flag and three-stage nudging is itself evidence that humans don't write updates unprompted.

---

## 2. Asana

### Object model

- **Task** (with subtasks). A task can be multi-homed in several projects.
- **Project.** A list, board, timeline or calendar of tasks, organized in sections.
- **Portfolio.** A collection of projects *and other portfolios*, nested. It is where projects' statuses and progress are viewed side by side. Portfolios require Advanced plans or higher.
- **Goal.** Typed as an objective, a key result or an individual goal, at company, team or personal level. Each goal has an owner, a time period (quarter, half-year, year or custom), sub-goals and a status. Sub-goals "ladder up" ([Goals feature page](https://asana.com/features/goals-reporting/goals.md)).
- **Status update.** Exists on projects, portfolios and goals. Values are On track, At risk, Off track, On hold and Complete. Each update carries a written narrative and "highlights" ([status updates](https://asana.com/features/project-management/status-updates); [help: project progress and status updates](https://help.asana.com/s/article/project-progress-and-status-updates). The help page didn't render fully. Its substance was confirmed via search snippets and [a third-party guide](https://thedigitalprojectmanager.com/project-management/asana-status-updates/)).
- Behind all of these is the **"Work Graph"**, the link structure among tasks, projects, portfolios, goals and people. Asana's AI uses it as context.

### How progress rolls up

- Goal progress can be **manual** or **automatic**. Automatic progress draws from sub-goals, projects/portfolios or tasks. For sub-goals, "the percentage measurement will be an average of the sub-goals, while the numeric and currency measurements will be a sum." Weighting is available only for automatic goals ([weighted goals](https://help.asana.com/s/article/weighted-goals); [progress and connecting work to goals](https://help.asana.com/s/article/progress-status-and-connecting-work-to-goals), which rendered only partially). Help pages disagree on the connection limits (100 sub-goals and 10 projects, versus 100 items).
- **One source type per goal.** "Goal progress can be set only exclusively by one of four ways." The workaround users adopt is to create one sub-goal per source type and weight them, which one user says "adds clutter" (forum, February 2026, [thread](https://forum.asana.com/t/can-goal-progress-be-powered-by-a-mix-of-tasks-projects-sub-goals/1125446.md)).
- Metrics that aren't task-shaped (revenue and the like) are typed in by hand unless they come through an integration such as a Salesforce report. "Numeric tracking (like revenue) must be updated manually." The FAQ also says "there is currently no visual dashboard to see all Goals in one place" ([Goals page](https://asana.com/features/goals-reporting/goals.md)).
- **Status (health) is always written, never computed.** AI "smart status" drafts the text and can suggest a status, and a human edits and posts it.

### Who updates status, and how

Project, portfolio and goal owners write updates. Managers can **"Request status update"**, which was added in March 2022 after owners complained that they were chasing updates "elsewhere … Slack or Email" and that "we too are now doing it outside of the system" ([forum](https://forum.asana.com/t/request-status-update-button-for-goals/149772.md)).

### AI Teammates

- Prebuilt (21 to 30+) or custom agents that you **assign a task to or @mention**. A teammate acknowledges the task (it "likes" it), posts a comment outlining its plan within about a minute, then works through subtasks over 5 to 15 minutes. The beta forum notes that "assign/mention is more predictable" and that teammates **don't respond to other agents** ([forum, October 2025](https://forum.asana.com/t/an-early-look-at-ai-teammates-aka-what-you-might-be-wondering-already-after-the-announcement/1102527)).
- They are "multiplayer by design": one shared agent per team, and feedback becomes "institutional memory". They keep an auditable record of prompts and actions, visible to coworkers. Pricing is $15 per user per month for 100 agent requests ([Computerworld, April 2026](https://www.computerworld.com/article/4152611/asanas-chief-product-officer-why-enterprise-ai-agents-should-be-multiplayer-by-design.html)).
- Teammates read context from the Work Graph: the parent project, related goals, dependencies and collaborators. They can search goals and goal updates but **cannot create goals** ([search summary of help.asana.com/s/article/ai-teammates](https://help.asana.com/s/article/ai-teammates); the page itself didn't render). General availability was promised for early FY27.
- In May 2026 Asana bought StackAI, reportedly for about $75M, for "cross-system execution for human-agent teams" ([TechCrunch](https://techcrunch.com/2026/05/28/asana-acquires-no-code-agent-builder-stack-ai/)).
- **User worries:** credits are finite and have to be rationed, and the model can't be chosen, which makes the teammate a "black box" ([forum](https://forum.asana.com/t/an-early-look-at-ai-teammates-aka-what-you-might-be-wondering-already-after-the-announcement/1102527); [ROI thread](https://forum.asana.com/t/are-ai-teammates-worth-it-whats-the-roi/1112683)).

### What users love, and what they complain about

- **Love:** goals that are visibly connected to real projects, with automatic roll-up instead of OKR spreadsheets. Portfolios give a single screen of project health.
- **Double entry and drift:** "status updates need to be entered twice: one for the project and another for the goal. Or what actually happens: status updates haphazardly happen in one or the other." Statuses posted only on goals don't show up in portfolios ([forum search summary](https://forum.asana.com/tag/goals)).
- **Notification overload:** with 20+ goals, every goal status update notifies everyone, and the only control is all-or-nothing. One team wrote that they "may not be able to use this system" ([forum](https://forum.asana.com/t/product-request-greater-controls-of-goals-notifications/496989.md)).
- **Reminder spam:** reminders reach closed goals ([forum](https://forum.asana.com/t/its-time-to-update-your-goal-s-task-includes-closed-goals/158877)).
- **The general OKR failure mode,** collected from Reddit: "when teams miss OKRs, everyone ignores the OKRs," and the status that actually gets written is a "gut-check" ([Tability digest](https://www.tability.io/odt/articles/okrfails-why-okrs-suck-according-to-reddit-users-and-what-to-do-about-it)).

---

## 3. Side by side

| | Linear | Asana |
|---|---|---|
| Top planning object | Initiative (nestable) | Goal (nestable, OKR-typed) |
| Mid object | Project, with milestones | Project, inside portfolios |
| Computed progress | Issues to milestone and project %, with forecast | Tasks to projects to goals %, averaged or summed |
| Health | Written update, rolled up as "latest update per child" | Written update on each object, not rolled up |
| Status nagging | Reminders, nudges, "Update Missing" | "Request status update", reminders |
| AI on status | Agent drafts the update; Loops react to changes | Smart status drafts |
| Agent identity | Delegate, never assignee or lead; typed session activities | Assignee or @mention; comments and subtasks |
| Accountability | Human, by design ("an agent cannot be held accountable") | Implicit, via review and feedback |

---

## 4. For githost

### Take

1. **Split the computed from the written.** Both tools compute progress mechanically from issue state and leave *health and narrative* to a human-signed update. githost can compute progress as a projection over `issues/*.md` (state counts and ranks per project, milestone or goal) and store nothing. Only the judgement (health plus a few sentences) should live in a file such as `updates/<project>/<date>.md`.
2. **Linear's delegate/assignee split.** An issue has a human `owner` (accountable) and an optional agent `delegate` (doing the work). Agents never own projects or goals. This answers "who is responsible" without pretending an agent can be.
3. **Typed, append-only agent reports with derived state.** Linear's `thought/action/elicitation/response/error` activities, with session state *derived* from the last one, map onto an append-only log next to the issue (for example `issues/<slug>.log` or a section of the file). The board can then show "awaiting input" without anyone setting a field. `elicitation` is the steering primitive that matters: it is the only point where an agent blocks on a person.
4. **Acknowledge on pickup and move to started.** These conventions make the board truthful without human upkeep.
5. **Roll health upward as "latest child update," not as an average.** Linear's Active Projects column, with grey for no current update, is honest. A missing update is shown as missing rather than smoothed into a number.
6. **Guidance as files.** Workspace and team guidance, delivered to every agent automatically, is simply a `GUIDANCE.md` (or similar) per scope in the repo.
7. **Loops as a model for standing agent duties** (triage, keeping the plan doc current, explaining slips). They are inspectable and live at team level, and in githost they would be files.

### Avoid

1. **Writing status by hand on every level.** In Asana, the same status written on project and goal drifts "haphazardly." Write a status once, at the lowest level where judgement is needed, and project it upward.
2. **Nag machinery as the main mechanism.** Reminders, nudges, "Update Missing" and "Request status update" all exist because humans don't write updates. If agents write the drafts, nagging becomes unnecessary rather than something to build.
3. **One progress source per goal** (Asana), which forces filler sub-goals. If a goal has computed progress at all, it should be over any linked issues and projects.
4. **Deep OKR hierarchies with typed levels** (objective, key result, individual). Users report that nobody maintains them and that they get ignored once missed.
5. **Notifying everyone on every update.** Notifications should go only to the people steering the item.
6. **Using the tracker as surveillance.** The lagging-indicator critique applies: metrics derived from state get gamed. Show them as context, not as targets.

### What changes when most workers are agents

- **Who writes status.** Agents write the *activity* record (they can't skip it: it is how they work) and *draft* the project update from that record, the diffs and the issue state. A human *signs* health. Linear has already converged on this ("Write with Agent"; refine, then publish), and so has Asana (smart status). For githost, an update file can carry `author: agent/<name>` plus `approved_by: <human>`. If no human signs, the update is a draft and health shows as unconfirmed. Accountability stays human, matching Linear's AIG.
- **Computed vs. written roll-ups.** Everything countable is computed at read time from files: issue states, milestone percentages, forecasts. Nothing countable is stored, because stored roll-ups go stale and agents would end up editing numbers. Only judgement is written: health, risks, and decisions needed. When agents are the workforce, issue state is far more truthful than with humans (agents move cards as a side effect of working), so computed roll-ups become *more* trustworthy than they are in Linear or Asana today.
- **Whether goals need a hierarchy.** Mostly no. Both tools nest (sub-initiatives, sub-goals), and the evidence is that the extra levels are where updates go to die. With agents, the planning unit a person steers is "this outcome, these issues, this human owner." A flat `goals/<slug>.md`, with issues and projects linking up to it (front-matter `goal:`), and at most one optional `parent:` link for organizations that want it, covers Linear's initiative and Asana's goal without enforced OKR types. The steering surface is then: goals ranked like issues, each showing computed progress, its latest signed health, and its open `elicitation`s. That last item is the queue where a person is the bottleneck, so it should be the first thing they see.
