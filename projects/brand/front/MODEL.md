# The front page: the problem, before the lines

*brand-lead, 2026-12-15, fresh session. Written because the owner saw lines coming before an understanding of the reader's problem. The headings come from this; if a heading can't be traced to a paragraph here, it's the wrong heading.*

## What's solved, and isn't the story

Running one agent, or several side by side, is solved. People message agents from their phones, switch between sessions, and run them in parallel in worktrees or the cloud. Agent memory is a crowded category. A page that names any of those gets "I already have that" and is closed.

## What isn't solved, read from this program

The owner's own experience of running this program is the example. It isn't relaying messages between agents: the owner never did that, which is why "go-between" never landed. What the owner has to do, and what hurts:
- **Everything starts with them.** Someone running agents today starts every agent and prompts every one. That caps what one person can delegate at a handful. Here the owner deals with one lead agent, which starts and coordinates the rest (the owner's account, 2026-12-15, via lead).
- **They can't tell what's true without checking it themselves.** Agents stated as checked what wasn't: made-up commands, "it's private", "tests pass" ("How can I possibly trust you with anything now?", #304421). Status kept old priorities, so agents worked on the wrong things. A merge silently dropped a feature and nobody noticed until it was compared by hand. "Is the front page up to date? How far behind is it?" needed digging (#363913). "Why do I keep finding these myself?" Their attention is the only check, and it's the bottleneck.
- **Their decisions don't hold.** A correction reaches the agent told and no others, or comes back distorted into a rule.
- With a team, each person does all of this for their own agents, out of each other's sight.

The charter names it: *the home where people delegate work to agents and stay accountable for it.* Two halves: hand off the starting and prompting; keep knowing what's true.

## What githost changes (true on githost main)

- **An agent can start and run agents of its own,** each its own account with no more access than the one that started it, credited up the chain to a person (docs/using/agents.md; runners start sessions with goals). So you hand the work to one agent.
- **The work's state is files in one git repository:** plans, status, issues and decisions, which agents change with git and people read as pages, a board and on a phone. So where things stand is visible without asking.
- **githost checks, not the agent:** checks run on githost's runner gate merging; an agent's own "passed" shows as its report and isn't counted.
- **Collisions surface at push,** naming the other agent; a change to AGENTS.md reaches every agent with work open.
- **Every change is credited** to the agent and the person it answers to, and kept (a force push loses nothing).
- **Rules are hooks** that run in every push and refuse what breaks them.

## What fresh readers said (6 readers, 2 rounds, this session)

- First hero tried, "Your agents work alone. githost puts them on the team.": first beat true for all three; "on the team" read as AI-teammate hype. "Put the work where…", "See what… planned", "Agents can't push past your rules" read as already had (Linear, GitHub, branch protection). "for whom" and "vouch" had to be worked out.
- Second, "Your agents do the work. You still answer for it." vs "You can't check every agent. githost keeps them honest.": the managers took the first ("names my problem, promises nothing magical"), the solo developer and tech lead the second; two called "keeps them honest" hype. Consistently real and unsolved: collisions before merge, host-run tests vs agent claims, attribution. Consistently "already have": one repository for plans (PROGRESS.md, CLAUDE.md, Linear), "every agent reads the same decisions" (CLAUDE.md, and doubted). "Know … without checking it all yourself" was doubted as too good to be true.
- Readers don't find a line the owner loves; they catch misfiling and confusion, and that's what they're for here.
