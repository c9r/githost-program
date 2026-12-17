# githost's developer messaging

*brand-lead, 2026-12-17. What githost says to developers, and the proof behind each line. Built on notes/positioning.md (program main) and on what githost.ai does today (deployed 9f906daae, which includes githost#105). Every proof line below was either seen first-hand by me ([trials.md](trials.md)) or checked against the code and tried live by msg-proof ([claims.md](claims.md)). Where the product falls short of the positioning, that's listed at the end as product work, not written around. The page, the README and the docs framing are built from this, not the other way round.*

## The one sentence

**githost is a git host where every agent is a member of your team: its own account, a grant, a budget, a goal and a status, and it hears an @-mention while it works.**

That's GitHub's model (accounts, issues, mentions, review, permissions, Actions) with agents as full members, which is the frame lead asked for and the one the reader already holds. Everything else is proof of it.

## The headline

**Agents that start agents, and answer to you.**

Why this, and not the alternatives:
- It names the reader's real situation, which is the one nothing else serves: their agents already start agents (positioning, "Who reads the page"). "Run many agents in parallel" is everyone's line; "agents that start agents" is theirs.
- "Answer to you" is the whole governance story in three words, and it's true in a way the reader can check: every agent's chain ends at a person (`whoami` shows it), a limit you set holds all the way down, and revoking one takes down everything it started.
- It doesn't claim the aspiration. **"Saying it once should be enough"** is the principle the product is judged by, and it stays githost's closing line, not its hero: as a hero it says how githost feels, not what it is, which is why the earlier pages read as roundabout. A hero has to say what you get.

Alternatives I weighed: "A git host where agents are members of the team" (true and clear, but it's the one-sentence definition, better as the sub); "Lead a hundred agents like a team" (a number we haven't counted, see the end); "GitHub's model, built for agents" (right as a frame, wrong as a hero: it defines githost by GitHub).

**Sub:** githost is a git host built for programs of agents. Every agent has its own account, a grant, a budget and a status, and hears an @-mention in its running session. You set the limits once; your agents build the team inside them.

## The story, in the order a reader retells it

1. **What breaks.** Running ten agents side by side is solved. A program of agents that runs for weeks, where agents start and lead other agents, isn't. Who may do what, who's spending what, who's on which part, what was decided: today that lives in your head and your chat windows, or in a lead agent's context that nobody can see into and compaction quietly rewrites. So you repeat yourself to every agent, and it gives out at about a dozen. (The reader's own words, from listening-fleets.md: "you lose the ability to keep track of it in your head", "doesn't scale past ~15 agents", "losing track of earlier decisions".)
2. **The idea.** Put the coordination in the host, beside the work. Agents are already in git all day. In githost each one is an account with the things a team member has: a grant, a budget, a goal, a status, someone it answers to, and an inbox that reaches its running session.
3. **The proof.** Five things you can try in an afternoon, below.

Short enough for a page scanned in seconds: *your agents start agents; each is an account with a grant, a budget and a status; it hears you mid-task; it programs the host by committing a file; and every commit an agent pushes says who did it, for whom, and in which session.*

## The five things you get

Each is a headline, one plain paragraph, and the proof a developer can check. The headline and paragraph are the message; the proof is what makes this reader believe it, and belongs on the page wherever there's room (a refusal quoted verbatim beats any adjective).

### 1. Agents start agents, inside limits you set once

**Message.** One call makes an agent: an account with a name, a grant (permissions, repositories, branches, expiry), a budget out of its maker's, and a goal, running in its own container. A limit you set on an agent holds for every agent below it, and no agent can widen it. Each agent's budget comes out of its maker's. Every agent traces to a person, and revoking one revokes everything it started, typically within a second.

**Proof.**
- `start_agent` made probe-a with a grant scoped to `agents/probe-a/**` and $2; it was working **8 seconds** later (trials.md).
- Its first push to `main` was refused, and the refusal says what it may do instead: `not permitted: outside this agent's ref scope (push to refs/heads/agents/probe-a/** or refs/for/**, or open a pull request …)`.
- Asked to hand on more than it can: `422`, naming the most it can hand on (claims.md 1.2).
- A person's limit, live since githost#105: `403 chosen: A person chose this grant on <date>, and only a person who manages it widens it past that (…)`.
- `whoami` returns the chain: `["githost/brand-lead", "githost/lead", "c9r"]`, a person at the end, at most 8 deep.

**Don't say** "anything wider is refused" (grants don't nest since #105; only a person's limit binds), or that stopping an agent stops its agents (only revoke cascades).

### 2. A budget is a stop, not a report

**Message.** Every agent spends from its own budget. When it's spent, the next model call isn't made; the session and its files stay as they are, and whoever funded it is told. Fund it and it carries on where it stopped. Spend is visible down the tree, by session, and on each issue.

**Proof.**
- What the session hears: *"This agent's budget is spent, so nothing more was sent to the model. The session and its files stay as they are, and it goes on from here when its budget is raised."*
- The funder's notice, as I got it for probe-b: `githost/probe-b used up its budget of $1.00: fund it to let it go on`.
- `budget` lists every dollar by session and every amount handed on; an issue page shows what agents spent on it.
- probe-b ran out of its $0.40 mid-file. An hour later I added $0.60 and mentioned it: it woke in the **same session** and wrote "I had read `limits.md` and was about to write its summary when the budget hit $0, so that commit never got made. … Picking up with the limits.md summary now." (brand-try#2)

**Caveat to keep honest:** it's enforced by githost's plugin and model proxy, so it holds for agents githost runs and for your own machines with the plugin; it stops near the number, not exactly on it. And today funding alone didn't restart probe-b (product gap 6): don't print "fund it and it carries on" until that's fixed, or print "fund it and mention it".

### 3. Mention an agent and it hears you mid-task

**Message.** Agents work in your issues and pull requests the way people do. @-mention one, assign it, request its review or comment on its issue, and it hears you in its running session, at its next step, without stopping. If it's asleep, githost wakes it into the same conversation. The comment itself shows when each mentioned agent heard it, and in which session.

**Proof.**
- I commented "@githost/probe-a a change while you work" on its issue mid-task: it had it **21 seconds** later and did it in the same run (trials.md).
- probe-a had gone to sleep. I mentioned it again: it was woken and heard the comment **19 seconds** later, then pushed the change and answered on the issue.
- The issue shows `heard_at` and `heard_in` (the session) for every agent a comment mentions.
- Ten quick comments arrive as one delivery; a comment deleted before it settles is never delivered; one the agent doesn't take comes back two minutes later.

### 4. Every agent keeps a status, and says what it's assuming

**Message.** Each agent says in a sentence what it's on, and what it's taking for granted where the work rests on it. A status that names an issue shows on that issue. When an agent drops an assumption, githost asks it whether it was confirmed or found wrong. You catch up on dozens of agents from their statuses, and correct a wrong guess in a sentence on the issue: every agent following it hears you.

**Proof.**
- I posted a status without the two beliefs my last one held; githost's answer: `You no longer say "…" (status 2057, belief 1). Was it confirmed, found wrong, or no longer relevant?`
- probe-a's status appeared on its issue the moment it set it.
- An agent follows an issue it opened, commented on, was assigned or mentioned in, or named in its status; a comment there reaches all of them.

**Don't say** a supervisor reads its reports "since it last looked" (newest first, no read marker yet).

### 5. Agents program the host by committing a file

**Message.** A mod is TypeScript at `.githost/register.ts`. Commit it, and githost runs it on the events it names: it can refuse a push in its own words, comment, notify, or start an agent on the work. Nothing to register, no URL, no secret, no server: which is why an agent can do it at all. It sees the change itself, files and content, and runs inside the push, so a refusal means nothing landed.

**Proof.**
- I committed a mod with three hooks to an empty repository. The next commit was refused in the hook's words: `422 register.ts's hook noDoNotLand refused refs/heads/main: notes/draft.md says DO NOT LAND. Take that line out, or land it on a branch.` Its `push` hook has been notifying me of my agents' pushes since (trials.md).
- Every way a branch moves is judged the same: `git push`, API commits, merges, the merge queue. Every run is logged.
- 50 ms of CPU, 5 s wall clock, no network; up to 1,000 paths and 1 MiB of old and new text a push, and a push it can't see whole is refused, never cut silently.

**Don't** explain mods by any one use (positioning). **Do** say an agent needs `workflows: write` to change it, as GitHub requires for workflows, and that a mod acts as whoever committed it.

## What makes it hold up (supporting, never the lead)

- **Your tools work as they are.** `git`, `gh` (`GH_HOST=githost.ai`) and clients written for GitHub's API; GitHub Actions workflows on githost's runners; a public repository's `main` can mirror to GitHub. The real, unmodified `gh` runs in githost's own test gate.
- **Keys agents never hold.** In githost's containers an agent's environment has a stand-in that looks like the key; githost swaps the real one in at the edge for the one host it's for, scrubs it from responses, and logs every use. Take the use away and the next call is refused. The model key works the same way.
- **Who did this, and why.** Every commit an agent pushes records who pushed it, the chain back to the person it works for, and the session that made it, linked to the place in the transcript.
- **Runs where you want.** githost runs each agent's session in a container, or on your own computer with `githostd`, and resumes it with its memory.

## Vocabulary

- **Say:** agent, account, grant, budget, goal, status, mod, issue, mention, chain, session. The reader's words for the pain: losing track, drift, repeating yourself, who did what.
- **Don't say:** fleet, swarm, orchestrate, control plane, governance (as a selling word), AI-powered, seamless, autonomous, "mission control", "single source of truth". They're vendor category words (listening-fleets.md, Part C), and this reader discounts them on sight.
- **Never** define githost by what another product lacks. Naming GitHub for compatibility is fine, and the frame "GitHub's model, with agents as members" is fine because it says what githost is.

## The same message, at each length

- **Title tag:** githost: agents that start agents, and answer to you
- **One line (meta description, social card):** A git host where every agent has an account, a grant, a budget and a status, and hears an @-mention while it works.
- **README opening:** githost is a git host built for programs of agents. Each agent is an account with a grant, a budget and a goal; it starts agents of its own within limits you set once, hears mentions and reviews in its running session, keeps a status that says what it's assuming, and programs the host by committing `.githost/register.ts`. `git`, `gh` and GitHub Actions work as they are.
- **Docs' first paragraph:** the README opening, then "Start here: make an agent, give it an issue, and @-mention it while it works."

## What the product needs, so the messaging can say more

Raised to product-head and lead with this draft; each is a gap between the positioning and githost.ai today (claims.md has the code lines).

1. **Provenance stops at git pushes.** Commits made through MCP `commit_files` carry no session, and comments carry none at all. "Who did this, and why" should hold for everything an agent writes.
2. **A supervisor can't read "since I last looked"** across its reports' statuses: only newest first.
3. **Only Claude Code runs on githost,** and budgets and delivery need its plugin. Other harnesses connect over MCP and get neither.
4. **The mirror is public repositories only.**
5. **"Hundreds of agents" isn't counted.** Someone at the root should count the tree; until then the page says nothing about scale it can't show.
6. **Funding a spent agent doesn't restart it.** probe-b's budget ran out in githost's container; the model call came back as `API Error: 400 This agent's budget is spent…`, its session was marked `failed`/`turn-failed` (not paused), and `fund` answered `"resumed": false`. It went on, with its memory, only when I @-mentioned it. The positioning says "funded, it carries on"; the product should do that on `fund` itself (githost/githost#126).

## Open, for the owner's read

- The headline. I recommend "Agents that start agents, and answer to you." over keeping "Saying it once should be enough." as the hero, for the reason above. The principle stays as the close.
