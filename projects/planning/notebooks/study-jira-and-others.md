# Study: Jira, Shape Up, and plain-text / in-repo trackers

*Researcher for planning-lead, 2026-12-13.*

Scope: Jira as it stands in late 2026, and why people hate it and what they miss after leaving. Then Basecamp's Shape Up. Then the plain-text and in-repo trackers, including the new agent-oriented ones (Backlog.md, Beads, Taskmaster). Then short notes on Sourcehut, Forgejo, Plane, Height and Pivotal Tracker. Sources are cited inline and were fetched this week. Where a page could not be fetched, I say so. Claims I could not verify are marked.

---

## 1. Jira (2026)

### 1.1 Model

**Hierarchy.** The default Jira ladder is Epic, then Story/Task/Bug, then Sub-task. Atlassian merged the old "Epic Link" and "Parent Link" fields into a single **Parent** field. It announced this in 2023 and rolled it out in 2024. Where both old fields held a value, the migration kept the Epic Link value ([Atlassian: epic-link replaced with parent](https://support.atlassian.com/jira-software-cloud/docs/upcoming-changes-epic-link-replaced-with-parent)). The move broke integrations, for example a Smartsheet connector, and the quick-create dialog for a while ([JSWCLOUD-26119](https://jira.atlassian.com/browse/JSWCLOUD-26119)). The lesson is that a "parent" pointer is the right primitive, but changing it in a running system is expensive.

Levels **above** Epic, such as Initiative or Theme, exist only in **Jira Plans** (formerly Advanced Roadmaps), which needs a Premium or Enterprise plan. An admin has to map each plan level to a work type, and that mapping applies across the whole instance ([Atlassian: configure custom hierarchy levels](https://support.atlassian.com/jira-software-cloud/docs/configure-custom-hierarchy-levels-in-advanced-roadmaps/); [community thread on instance-wide effect](https://community.atlassian.com/forums/discussion/3233196/how-do-i-create-an-initiative-as-a-parent-above-the-epic)). Plans cannot add levels **between** Epic and Sub-task ([community answer](https://community.atlassian.com/forums/Jira-questions/Guidance-on-implementing-Epic-Feature-Story-hierarchy-in-Jira/qaq-p/3198888)). So the hierarchy is fixed in the middle and sold by the tier at the top.

**Terminology.** Since March 2025, "issue" has become "work item" or "work" across Jira Cloud. Atlassian said "issue" felt limiting for non-bug work. JQL did not change ([Atlassian community: "Work" is the new collective term](https://community.atlassian.com/forums/Jira-articles/It-s-here-Work-is-the-new-collective-term-for-all-items-you/ba-p/2954892)).

**Workflows and boards.** A board is a saved **JQL filter** plus a **column-to-status mapping**. Each column holds one or more workflow statuses. Statuses left unmapped hide their items from both the board and the backlog. "Jira only considers work items in the right-most column of your board as complete" ([Atlassian: configure columns](https://support.atlassian.com/jira-software-cloud/docs/configure-columns/)). Scrum boards add sprints, which are time boxes you plan by dragging from the backlog. Kanban boards have no sprints, only WIP limits. Either way, the board is a **projection**: a query over items plus a status-to-lane mapping. That is the same shape githost already has.

**Ordering.** Jira keeps one global **Rank** per item, stored as a LexoRank string that admins can see but not edit. "An issue has only one rank even if it's included in multiple boards", and ranks are compared "regardless of their Jira project, issue type, or associated board." When rank strings grow too long (128 characters, and 160 for an immediate rebalance on Server/DC), Jira rebalances them in the background ([Atlassian: managing LexoRank](https://confluence.atlassian.com/adminjiraserver0917/managing-lexorank-1431246916.html)). This is the industrial version of githost's numeric `rank`. Fractional or lexicographic ranks avoid renumbering on every drag, but they occasionally need a rebalance. A rebalance in githost would be a commit that touches many files.

**Agents.** Since 2025–26, "Agents in Jira" puts Rovo and third-party agents (GitHub Copilot coding agent, Claude, Figma) in the **assignee** field. You can trigger them by @mention, by a workflow transition, or by a board column, where "the agent is triggered when any team member moves a work item to the allocated status." Agent activity shows on the item, but "only you can view, interact with, and share the agent's output" until a person turns it into a comment by hand, and each invocation spends Rovo credits ([Atlassian: collaborate on work items with AI agents](https://support.atlassian.com/jira-software-cloud/docs/collaborate-on-work-items-with-ai-agents/)). Jira's answer to agents is therefore an agent as a **private assistant to the human who triggered it**, not a worker whose reports land in the shared record. Using a column as a trigger ("drop the card here and the agent starts") is the idea worth noting.

### 1.2 Why people hate it, sorted

Most of the voices below come from HN's "I Fucking Hate Jira (2022)" thread, posted 14 Feb 2024, with 280 points and 281 comments ([HN 39374797](https://news.ycombinator.com/item?id=39374797)). The rest come from LinearB's "Jira is a microcosm of what's broken in software development" ([dev.to, 2020](https://dev.to/linearb_inc/jira-is-a-microcosm-of-what-s-broken-in-software-development-4lj3)).

**Configurability and admin burden.**
- "It's too configurable. It's like the company wiki." (IshKebab). Ad hoc setup leads to inconsistent statuses and fields.
- "There are so many duplicated fields, unused fields." (bigmattystyles)
- "having a handful of manager users who are the only ones who can create boards/transitions" (lmm)
- "Jira's complexity is part of why it scales poorly" (lmm)
- The counter-view: "My corporate jira gives me full control over the workflows, what fields are shown" (ta1243). The same power reads as freedom to some users and as a trap to others.

**Process imposed from above.**
- "Most people who hate Jira actually just hate the process their company has imposed inside of Jira" (HN, via search summary). This is the most common defence, and it is also a complaint, because the tool makes imposed process cheap to impose.
- "Your manager will then arrange your stories in priority order, Stories must be worked in priority order." (annoyingnoob)
- "I don't like the whole unnecessary framework around it." (wkat4242)
- LinearB: Jira was designed for its buyers (PMs and their managers), not its daily users. "Developers don't manage tickets for a living, they write code for a living" (quoting Justin James).

**Slowness.**
- "Jira is slow as shit, in both its hosted and on-prem forms" (michaelt)
- "A simple web page should not consume 100% of my CPU." (IshKebab)

**Status-reporting theatre.**
- "Companies still pay for it though because PMs love the pretty burndown charts" (IshKebab). Jira "delivers sweet, sweet dashboards to upper managers" (bitwize).
- "It enables overachieving in doing tickets, which should never be a goal, to the detriment of things that are actual goals." (tomohawk). Ticket throughput replaces outcomes.
- LinearB: engineers update status by hand, so the board captures maybe 50–70% of real work. Execs still can't answer "when, what's at risk" from it ("There's nothing on the Jira board that answers those questions"), so they interrupt engineers anyway. The status ritual costs effort and still doesn't inform anyone.

**Hierarchy.**
- "The invention of Jira subtasks is an affront to dev teams" (LinearB). Subtasks fragment a story's progress into checkbox counts.
- On epics and the other levels: "No one knows why, nor have they found a good way to integrate them all into The Workflow." (blueskythinking)
- The structural problems from 1.1: the fixed middle, the paywalled top, instance-wide config, and a painful migration from Epic Link to Parent.

### 1.3 What people miss when they leave

- **Query power (JQL) and the reports built on it.** People leaving for Linear report that its filter builder "has a lower ceiling" than JQL. In one team the holdout was the person whose compliance reports ran on JQL, and PMs struggled to "prove velocity" to leadership afterwards ([ones.com roundup of Reddit takes](https://ones.com/blog/linear-vs-jira-reddit-8-honest-takes-from-real-dev-teams/). This is a vendor blog summarising Reddit, so treat it as indicative only).
- **Permissions and visibility controls.** "Jira is the only tool I know that has proper permission and visibility controls." (lolpanda, HN)
- **A durable record.** People praised Jira for documenting conversations and for linking commits to issues automatically (tootie, nomel, HN). Some report "I now think of JIRA wistfully" after moving to companies without it (glial).
- **Configurability itself**, when a small team owns it ("Jira is brilliant. It is team-led.", ta1243).

The pattern: people miss **queries, permissions, audit trail and cross-team roll-up**. They don't miss the UI, the speed, or the mandated ceremony.

---

## 2. Basecamp's Shape Up

- **Appetite, not estimate.** "Appetites start with a number and end with a design." "An appetite is completely different from an estimate." Time is fixed and scope varies: "Without a time limit, there's always a better version." Work comes in a small batch (one to two weeks) or a big batch (six weeks) ([Shape Up ch. 3, Set Boundaries](https://basecamp.com/shapeup/1.2-chapter-03)).
- **Bets, not backlogs.** "Backlogs are a big weight we don't need to carry." Before each six-week cycle, a **betting table** picks from a few shaped pitches. Nothing else is on the table, so the meetings are "infrequent, short, and intensely productive." A **bet** commits a team for one cycle with no interruptions. The **circuit breaker** cancels any project that doesn't ship in one cycle, by default, instead of extending it. **Cool-down** is two weeks between cycles for fixes and for the next betting table. Important ideas resurface on their own ([Shape Up ch. 7, Bets Not Backlogs](https://basecamp.com/shapeup/2.1-chapter-07)).
- **Progress as a hill, not a count.** Task counts mislead because "to-do lists actually grow as the team makes progress." Every **scope** is a dot on a hill. Uphill means unknowns are still being worked out, and downhill means the plan is clear and is being executed. A dot that stops moving shows someone is stuck "without anyone having to say so." Push the riskiest scopes uphill first ([Shape Up ch. 13, Show Progress](https://basecamp.com/shapeup/3.4-chapter-13)).

For githost, Shape Up gives the cleanest answer to "what is a goal": a **bounded bet with an appetite and a kill rule**, not an open-ended epic. It also gives the cleanest answer to "how do I see progress without asking": **position on a hill per scope**, as reported by the worker, with **staleness** as the signal.

The Pivotal-era version of the backlog critique agrees. thoughtbot: "The Icebox is where stories go to die." Keep a triaged inbox with the "goal of having an empty Inbox", and delete things, because good ideas "will certainly come up again" ([thoughtbot](https://thoughtbot.com/blog/the-icebox-is-where-stories-go-to-die)).

---

## 3. Plain-text and in-repo trackers

### 3.1 Classic plain text

- **todo.txt.** One task per line. `(A)` priority must come first, `+project` and `@context` are inline tags, and tools add their own `key:value` pairs such as `due:` or `pri:` ([todo.txt README](https://github.com/todotxt/todo.txt)). It has no hierarchy and no ordering beyond line order and priority. It shows that a tiny, greppable grammar plus open `key:value` extension lasts a long time. It also shows that one shared file is the worst case for merges.
- **Org-mode.** Headings form a tree, and TODO keywords on any heading give the state. **Statistics cookies** `[2/4]` or `[50%]` on a parent roll up its children. By default they count direct children only. You need `COOKIE_DATA: todo recursive` or `org-hierarchical-todo-statistics` to count the whole subtree, and a cookie that sees both checkboxes and TODO children is "ambiguous" until you say which to count. A hook can mark a parent DONE when all its children are done ([Org manual: Breaking down tasks](https://orgmode.org/manual/Breaking-Down-Tasks.html)). This is the clearest prior art for a **derived roll-up written into the parent**, and for the questions githost will face: count direct children or the whole subtree, and is the parent's state derived or set?
- **Obsidian Kanban.** A board is one Markdown file with `kanban-plugin: basic` in its front matter. Each `##` heading is a lane, and each `- [ ]` item is a card. Forks add WIP limits as `(N)` on the heading. The original plugin has been unmaintained since 2023 ([Obsidian plugin directory](https://community.obsidian.md/plugins/kanban); [Boardflow fork](https://community.obsidian.md/plugins/boardflow-kanban)). Board as a single document means ordering is free (it is file order) but concurrent edits conflict. githost made the opposite choice (one file per issue, board derived), which is the right one for many writers.

### 3.2 Git-native trackers

Andrew Nesbitt's survey ([Issues in the repo, Aug 2026](https://nesbitt.io/2026/08/20/issues-in-the-repo.html)) groups them by where the data lives:

| Storage | Examples | Merge behaviour | Weakness |
|---|---|---|---|
| Files in the working tree | Bugs Everywhere, ditz, git-issue (`.issues/`, nested repo), GitRoot | Ordinary 3-way text merge. Appending comments merges cleanly. Editing the same title line conflicts. | "the branching problem is unavoidable while mutable metadata is in the same tree as the code it describes" |
| Orphan branch | ticgit, haxy | Separate history | `push --prune`/`--mirror` can delete it, then `gc` |
| git notes | git-appraise | `cat_sort_uniq`, one JSON object per line | A note "has to hang off an existing commit" |
| Custom refs | git-bug, Gerrit NoteDb, Radicle | Replay an operation log ordered by Lamport clock | Needs extra refspecs, invisible without the tool. Concurrent edits to one field resolve silently. |
| Built into the VCS | Fossil | Per-field last-writer-wins, "no conflict markers" | Not git |

**git-bug** stores operations, not state. Packs of JSON operations are kept as blobs, ordered by a Lamport clock with the pack id as tiebreak. The entity id is the hash of its first commit, and "merging is simply adding new commits at the end of the chain" ([git-bug data model](https://github.com/MichaelMure/git-bug/blob/master/doc/model.md)). **Fossil** deliberately keeps tickets *out* of the source tree, because check-ins are immutable, ticket files clutter the tree, and ticket permissions should differ from commit rights. Each edit is an artifact that holds only the fields it changed, and state comes from replaying those artifacts in timestamp order, so "Tickets do not branch" ([Fossil bug theory](https://fossil-scm.org/home/doc/trunk/www/bugtheory.wiki)).

Two points matter for githost. (a) Fossil's objection, that mutable ticket state shouldn't branch with code, is the central design tension. githost's answer has to be explicit about *which branch's* `issues/` is canonical (presumably the default branch) and how other branches' edits show up. (b) Field-level merging (Fossil, git-bug, Backlog.md below) beats whole-file text merge for front matter. A projection layer can do it even when storage is plain files.

### 3.3 Agent-oriented in-repo tools (2025–26)

**Backlog.md** ([README](https://github.com/MrLesk/Backlog.md); [CLI instructions](https://raw.githubusercontent.com/MrLesk/Backlog.md/main/CLI-INSTRUCTIONS.md)) is the closest relative to githost's model:
- One `.md` per task with YAML front matter, under `backlog/tasks/`. Fields include status, assignee, labels, priority, `ordinal`, parent (`-p`), `dependencies`, milestone, acceptance criteria (`--ac`), and a project-wide **Definition of Done** copied into every new task.
- **Ordering:** an optional numeric `ordinal`, lowest first. Tasks without one sort by priority, then by ID.
- **Readiness is computed, never stored.** `dependencyGraph` and `readiness` are derived at read time. Unknown or ambiguous dependencies "fail closed" and block the task. `task flow` groups open work into dependency "steps", and `--ready` lists unblocked tasks.
- **Milestones** show as swimlanes on the board.
- **Cross-branch state** is the part to study closely. Views merge task state across local branches, worktrees and (optionally) fetched remote branches. **Per-field timestamps** (`field_updated_at`) let "a label added at 10:05" not "undo a status set at 10:00". IDs are allocated after a fresh fetch of `origin`, but "independent clones cannot guarantee exclusive ownership", so `backlog doctor --fix` renumbers duplicates. Claiming warns if someone else is already assigned and needs `--take-over`.
- **Agent protocol:** one task per session and one PR per task. The agent writes its implementation plan into the task *before* coding. If the output is bad, clear the plan and notes, refine the task, and rerun in a fresh session. The README says almost all of Backlog.md's code was written by agents working through Backlog.md.

**Beads (`bd`, Steve Yegge)** ([README](https://raw.githubusercontent.com/steveyegge/beads/main/README.md); [Better Stack guide](https://betterstack.com/community/guides/ai/beads-issue-tracker-ai-agents/); [Thoughtworks Radar, Trial](https://www.thoughtworks.com/en-es/radar/tools/beads)):
- Pitched as agent **memory**: after a context reset "the agent loses all previous understanding of the project's goals, progress, and architecture." Markdown plans cost context, "a flat markdown list doesn't explicitly define relationships", and the whole file has to be reprocessed on every update.
- **Hash IDs** (`bd-a1b2`) avoid collisions across agents and branches. Epics use dotted child IDs (`bd-a3f8.1.1`). Typed edges are blocks, parent-child, related, duplicates, supersedes and replies-to. `bd ready` returns open items with no open blockers. `--claim` atomically sets the assignee and in-progress. "Memory decay" summarises old closed items to save context.
- **Storage drifted away from plain files.** It started as JSONL committed to git with a custom merge driver. It is now **Dolt**, a versioned SQL database, with cell-level merge, and JSONL is only "an export… not the source of truth". The radar notes that HTTP API, work leases and sync have made it "heavier than the lightweight tracker it started as." This is an important warning for githost: the pressure from many concurrent agents pushed the most agent-native tracker off text files and onto a database with real merge semantics.

**Taskmaster (claude-task-master)** ([AGENTS.md, task-master-ai](https://unpkg.com/task-master-ai@0.43.0/dist/assets/AGENTS.md); [task structure](https://glama.ai/mcp/servers/@eyaltoledano/claude-task-master/blob/2d1211bfb32752b2b1130c9ce7f49b6217244f60/docs/task-structure.md)). Flow: PRD, then `parse-prd` produces `tasks.json` with dependencies, priorities and test strategy, then `analyze-complexity` scores each task 1–10 and recommends a subtask count, then `expand` adds subtasks, then `next` picks work. It is one JSON database with generated per-task files that "should be regenerated" after edits. It is good at **decomposing a goal into a dependency graph**. As storage it is weak: a single file is a merge hotspot, and the derived files can drift from it. (I used secondary package mirrors here, not the official repo, so details may vary by version.)

### 3.4 What breaks, consolidated

1. **IDs across clones.** Sequential IDs collide (Backlog.md needs `doctor`). Hashes and slugs don't. githost's `issues/<slug>.md` is fine as long as slug creation is checked against the default branch.
2. **Ordering.** A single shared file gives free order and constant conflicts. A per-item numeric rank gives cheap merges, but needs gaps or fractional values and occasional rebalancing (Jira LexoRank). Two agents re-ranking the same neighbourhood produce *silently* interleaved orders, not conflicts.
3. **Field-level concurrent edits.** Whole-file text merge of front matter is too coarse. Every serious tool moves to per-field last-writer-wins or an operation log (Fossil, git-bug, Backlog.md's `field_updated_at`, Beads/Dolt).
4. **Branch skew.** Task state on feature branches differs from the default branch. Either declare one branch canonical, or union the branches in the view, as Backlog.md does.
5. **Roll-ups.** Nobody stores them well. Org derives cookies into the parent text and has to decide between direct children and the whole subtree. Backlog.md and Beads compute readiness at read time. Jira's roll-ups need Plans on Premium. Derived values written back to files create churn and conflicts.
6. **Scale and drift.** Beads moving to Dolt is the evidence that many concurrent writers strain plain files.

---

## 4. Briefly

- **Sourcehut todo.sr.ht.** Trackers per project, labels, email-native (file and comment by mail, and label commands by email reply for triagers). The stance: "We use our bug trackers for confirmed bugs and confirmed feature requests only". Discussion goes to mailing lists and a "janitor" promotes actionable threads into tickets ([Bug trackers are for bugs](https://sourcehut.org/blog/2021-04-29-bug-trackers-are-for-bugs/); [todo.sr.ht manual](https://man.sr.ht/todo.sr.ht/index.md)). Lesson: keep the work record narrow, and keep conversation elsewhere.
- **Gitea/Forgejo projects.** Basic kanban columns over issues at repo or org level. A Fedora doc lists a known bug where org-project assignment doesn't "stick" unless the repo's Projects unit is enabled ([Fedora forge docs](https://docs.fedoraproject.org/hr/forge-documentation/known_issue_organization_projects/)). One user reports there was no Projects REST API as of mid-2026 ([codeberg issue](https://codeberg.org/dma-dan/forj/issues/7); unverified). Nesbitt notes an open Forgejo proposal to make `refs/issues/*` canonical. Lesson: a board bolted onto a forge as a second-class object stays second-class.
- **Plane** (AGPL, roughly 60k stars). Cycles (sprints with velocity), Modules (feature groupings), Epics as a work-item type with **one epic per item**, and **Initiatives** as an "objective-level container spanning projects and epics with roll-up progress" ([Plane: epics and initiatives](https://plane.so/epics-initiatives)). In effect, Jira's ladder with a free top level.
- **Height** shut down on 24 Sep 2025, after about 3.5 years of general availability. Founder Michael Villar announced it in March 2025 and called the decision "particularly challenging" ([AlternativeTo](https://alternativeto.net/news/2025/3/height-project-management-tool-to-shut-down-by-september-2025)). I could not find a stated reason. The public record does not support any claim that it failed *because* it bet on "AI-driven" project management, so don't cite one. The practical lesson is plain: customers had to migrate out under a deadline. Lock-in matters, and data that lives in the customer's repo can't be stranded.
- **Pivotal Tracker** ended on 30 Apr / 1 May 2025, under Broadcom/VMware Tanzu ([Tracker EOL](https://pivotaltracker.com/blog/2024-09-18-end-of-life)). Its model: one **strictly ordered backlog**, plus an unprioritised **Icebox**. **Velocity** is the average of accepted points over the last 1–4 iterations, and Tracker *automatically* fills the current iteration and projects future iterations from the top of the backlog ([Planning with velocity](https://pivotaltracker.com/help/articles/planning_with_velocity)). Users still asked Jira to copy it: built-in icebox, velocity "right in front of everyone", "automatically calculates the next several sprints", and a capacity adjustment ([JSW-11578](https://jira.atlassian.com/browse/JSW-11578)). On HN, users said they "hated Pivotal the least", citing "limited customization down to a sane level." The ordered backlog plus a derived forecast is what people mourn.

---

## 5. For githost

### Take

1. **Board = query + lane mapping + one rank**, as in Jira. githost's "issues grouped by `state`, ordered by `rank`" is already the right core. Add saved **views as files** (a filter, a lane mapping, a sort) so that many boards are projections over one set of issues, never copies. Mark one lane as "done", the way Jira treats its right-most column.
2. **A single `parent:` pointer** with no fixed type ladder, which is where Jira ended up after years of Epic Link pain. Any issue can be a parent. "Epic", "goal" and "milestone" become conventions or labels, not separate schemas, and nothing about the depth is paywalled or set instance-wide.
3. **Derived, never stored, readiness and roll-ups**, as in Backlog.md and Beads. A view computes `ready` (no open `blocked_by`) and progress for a parent (children by state, counting the whole subtree by default, unlike Org's default). Do not write roll-up numbers back into parent files.
4. **Shape Up's goal shape.** A goal or bet file carries an **appetite** (a time or budget box), a **done-when** (acceptance, as in Backlog.md's AC plus Definition of Done), and a **circuit breaker** (default expiry, not default extension). Goals are few and bounded, not a growing epic.
5. **Hill-style progress from workers.** An agent reports per scope "uphill / downhill / done" plus a short note, appended to the issue. The person's view highlights **dots that haven't moved**. That answers "where is it stuck" without status meetings.
6. **Pivotal's ordered backlog + derived forecast**: one ranked list, and throughput computed from history (closed issues per day per agent), never entered by hand.
7. **Merge-friendly storage discipline.** Slug or hash IDs, sparse numeric ranks with an explicit rebalance commit, and **field-level merge** of front matter in the projection layer (per-field last-writer-wins with timestamps, as in Fossil and Backlog.md). Declare the **default branch canonical** for `issues/`.
8. **Keep what Jira-leavers miss**: a real query language over front matter, per-path permissions, and the audit trail, which git provides for free.

### Avoid

1. **Configurable workflows per team or instance.** Configuration is where the admin burden and inconsistency come from. Ship a fixed small set of states, with labels for everything else.
2. **A fixed hierarchy ladder**, especially one where levels need special tiers or admin mapping.
3. **Hand-maintained status fields as the progress signal.** LinearB's 50–70% capture rate shows they go stale. Derive state from events (a PR opened or merged, a check passed, a commit referencing the issue) wherever possible.
4. **Dashboards for their own sake.** Counting tickets and story points rewards ticket throughput over goals. Report against the goal's done-when, not against throughput.
5. **Backlogs as graveyards.** An unlimited icebox becomes a place to forget work. Use a triaged inbox with an explicit "drop" state, and let ideas resurface.
6. **A single shared plan file** (todo.txt, Obsidian, Taskmaster's `tasks.json`) as the source of truth when many agents write.
7. **Jira's agent model**, where agent output is private to whoever triggered it and has to be published by hand. In githost, agent reports are commits to the shared record.

### What changes when most workers are agents

- **Throughput moves the bottleneck to the steerer.** The person's job shifts from assigning tasks to **setting bets** (goal, appetite, done-when) and **reviewing outcomes**. Planning cadence can be short, but the betting-table discipline (few options, explicit kill rules) matters *more*, because agents will happily expand any open-ended epic forever.
- **Status reporting stops being theatre and becomes mandatory and cheap.** Agents can write structured reports on every step at no cost to anyone's focus. The danger flips from too little signal to **too much**. Views must summarise (hill position, staleness, blocked-ness), and the raw log should stay in git.
- **Claiming and concurrency are first-class.** Atomic claim (Beads `--claim`), take-over confirmation (Backlog.md), and leases matter in a way they never did with five humans in a standup. In githost, a claim should be a commit to the default branch that can fail fast on conflict.
- **Plan-before-code inside the issue.** Backlog.md's protocol (the agent writes its plan into the task, and if the result is bad you reset the plan and rerun fresh) makes the issue file the agent's working memory and the human's review point at the same time. Beads makes the same argument as "tracker as memory".
- **Decomposition becomes automatic and needs a guardrail.** Taskmaster-style expansion of a goal into dozens of subtasks is cheap for agents. Subtasks should be allowed, but kept out of the person's default view, and progress shown per scope (hill), not per subtask count (Shape Up's "lists grow as you make progress").
- **Watch the Beads trajectory.** The most agent-native tracker gave up text files as the source of truth under concurrent load. githost's bet on files can hold if the projection layer does field-level merge and the hot fields (claim, state, rank) have conflict-checked commits. Without that, githost will find what Beads found.
