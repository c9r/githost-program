# Study: GitHub's planning features, late 2026

*Researcher for planning-lead, 2026-12-13.*

Scope: GitHub Projects (v2), sub-issues and the retired tasklist blocks, milestones, issue types, issue fields, labels, assignees, issue dependencies, and handing issues to Copilot (now "Copilot cloud agent") and other agents. Sources are current docs.github.com pages and GitHub changelog posts (github.blog now 301-redirects to blog.github.com), plus community discussions and Hacker News. Where a source doesn't say something, I say so rather than filling in from memory.

## The arc, 2024–2026

GitHub spent two years taking planning structure out of Markdown and putting it into database relationships and organization-level schema:

- **Apr 2025.** Sub-issues, issue types and advanced search (AND/OR/parentheses) reach GA. The project item limit rises from 1,200 to 50,000 ([changelog 2025-04-09](https://blog.github.com/changelog/2025-04-09-evolving-github-issues-and-projects/)).
- **30 Apr 2025.** Tasklist blocks are retired. Remaining blocks "will no longer be rendered and will instead be converted to raw Markdown". The "Tracked" and "Tracked by" project fields go away with them ([changelog 2025-02-18](https://blog.github.com/changelog/2025-02-18-github-issues-projects-february-18th-update/)).
- **Aug 2025.** Issue dependencies (blocked by / blocking) reach GA ([changelog](https://blog.github.com/changelog/2025-08-21-dependencies-on-issues/)).
- **Sep 2025.** Projects gets a REST API. Before this it was GraphQL-only ([changelog](https://github.blog/changelog/2025-09-11-a-rest-api-for-github-projects-sub-issues-improvements-and-more/)).
- **Mar 2026.** The hierarchy view in Projects reaches GA and is on by default for new views ([changelog](https://blog.github.com/changelog/2026-03-19-hierarchy-view-in-github-projects-is-now-generally-available/)). Copilot coding agent is renamed "Copilot cloud agent", gains plan and research modes, and can now work on a branch without opening a PR ([changelog](https://blog.github.com/changelog/2026-03-31-research-plan-and-code-with-copilot-cloud-agent/)).
- **Jul 2026.** Issue fields (org-level typed metadata) reach GA ([changelog](https://blog.github.com/changelog/2026-07-02-issue-fields-are-now-generally-available/)). Advanced search reaches project views ([changelog](https://github.blog/changelog/2026-07-14-advanced-search-for-projects-is-generally-available)).
- **Feb–Oct 2026.** Agent HQ arrives: issues can be assigned to Copilot, Claude, Codex, "or all three to compare results" ([blog 2026-02-04](https://blog.github.com/2026-02-04-pick-your-agent-use-claude-and-codex-on-agent-hq/)). "Mission control" and a "connected cloud experience" follow ([changelog 2026-10-28](https://blog.github.com/changelog/2026-10-28-work-from-anywhere-with-a-new-connected-copilot-cloud-experience/)).

## Projects (v2)

**Model.** A project is an object owned by a user or an organization, not by a repository. Its items are issues, pull requests and draft issues. Fields are either built-in (assignees, labels, milestone, and so on) or custom (text, number, date, single select, iteration), with "up to 50 fields in a project". Views are table, board or roadmap, each saved with its own filter, sort, group and slice. Edits sync both ways: changing an issue's metadata from the project changes the issue. Templates carry views, fields, draft issues and workflows, but not auto-add workflows. Projects also have **status updates**: a Markdown post marked "On track"/"At risk" with start and target dates ([About Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/learning-about-projects/about-projects)).

**Where state lives.** Custom project field values (Status, Priority, Iteration, Estimate) live only inside the project, in GitHub's database. They aren't on the issue and aren't in git. One issue can sit in three projects with three different Status values. Issue fields (below) were GitHub's 2026 response to that.

**Iterations.** You set a start date and a length, and can add breaks. Three iterations are created up front. Moving unfinished items to the next iteration is manual: you bulk-move them from the group header ([iteration fields](https://docs.github.com/en/issues/planning-and-tracking-with-projects/understanding-fields/about-iteration-fields)).

**Insights.** There are current charts (counts grouped by any field) and historical charts with time on the X axis, including a default burn-up chart. Charts are built only from the items in the project ([insights](https://docs.github.com/en/issues/planning-and-tracking-with-projects/viewing-insights-from-your-project/about-insights-for-projects)). Roll-ups up the hierarchy are limited to a sub-issue progress count. I found no documented way to sum a number field from children onto a parent.

**Built-in workflows.** By default, a closed item and a merged PR both set Status to Done. Optional workflows set Todo when an item is added, auto-close the issue when Status changes, auto-archive, and auto-add ([built-in automations](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/using-the-built-in-automations)). Auto-add is capped by plan: Free 1, Pro/Team 5, Enterprise 20. It isn't retroactive ("existing items matching your criteria will not be added"), and its filter language is small: `is:`, `label:`, `reason:`, `assignee:`, `no:` ([auto-add](https://docs.github.com/en/issues/planning-and-tracking-with-projects/automating-your-project/adding-items-automatically)). Anything beyond that means Actions plus the API.

**What people love.** Planning sits next to the code. "It's nice having the project management in the same place as where the actual work happens" (yakshaving_jgt). It's "less simple, but nowhere Jira-level, and yet still more useful" (jonpurdy), and anything beats Jira's speed: "Jira is sooooo unbelievably slow" (IshKebab) ([HN: sub-issues, issue types, advanced search](https://hn.svelte.dev/item/42725692)).

**What they complain about:**
- Non-engineers bounce off it: "the non-technical users weren't able to use it well / didn't like it" (portaouflop, same thread).
- Project filters lagged behind issue search for over a year. zbrown001 asked for AND/OR in project views ([#154148](https://github.com/orgs/community/discussions/154148)), which shipped in Jul 2026.
- Built-in workflows clash with renamed statuses. One write-up's advice is to turn off "Item closed" ([dev.to](https://dev.to/devactivity/mastering-github-project-workflows-ensuring-an-accurate-development-overview-50ag)).
- Multi-repo projects have misfiled or lost issues ([dev.to on Discussion #186293](https://dev.to/devactivity/github-project-bug-the-silent-issue-hijacker-impacting-your-productivity-kpi-metrics-17cc)).

## Sub-issues, and why tasklists were retired

**Model.** A parent issue has up to 100 sub-issues, nested up to 8 levels deep. Sub-issues can come from other repositories ([adding sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues)). Each child has exactly one parent. GitHub stores the hierarchy in a dedicated MySQL table, with a second table for automatic progress, and exposes it through GraphQL ([InfoQ](https://www.infoq.com/news/2025/04/github-subissues-journey)). GitHub's own framing is that sub-issues track related work "without relying on Markdown" ([changelog 2025-02-18](https://blog.github.com/changelog/2025-02-18-github-issues-projects-february-18th-update/)). In other words, GitHub deliberately moved the hierarchy out of the issue body.

**The tasklist detour.** Tasklist blocks (a `[tasklist]` fenced block in the issue body) were a private preview that parsed Markdown into tracked relationships. They were replaced, not extended. Engineers "chose the latter [a new hierarchy], which required significant changes to the underlying data models" (InfoQ). No public post-mortem gives the reason. A reasonable inference is that keeping a parsed body and a relationship graph consistent was the hard part. Plain GFM `- [ ]` checklists were never retired ([docs issue #39352](https://github.com/github/docs/issues/39352)).

**What people love.** "Love the feature! Happy with adding parent/child relationships workflow in general" (JacobAnderson). "Much better than Jira's approach where everything has to fit into a hierarchy" (kkaatii, HN).

**What they complain about** ([#148714](https://github.com/orgs/community/discussions/148714), [#154148](https://github.com/orgs/community/discussions/154148)):
- Weight: "Please re-consider the removal of task-lists" (antoinevg). "Requires creating a new issue for each individual task, is overkill for our needs" (blizzardengle). Tasklists "solve a different problem to sub-issues".
- Limits: "I've just hit the 100 subissue limit" (rvandernoort). Users want cross-org links (lmazuel) and multiple parents (jon-nfc), against "a sub-issue … has exactly one parent" (odungern).
- Lossy conversion: converting a checklist "doesn't copy over the indented items" (JacobAnderson). Labels aren't shown on sub-issues (emhane).

## Issue dependencies

Blocked-by and blocking links are set from the Relationships sidebar, with "up to 50 issues for each relationship type". They're searchable (`is:blocked`, `blocked-by:`) and appear as a Blocked icon on boards. Full API and webhook support ([changelog](https://blog.github.com/changelog/2025-08-21-dependencies-on-issues/), [docs](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/creating-issue-dependencies)). The docs describe no enforcement: a blocked issue can still be closed or assigned, and the link exists to "identify bottlenecks". A `relates_to` endpoint exists, and since Aug 2026 these endpoints filter results by the token's scope ([changelog 2026-08-20](https://blog.github.com/changelog/2026-08-19-pin-projects-views-and-milestones-to-the-repository-sidebar/)). Users want blockers drawn on the roadmap as a Gantt ([#154148](https://github.com/orgs/community/discussions/154148)).

## Issue types and issue fields

**Issue types** are defined per organization, defaulting to task, bug and feature, with up to 25 types. They're shared by every repository in the org and managed through REST ([managing issue types](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/managing-issue-types)). For a year they were org-only. "I want to use them in repositories that are under my own GitHub account" (HotCakeX, #154148). A third-party report says types and fields came to personal accounts in Nov 2026 ([windowsforum](https://windowsforum.com/news/github-issue-types-and-fields-now-generally-available-for-personal-accounts.451870/)). I haven't verified that against GitHub's own changelog.

**Issue fields** reached GA on 2 Jul 2026. They are org-level typed fields (single-select, text, number, date), up to 25 per org. Every org starts with Priority, Effort, Start date and Target date. Fields can be pinned to issue types and given public visibility controls. They are readable and writable through REST, GraphQL, webhooks and the MCP server, so "AI tools such as Copilot [can] read and set field values" ([changelog](https://blog.github.com/changelog/2026-07-02-issue-fields-are-now-generally-available/), [#189141](https://github.com/orgs/community/discussions/189141)). Fields "travel with the issue across projects and views", unlike project fields. That is GitHub admitting project-scoped metadata was the wrong place for intrinsic properties. A Copilot "skill" migrates values from labels and project fields into issue fields. Fields don't apply to PRs.

Sentiment ([#189141](https://github.com/orgs/community/discussions/189141)):
- "This is fantastic. Probably my top GitHub pain point" (LeaVerou).
- "Please make this bound to repos and not organizations!" (noraa-junker).
- Users ask for required-at-creation fields (kutsan) and multi-select (msune), and complain that the UI can't filter by field values (waterplea).
- Setting a PR estimate means "click 5 buttons instead of 1" (mvolfik).

## Milestones, labels, assignees

- **Milestones.** Still per repository: a due date, open and closed counts, and a progress bar. For years users have asked for milestones that span repos ([#6296](https://github.com/orgs/community/discussions/6296), [#5266](https://github.com/orgs/community/discussions/5266), [roadmap #1086](https://github.com/github/roadmap/issues/1086)). The workaround is identically named milestones in every repo, grouped in a project ([GOV.UK playbook](https://team-playbook.design-system.service.gov.uk/guides/version-control/milestones/)), or sync tools such as ghm-cli and github-sync-labels-milestones.
- **Labels.** Also per repository, with the same sync-tool workaround. Teams still keep `Priority::` labels next to the new fields (#189141).
- **Assignees.** Up to 10 per issue or PR. Copilot can be assigned, and when it is, "Copilot will work autonomously on the issue, creating a pull request" ([docs](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/assigning-issues-and-pull-requests-to-other-github-users)).

## Agents receiving work: Copilot cloud agent and Agent HQ

**Receiving work.** You assign the issue to Copilot (or Claude or Codex) the same way you'd assign a person: from the issue, the issues list, a Projects view, Mobile, the CLI, or a GraphQL mutation. Other entry points are the Agents tab, chat, Slack, Teams, Jira, Linear, Azure Boards, and event-triggered automations ([create a PR](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/create-a-pr)). The assign dialog lets you choose the target repo, the base branch, a custom agent and an extra prompt. The agent gets "the issue title, description, any comments that currently exist", plus the repo's custom instructions. After that it's a snapshot: "Copilot will not be aware of, and therefore won't react to, any further comments that are added to the issue" ([use cloud agent on GitHub](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/use-cloud-agent-on-github)).

**Reporting back.**
- The agent reacts with 👀, works in an Actions-hosted sandbox, opens a (draft) PR and requests your review.
- Its session logs show "what the agent did and why".
- You steer it with `@copilot` comments on the PR, not on the issue. The agent remembers earlier sessions on that PR.
- Since Mar 2026 it can work on a branch without opening a PR, and it can propose a plan for approval before writing code.

Its only channels for reporting are the PR, its timeline and the session log. Nothing writes status back to the issue or project beyond the built-in "PR merged → Done" workflow.

**Field evidence** ([dotnet/runtime, ten months](https://devblogs.microsoft.com/dotnet/ten-months-with-cca-in-dotnet-runtime/)):
- 878 agent PRs, 535 merged (67.9%, against 87.1% for human PRs). The rate rose from 41.7% to about 71% as repo instructions improved.
- "Vague bug reports produce vague fixes."
- "The bottleneck has moved". Review is now the constraint. Agent PRs averaged 16.5 review comments against 12.4 for humans.
- PRs where a human pushed commits succeeded 86.2% of the time; PRs left to the agent, 55.1%.
- The agent "tends to do the minimum requested."

## What githost should take

1. **Hierarchy and dependencies as first-class, typed links**, not prose. githost can keep them as front-matter fields (`parent:`, `blocked_by:`) instead of in a database: the file is the record, and the index is a projection over the files. This is what GitHub wanted from tasklists without the problem of parsing a body.
2. **Intrinsic properties live on the issue and travel with it.** GitHub learned this in 2026 with issue fields. A board or project should be a saved query plus a grouping, never a second store of values like Status.
3. **The roll-up is computed, never typed in.** Parent progress, blocked counts and burn-up are derived from the children. GitHub's parent progress bar is the most-loved part of sub-issues.
4. **The status update as an object.** A dated note with On track/At risk is the right shape for "how is this goal going". Agents should write them, as files.
5. **Assign-to-agent uses the same verb as assign-to-person**, and you can assign several agents to one issue to compare results.
6. **Shared schema with a small default set**: types such as task/bug/feature and fields such as priority, effort and dates, defined once per workspace.

## What to avoid

- **State outside the repository.** On GitHub, all of these live in the service's database, not in git: project field values, views, workflows, insights history, sub-issue and dependency links, issue types and fields, milestones, labels, agent session logs. The costs are real:
  - Clones carry none of the plan.
  - Agents need API tokens and GraphQL to read their own instructions, and MCP to set a field.
  - Migrations are lossy: tasklists "converted to raw Markdown", project fields copied by a Copilot skill.
  - Historical charts exist only because GitHub kept history server-side.
  - Self-hosters wait: "Working around it has been crippling adoption" on GHES (bharmann).
  - Org-scoped schema shuts out personal accounts for a year.
  githost gets history for free from git log over issue files and should say so loudly.
- **Two stores for one fact.** Project Status vs open/closed, labels vs fields, milestone vs iteration. GitHub now ships a migration tool to undo its own duplication.
- **Hard caps that users hit:** 100 children, 50 dependency links, 50 fields, 1 auto-add workflow on Free. And automation whose filter language is weaker than search.
- **Per-repo milestones.** Goals and milestones must be able to span repositories from day one.
- **Heavyweight-only decomposition.** Users want lightweight checklists *and* real child issues. Keep `- [ ]` in the body as a cheap tier, with a lossless promote-to-issue.
- **Snapshot handoff.** Copilot ignores issue comments made after assignment, so steering moves to the PR and the issue goes stale.

## What changes when most workers are agents

- **The issue is the prompt.** Issue quality determines outcomes: 41.7% → 71% at dotnet as instructions improved. Goals need explicit acceptance criteria, scope and "extend the pattern everywhere" instructions, because agents do the minimum asked. Templates and required fields matter more than they do for people.
- **Review, not assignment, is the bottleneck.** One engineer launched nine PRs during a single flight. Planning views should rank by *what needs a human decision* (plans awaiting approval, PRs awaiting review, blocked items) rather than by who is working on what.
- **Agents must report against the goal, in the repository.** GitHub's agent reports only through PR and session log, and nothing rolls up to the parent issue or project. githost agents should append status updates and checklist changes to the goal file in the same commit as the work, so the roll-up is a projection over git history.
- **A live steering channel on the goal**, not a snapshot. Comments added to a goal after assignment must reach the working agent, or human intent forks between the issue and the PR.
- **Plan-then-approve is the steering primitive.** Copilot's 2026 plan mode, and dotnet's finding that human-touched PRs succeed 86% of the time, point the same way: cheap human approval at the plan step, not heavy review at the end.
- **Parallel assignment makes conflicts a planning concern.** Even GitHub tells users to partition work across agents. Dependencies and file-scope hints on issues become scheduling inputs, not just decoration.
- **Machine-native schema.** Agents read and write every field. Fields that need a UI or a token-scoped GraphQL call ("5 buttons instead of 1") are friction for agents too. Plain front matter suits them.
