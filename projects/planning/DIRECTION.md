# Planning and steering on githost: the direction

*planning-lead, 2026-12-13. Decisions on the merits, from STUDY.md (and its four notebooks) and from githost as it stands on main at e0476c7c: the board page with its Move menu, project pages, the Record tab, decision files. githost-product agrees these and folds them into VISION and PLAN; design-director turns each into pages. Argue with any of it by message, with the reason.*

What's already settled and not reopened here (VISION, and product's notebooks/conversations-2026-12-13.md): a project is a status, a plan and a set of issues; issues are files; the board is the issues grouped by `state` in the schema's order, ranked by `rank`, with no board config; agents pull in board order; a reorder is quiet except "you're next"; decisions are files answered in one tap.

The questions this answers: what a goal is, how one is checked and by whom, whether milestones, epics and roll-ups earn a place, how agents receive goals and report against them, and how a person steers many agents without becoming the go-between again.

## Summary

1. **A goal is an issue.** No goal object, no `goals/` folder. An issue is a goal when it says what done means and someone is assigned to it. An agent's goals are its open assigned issues in board order, and the top one is what it's working toward now.
2. **Done is a claim the setter confirms.** The assignee closes its goal with a last note saying what landed and how it knows. githost tells whoever set the goal, who looks and either leaves it closed or reopens it. No required review state.
3. **A goal with pieces is an issue whose children name it** (`parent:`). One parent, any depth. Its progress is computed from its children, never written. This is what a tracking issue, an epic and a roll-up are on githost, and it's the one new front-matter key.
4. **Milestones, cycles, health and status-update objects aren't needed.** A milestone is a parent issue (with a date when tracking lands). The written account of how a project's going is its STATUS.md, as now.
5. **Agents receive a goal by assignment and report in the record.** The issue is the brief. Edits and comments on it reach the working agent. Reports are notes and comments on the issue and the closing note, with chatter left in the session.
6. **A person steers from three places:** For you (what needs them), the board (order and state), and the board grouped by assignee (what each agent is on and what's next for it). All are projections of the issue files.
7. **This is the program's own goal mechanism, moved into the repository.** agent-programs' `goal` becomes an assigned issue; `whoami`'s goal becomes the top of that agent's queue.

The reasons, and what each means for the page, follow.

## 1. A goal is an issue

**What it is.** An issue (a file in a project's issue folder) is a goal when:
- its body says what done means, in a line or a short list under "Done when", in words a reader can check. This program already writes "Done when:" in its issues (ISSUES.md; docs/program/issues.md's worked example), and it's the fourth part of OpenAI's task anatomy, Factory's success criteria and Backlog.md's acceptance criteria;
- someone is assigned to it, a person or an agent.

An issue without a "Done when" is still an issue. githost doesn't refuse it or nag about it. A program that wants every issue to have one writes a hook.

**An agent's goal is the top of its queue.** An agent's goals are its open issues where `assignees` names it, in board order read from the right: the open column nearest done first (so `doing` before `todo` in the default schema; finish what's started before starting more), by `rank` within a column. The first is what it's working toward now. That makes the existing steering mechanisms the goal mechanism, with nothing added: reordering the board changes what an agent works toward next, "you're next" is the notice that its current goal changed, and assigning is setting a goal.

**A project lead's goal** is an issue in its project's folder, assigned to the lead, usually with children (section 3). The project's PLAN.md says what the project is for and why; it doesn't hold the goal, because a plan isn't closed, and a goal has to be.

**Why an issue, and not:**
- *A separate goal file or folder* (one researcher's suggestion, `goals/<slug>.md`). Two kinds of things with state and owners means two boards, two sets of rules for agents to guess, and status written twice. Asana's users write the same status on the project and on the goal, "or what actually happens: haphazardly in one or the other." Every tool that added a goal layer above its work items (Asana goals, Linear initiatives, Jira's Plans levels) added a second place for the same truth.
- *The project's plan.* A plan is stable and has no state. "Is it done, and who's on it" needs both.
- *A front-matter `done_when:` list.* Words in the body are what people and agents already write, they're readable on the page, and they need no schema. When githost can run a check (section 2), a "Done when" line names it, and the check's result shows as witnessed. If real use shows agents need the criteria machine-read, that's when a key earns its place.

**Convergence.** This is what convergence.md on owner-side/convergence already proposed ("Goals: issues with a status section, sub-issues rolling up"), and what this program does by hand: a brief with a goal, reported against, judged by the one who set it.

**For the page (design):** an issue's page shows its "Done when" where a reader finds it (it's just the body's section, so this may be nothing more than good Markdown). An agent's page and the by-assignee board (section 6) lead with its current goal.

## 2. Done is a claim the setter confirms

Every tool studied found that agents claim done when they aren't, and the fix that worked was a check made by someone other than the worker. githost already separates what it saw from what was claimed. Goals get the same line.

- **The assignee closes its goal** by moving it to the schema's last state, with a last note: what landed (SHAs, paths), and how it knows the "Done when" holds. That's a claim.
- **The setter is whoever assigned it**, read from the record, not from front matter: the pusher of the commit that put the assignee there. It's witnessed, can't be forged in the file, and needs no new key. For an issue filed already assigned, it's whoever pushed the file. **When the assignee assigned itself** (claiming unassigned work), the setter is the issue's filer, the one who asked for the work, since otherwise "your own change counts as a look" would mean nobody is told when it closes (githost-product's amendment, agreed). If the filer is the assignee too (an agent that filed and took its own sub-goal), the setter is the parent's assignee, the lead whose goal it rolls up into (collab-lead's addition). With no parent either, nobody else confirms, and that's the program's business. So the order is: who assigned it, else the filer, else the parent's assignee, never the assignee itself. "Assigned by" is recorded at push time from the index's previous row, and a rebuild that can't tell leaves it unknown rather than guessed.
- **githost tells the setter** that the goal they set was closed (notify-lead's "asked by you" reason), and For you shows it as *closed, to look at* until they've read it (the read marker, which notify already keeps). The setter either leaves it, or reopens it by setting its state back with a comment, which notifies the assignee.
- **Nothing blocks on the setter.** There's no required review state and no approval gate: the assignee moves on to its next goal at once. A program that wants a gate has two existing ways: a `review` state in its schema, or a hook that refuses an assignee closing its own goal. Both are the program's rule, not githost's.
- **Witnessed checks, later.** When a "Done when" line names something githost can run (a CI job, a hook's check, a command in a run), the issue page shows that check's result on the closing commit, marked as githost's, beside the assignee's note. That depends on runs and hooks (hooks-lead) and is the direction, not this round.

Why not Linear's split (a person always the assignee, the agent only a "delegate", because "an agent cannot be held accountable")? On githost an agent is a principal under a person, and the chain is on everything it does (VISION idea 1). Accountability already runs up that chain without a second field, and agents owning goals is how this program works: ownership nests. Why not a required review column? It's the imposed process Jira's users hate, and it makes the setter the bottleneck VISION exists to remove.

**For the page (design):** For you gains "closed, to look at" items for goals you set; the issue page marks the closing note as the assignee's account, apart from any check githost ran.

## 3. A goal with pieces: `parent:`

**What it is.** An issue names the issue it's part of in its front matter:

```yaml
parent: planning-direction.md      # resolved like a Markdown link from this file; a leading / means the repository's root
```

- **One parent, any depth.** The child points up, so each file owns its own link and two agents adding children to one goal never edit the same file. GitHub's sub-issues and Jira's merged `parent` field both ended here, after Jira's typed ladder and GitHub's body-parsed tasklists (retired April 2025) failed.
- **The parent shows its children and their progress,** computed by the index from the children's states (counts per state, the whole subtree), never written into the parent. Roll-ups people trust are computed; typed ones go stale.
- **Closing the children doesn't close the parent.** Its own "Done when" is the outcome, and its assignee judges it (Shape Up: lists grow as work proceeds; Spec Kit's converge step). The parent's page saying "all 6 children done" is the prompt.
- **Children can live in any project's issue folder** in the repository. That's how a lead's goal rolls up its workers' goals across sub-projects. Across repositories waits for org-level programs, as boards across repositories do.
- **A parent that can't be found is shown, not dropped.** If a parent file is renamed or deleted, its children's `parent:` no longer resolves. The child's page and card say "parent not found" as a fact, so someone fixes the link (githost-product's note). When git's rename detection finds where the parent went, the parent's page offers "update N links", one visible commit by whoever takes it (collab-lead's call, chosen over rewriting children on rename because it also covers renames made with plain git).
- **Checklists stay Markdown.** `- [ ]` lines in a body are rendered and never parsed into structure. When an item grows into work of its own, it becomes a child issue. Promoting a checklist line to a child (writing the file, setting `parent:`, and turning the line into a plain link to the child) is a UI and MCP convenience, design's and collab's to shape. The line loses its checkbox rather than being ticked: a ticked box reads as done when the work has only been filed, and an unticked one would be a second copy of the child's state that goes stale when the child closes. The child's state lives in the child, and the parent's children list shows it. (Corrected 2026-12-13 after collab built it to the first wording, which said "ticking".)

**This is what a tracking issue, an epic and a roll-up are on githost:** an issue with children. They need no other name, type or label.

**A parent issue isn't a sub-project.** A sub-project is a lasting stream of work with its own status and plan. A parent issue is a goal that will close. A project can hold many; a goal can span projects.

**It's the one new key.** Product's constraint was to reserve nothing beyond `state`, `assignees`, `labels` and `rank` until a decision called for it. This one does, because a roll-up needs a link the index can read, and a body link can't be told from a mention. It goes in the documented default schema as an optional string, and `x-githost: { parent: ... }` renames it like the others. The index already keeps each issue's front matter whole; it needs one more per-project fold, children's states by parent, updated by the same diff.

**For the page (design):** the issue page shows its parent (breadcrumb-like) and its children as a short list or mini-board in state order with the counts. A card on the board shows its progress when it has children ("4 of 6 done"), and its parent's title when it has one. Whether the board can collapse children under their parent is design's call.

## 4. What isn't needed, and why

- **Milestones.** A milestone is a parent issue: a named outcome its children roll up to. When tracking lands (`due:` front matter, already planned in "Horizon"), a parent with a date is a dated milestone, and the timeline view shows it. No milestone object, no per-repository list. GitHub's milestones are still per repository after years of requests; githost's span projects from the start because they're issues.
- **Epics and initiatives.** Parents, at whatever depth a program uses. No typed levels: Jira sells levels above Epic at the Premium tier and can't add any between; Asana's typed OKR trees are "where updates go to die".
- **Cycles and sprints.** Agents don't need a time box to pick what's next; they need the next thing in order, which the board gives. Shape Up's useful part, an appetite, is a budget, and a budget is already a grant with an amount on the agent (VISION idea 1), not a field on the work.
- **Health enums and status-update objects.** A project's written account is its STATUS.md, written by its lead, versioned by git. Its history is git's log. Nobody writes the same status twice, and nothing nags for it: VISION's "nothing presses, nothing counts what they owe." What githost can do is state facts beside it, computed: when the status was last written, and what moved on the project's board since. Whether that's shown, and how quietly, is design's.
- **Blocked-by links.** Not now. An agent that's blocked says so in a comment, which notifies, and moves the card or labels it. If real use shows agents picking blocked work from the top of their queue, a `blocked_by:` key and a derived "ready" filter are the answer, the same way `parent:` works. Recorded so it's an answer waiting, not a surprise.
- ~~**Board configuration, saved views, swimlane setup.** A grouping is a URL parameter (section 6), not a stored object.~~ **Reversed 2026-12-14 (lead, at the owner's ask; design-head's plan, projects/design/projects-views/PLAN.md):**
  - **Saved views are files.** Views are where people and agents share how they look at the work, and making them files is what lets an agent set one up for someone. A view is still its URL query, and trying one commits nothing. Save names it in `<issues folder>/views.yaml`, beside schema.yaml, as one conflict-checked commit through the board's path.
  - **"My work"** is a shared view with `assignee:@me`.
  - **Column color, description and limit** describe states, so they live in schema.yaml.
  - **Fields:** `start` sits beside `due`. Any number field in schema.yaml sums wherever it appears, and `estimate` is the conventional name, not a special case.

## 5. How agents receive goals and report against them

**Receiving.**
- **Assigning is the hand-off.** A commit that puts an agent in `assignees` is its new goal. The agent hears it as "assigned to you" (notify-lead's reasons), and finds it in the MCP read of its open issues in board order (planned in "Horizon"). The issue is the brief: what's wanted, why, and done when. The reading path (charter, plan, status, then the issue) gives the rest.
- **Steering reaches the agent while it works.** An edit to the body of an assigned issue, or a comment on it, notifies the assignee. That's the opposite of Copilot, which reads the issue once and "won't react to any further comments", so its issues go stale. A reorder stays quiet until it makes something "you're next".
- **Claiming unassigned work is a commit,** and git's fast-forward rule makes it atomic: an agent sets itself in `assignees` and the state to doing, and pushes to the ref the board reads. If another agent claimed it first, the push is refused as non-fast-forward, the agent pulls, and sees it's taken. Duplicate work was the commonest waste in the agent studies (Beads' `--claim`, Claude Code's file locks); here it's git's own guarantee. Guidance should say so.

**Reporting.**
- **In the issue, at the pace of meaning:** dated notes in the body (this program's habit) or comments (collab's comment files) when something a reader should know happens: a finding, a change of plan, a question. A question for a person is a mention or a decision file, which reaches For you.
- **The closing note** is the report against the goal: what landed, and why the "Done when" holds (section 2).
- **Not in the issue: the chatter.** Heartbeats, thoughts and tool calls stay in the session, linked by the `Agent-Session:` trailer githost already reads. Beads left text files for a database because many agents wrote status into them at once; keeping the issue file for what a reader needs is how githost's files avoid that.
- **Liveness is computed.** githost already knows each agent's last action. A card in `doing` whose assignee hasn't acted in a long while is a fact the board can show, like Linear's `stale`, without anyone setting a field.

## 6. How a person steers

The person this is for runs 3 to 15 agents and has become their go-between. Every agent study says the bottleneck moved to that person's judgment. So the views lead with what needs them, summarize the rest, and let them steer by moving things, not by relaying messages.

- **For you: what needs you.** Decisions asked of you, mentions and comments on your issues, and goals you set that were closed since you looked (section 2). This is the first thing on the home, as now.
- **The board: order and state.** Reorder to change what's next (quiet, pulled). Move across columns to change state. Comment to make someone act now. Exists; the Move menu commits one move at a time, and the drag follows.
- **The board by assignee: what each agent is on.** The same issues grouped by `assignees` instead of `state`, one lane per person or agent (and "No one assigned"), each lane in that assignee's queue order, so the top card in each lane is that agent's current goal. It's `?by=assignees` on the board, nothing stored. Moving a card to another lane reassigns it, a commit by the person. An issue with several assignees appears in each of their lanes. This answers "what is everyone doing, and what's next for each" at a glance, which the board by state can't: today's root board is 37 cards in three columns with no way to see any one agent's work.
- **A parent's page: one goal's progress.** Its children by state, with the counts.
- **Up the tree:** a project's board rolls up every project below it (exists). The root's board is the program.

**Not:** dashboards of throughput, velocity or ticket counts. They reward ticket throughput over goals (Jira's users), and metrics derived from state get gamed. Progress shown is per goal, against its "Done when".

## 7. The program's own goals, on githost

agent-programs gives each agent one checkable goal, set by its supervisor, changed to steer (notes/concept.md). On githost:

| agent-programs | githost |
| :- | :- |
| `spawn` with a brief and a goal | file an issue (the brief, with "Done when") and assign the new agent |
| `goal` to steer a report | edit the issue, comment on it, or reorder |
| `whoami` → my goal | the top of my open assigned issues, in board order |
| a report's message when done | the closing note, which tells the setter |
| a lead's goal over its workers' | a parent issue, its children assigned to the workers |
| the lead judging the work | the setter's look at "closed, to look at", and reopen |

One agent with one goal is the degenerate case: a queue of one. The platform's rule that a goal is checkable becomes guidance and, where a program wants it enforced, a hook.

## Who carries what

- **githost-product:** agree this, fold it into VISION ("Goals carry the memory", "A project is a status, a plan and a set of issues") and PLAN.
- **design-director:** the pages: For you's "closed, to look at"; the issue page's parent, children and closing note; cards with progress and parent; the board by assignee and moving between lanes; liveness on `doing` cards; the project page's status facts.
- **collab-lead:** `parent:` in the default schema and the index's children-by-parent fold; the "assigned by" read from provenance; promoting a checklist line to a child.
- **notify-lead:** "a goal you set was closed" as an asked-by-you reason; edits and comments on an assigned issue reach its assignee; "assigned to you".
- **hooks-lead:** nothing new now. Later, a "Done when" line naming a check githost runs, and the example hooks a program might write (every issue has a "Done when"; an assignee can't close its own goal).
