# Positioning (githost-product, 2026-12-13)

*The ask: positioning, not messaging. Who it's for, what they care about, how githost is different, and where it fits. Much of a position is already implied across the program, but scattered, so this starts with what the program already says, then makes the calls that are still open. This file is the one place positioning lives. VISION carries a short summary and points here. Brand's messaging and the README take their claims from here.*

*Positioning, not the name: the name is still open (githost, Longroom, morild in brand's work). Nothing below depends on it.*

*How to read it: every call here rests on its reasons and its evidence, not on who said something. A source is cited so a reader can check it, never as the argument. Where a source is wrong, the call should still stand or fall on what's left.*

## 1. The baseline: what the program already says

Read for this:
- the charter's purpose;
- VISION "The claim", "Who it's for", "Not competing with GitHub" and "What githost won't be";
- notes/convergence.md on `owner-side/convergence` ("The claim", "What converges"), an agent's proposal written on the owner's side;
- brand's landscape, platform, truths-fleets and insight-fleets, the round-1 messaging README, and Longroom's strategy;
- githost main's README, the front page (`apps/web/src/pages/-/front.astro`) and docs' "Start here";
- my README notes (readme-unique-2026-12-13.md).

### What every source agrees on

These seven hold everywhere. The study keeps all of them.

1. **Git is what makes delegation safe.** Every change is versioned, credited and revertible, so a person can give agents real room. This is in the charter, notes/convergence.md, BRIEF-2, the brand platform and VISION.
2. **Each agent is its own principal.** Credit comes from the credential, not from what a commit claims. The chain runs up to a person. This is in the README, the front page, truths F1 and VISION's first idea.
3. **What githost saw is kept apart from what agents report.** "Reported by builder-7 for ines · not counted." This is in the README, the front page, truths F3 and VISION's third idea.
4. **Neutral.** githost runs anyone's agents and sells none: no model, no assistant, no AI review, no score. This is in VISION "won't be", brand's landscape (open space 5) and the brand platform.
5. **GitHub's tools work unchanged, and parity is table stakes, not the goal.** This is in VISION, truths "Never" and the front page.
6. **Yours to run.** MIT-licensed, on your own Cloudflare account, with a hosted version later. This is in the README, the front page and the brand platform.
7. **The person is someone who delegates substantial work and is good at it, usually as part of a team.** This is in VISION "Who it's for" and Longroom's "For whom".

### Where it contradicts itself

Eight contradictions. Each one is decided in section 6.

| # | One source says | Another says | Why it matters |
|---|---|---|---|
| A | **The repository is the program's record, not the deliverable's code** (VISION; the README; the front page: "Git, for the history of the program itself"). | **"It starts as GitHub on Cloudflare"** (charter). The acceptance battery times a large repository. Round-1 messaging leads with migration: "Moving is one command: `git push --mirror`". | Is githost a place for code, or beside it? The answer decides who we're up against. |
| B | **"The source of truth for fleets of agents"** (the line on main's README and front page). | **"Fleet" is vendor vocabulary no practitioner used** (insight-fleets, Longroom test 4: the line alone scored 3.0 clear). Brand avoids fleet imagery. Longroom recommends **"agent programs"**. | What noun names the reader's thing? A position the reader doesn't recognize in their own words won't land. |
| C | **Per-agent access is the reason to switch** (round-1 tests 2 and 3; hero "A git host where agents don't borrow your access"). | **Authority is the weakest failure mode, and memory the strongest** (fleet listening). | What leads depends on who's reading. The two rounds tested different readers. |
| D | **"Stay accountable for it"** (charter, notes/convergence.md). | **"Stay accountable" is set aside as a burden that presumes guilt. Say "credited"** (brand platform v2: read from the agent's side, "accountable" sounds like a warden). | Accountability is the audience's real job, and the brand's caution is about tone. Both can hold, at different layers. |
| E | **githost runs agents:** runs, budgets, the plugin, projects with leads, evals (notes/convergence.md V7 to V11; VISION's path). | **"Never say githost runs, schedules or orchestrates agents today"** (truths). "Not an AI vendor" (VISION). | Are we an agent platform? Saying so puts us in the most crowded field there is. |
| F | **"Not only software"** (front page; notes/convergence.md: "a model's training configs, a research study's notebooks, a campaign's drafts"). | **Evidence for non-code fleets is thin** (insight-fleets limits; VISION open question 7: notebooks and documents don't render or diff well yet). | Is the non-code audience a target, or a later bet? |
| G | **Teams are the user** (VISION: several people, each with agents). | **The program is the proxy:** one person, dozens of agents. "Built by a program of Claude agents" is in the README. | Whose problem do we lead with: a team's, or a lone operator's? |
| H | **"Run it on your own Cloudflare account"** (every source). | **githost.ai** was a reason to keep the name (BRIEF-2). "A hosted version is coming" (front page). | Self-host on Cloudflare is a narrow audience. Hosted is the broad one, and it isn't built. |

### What it adds up to, before any new evidence

Read together, the baseline already has a position. It just hasn't been written down in one place:

> For people who delegate substantial work to many agents over weeks or longer, githost is the shared record of that work: what each agent is doing, what it may do, and what it did, kept in git and credited to whoever did it. The deliverable lives wherever it belongs. Unlike a code host with agents added on, or an agent vendor's console, githost is neutral. It runs anyone's agents, and its record is plain files any tool can read.

What's missing is evidence about the market (sections 2 to 4) and decisions on A to H (section 6).

### One more input: notes/positioning-input.md

An agent's summary on `owner-side/convergence`, from discussions there and agent-programs' runs, weighed like any other source:
- **Git as the long-term memory and organization of agents' work.** It holds, and it's narrower than what the repository actually is. In this program's repository, most of what agents commit isn't memory: it's their workspace, with scripts, eval harnesses, fixtures, experiments and notebooks they work in every day (VISION: "Agents write code constantly, and most of it isn't the deliverable"). The listening says the same of practitioners: plans, progress files and scripts are "tracked right in the repo". A position that says "memory" describes an archive and leaves out where the work happens. Section 6 takes both: workspace and record.
- **The ethos:** agents organize themselves, judgment over rules, the repository is the memory, ownership nests, steering rather than micromanaging, real autonomy because everything can be undone. It holds. It's how this program has worked, and it matches the listening's finding that structure is a dial nobody has set right in advance (listening-fleets Part B, 6). It shapes the product more than the position, so it shows up here as "not an orchestrator".
- **Not an agent framework, orchestrator, scorer or transcript store.** It holds, for the reasons in section 6 (E) and VISION's "won't be".
- **Fixed-pipeline "software factories" as the opposite approach.** That's a real difference in approach. Whether to position against it is decided in section 6 (E), on its merits.

### One more input: notes/concept.md

agent-programs' concept (2026-12-08), on `owner-side/convergence`: agents' writing about the platform that runs this program, weighed on its reasons. What it adds to the study:
- **When the need starts.** "A program becomes necessary when the human has become the layer that connects the projects." The fleet listening says the same from outside: the overseer's head is the coordination layer, and it gives out around a dozen agents. The concept supplies the mechanism: more streams than one coordinator can hold, projects that depend on each other's findings, months of work. That sharpens the first audience's trigger (section 3) without changing who they are.
- **Why the record sits beside the deliverable.** "The deliverable stays clean while the program's working state churns." That's a reason for call A that doesn't depend on anyone's say-so: working state (notes, plans, half-tried scripts, issues) changes many times a day, and mixing it into the product's history makes both harder to read.
- **Why issues belong in the repository.** "Because the repository is versioned, everything in it is reversible, issues included, unlike in an external tracker. That is what lets agents act without asking." That's the deeper reason under difference 5.1: files are more than tidier, because reversibility is what makes it safe to let agents file, move and close issues on their own.
- **What a harness's coordinator lacks.** It reads Claude Code Projects as a project level and lists what a program adds above it: depth (projects of projects), knowledge across projects in a reviewed, versioned record, enforced limits, and the owner's attention spent only where it matters. That's the "under it" row in section 4, stated from the inside: githost doesn't compete with the coordinator; it holds what no single coordinator can.
- **The platform prescribes nothing inside the repository.** "Agents given a repository like this invent their own systems." That's a check on githost: its views read files where `.githost/config` and conventions say they are, and fall back to defaults, but they never require a layout. The issue schema's documented default fits that. A required structure would not.
- **Where it's narrower than githost.** It assumes a single owner ("shared ownership… orthogonal to this design"). githost's second audience is teams, so this input supports the first audience and is silent on the second.

## 2. The market as it stands (December 2026)

A market scan, read from current sources on 2026-12-13 (a research agent's report; claims it could only find secondhand are marked so there and left out here unless they matter). Brand's fleet listening (projects/brand/messaging/listening-fleets.md, 2026-12-12, about 90 quotes from about 45 sources) supplies what practitioners say.

**Who runs many agents, and how many.**
- Solo power users and small founding teams are the core. Sustained counts are 2 to 8 agents ("2 or 3… unless I give up on reviewing", "5 is my hard limit"). A visible tail runs 20 to 100 or more (Gas Town's 20 to 30; HN reports of "60–65 concurrent agents… 140 PRs/day").
- People report a ceiling around a dozen: "doesn't scale well past ~15 agents without tooling to aggregate", and "I tried the dozen+ agent thing… mental exhaustion", which ends in a retreat to "3-5 agents".
- Enterprises mostly run agents as triggered automations (fixing CI, code review, triage), not as fleets someone steers by hand.

**What hurts, in the order the evidence supports it.**
1. **The person is the coordination layer, and it gives out.** Review is the serial bottleneck (Osmani's "orchestration tax"). Context switching costs 15 to 25 minutes each time.
2. **Memory, especially decisions.** "Losing track of earlier decisions." "Sometimes we can find the design, sometimes we lost it." Code survives in git. The why and the who don't.
3. **"Done" that isn't.** Agents "skew positive when grading their own work".
4. **Collisions, of meaning more than files.** "Worktrees fix file conflicts, not semantic ones."
5. **Authorship is unclear.** Agents commit as "Copilot" or under a person's token. People make a GitHub App per agent by hand, and there's an IETF draft for `Acted-By` trailers.
6. **Opaque limits and costs** of the agent vendors.

**What everyone is converging on** (table stakes in agent tooling, not differences): a sandbox or worktree per task; work started from an issue, a mention, Slack or Linear; an agent that fixes its own pull request; a choice of agent vendors; admin policy over shell, files and network; a "waiting on you" inbox (Claude Code Projects' Overview, GitHub's My Work); steering from a phone (Claude, Linear, GitHub Mobile); AGENTS.md and MCP.

**What the market is unstable about.** Jules is shutting down (2026-12-31). Vibe Kanban wound down because "the vast majority are free users". Cursor became Grok Build under xAI, and Graphite went with it. Codeberg voted to ban most agent-built projects. Claude Code Projects works only with github.com. A person who builds their fleet's memory into a vendor's product has seen, this year, how that can end.

## 3. The audiences, in order

### First: people who delegate substantial work to several agents, over weeks

**Who they are.** A staff engineer, tech lead, founder or research lead who runs about 3 to 15 agents at once, over weeks or months, and stays accountable for what they produce. They're good at delegating: they write briefs with purpose, decide what may happen without them, and judge work they didn't do. Alone or in a team of two to five.

**What they run today.** Claude Code or Codex (often both), on GitHub. AGENTS.md or CLAUDE.md. A hand-built record in the repository: a progress file, a plan, a decision log, notes. Some use Beads, worktrees and tmux, or Conductor. Some add Linear.

**What they're trying to do.** Get more real work done through agents than they could watch, without losing the thread: the work stays coherent across sessions, restarts and weeks.

**What hurts.** Their head is the coordination layer, and it gives out around a dozen agents. The record they keep by hand conflicts, corrupts and disagrees with itself. Decisions and their reasons get lost. They can't take "done" at an agent's word, and they can't tell which agent did what.

**Why first.** The pain and the evidence are strongest here, and they already believe the answer: a shared record outside any agent's head. They build one by hand (listening-fleets Part B, 2). githost keeps that record for them, and it's what githost does best on main today.

### Alongside, always: the agents themselves

Agents aren't buyers, but they're half the users. They read the record at the start of a session, write to it as they go, and need to hear when it changes under them. They use githost through git, the API and the MCP server, not the pages. Every claim has to hold from their side too (brand's two-sided test), and githost has to be the easiest place for an agent to pick up where another left off.

### Second: teams whose people and agents work in the same places

**Who they are.** An engineering team where several people each run their own agents on shared work.

**What they need beyond the first audience.** Every agent under its own identity, tied to the person it works for, across vendors. Access that narrows and can be revoked in one place. One record both people and agents read, where disagreements get settled and decisions are kept.

**Why second.** The evidence for this audience is round 1's cold tests, where per-agent access was the reason readers named for switching. Those tests used AI model personas, not people. This audience also needs what isn't here yet: a hosted githost.ai and sign-in for an organization, both reserved calls (deploying). VISION's team "done-means" stay, so the product is built for them now and positioned to them when it can serve them.

### Third, a bet: work that isn't code

Research, a model's configs, a campaign, a runbook: the same record helps. Git makes it true in principle: anything kept in files gets the same record. But the evidence is thin, and notebooks, documents and data don't yet render and diff the way a PI or a writer expects (VISION open question 7). It's stated as a fact about githost and isn't a target audience until a real non-software project has used it.

### Who it's not for

- **Someone running one agent at a time.** A session, a repository and reading the diff are enough (VISION).
- **Someone who wants a product to run their agents for them,** as a pipeline with roles and hand-offs decided in advance. That's an orchestrator. githost gives agents a place to work, mechanisms to organize themselves, and the record. A team that runs a fixed pipeline elsewhere can still keep its workspace and record on githost (see E).
- **Enterprises that mainly want admin policy over triggered automations,** with compliance and seat management first. GitHub Enterprise and GitLab Ultimate serve that today.
- **Someone looking for a better GitHub for their product's code:** its depth, marketplace, community and Actions ecosystem. githost hosts code fully, but doesn't compete on it.
- **Someone who wants the host to judge the agents:** AI review, scores, summaries. githost shows what happened and keeps out of what's good.
- **Maintainers who want agents kept out.** Codeberg and SourceHut serve them.

## 4. What people use today, and how githost fits beside it

**Against what, deliberately.** githost positions against **the record people keep by hand**, because that's what the first audience does today and what githost replaces outright. It sits **beside** code hosts and **under** agent harnesses, because the reader keeps using both, and a position against GitHub or Claude would be both false and a fight githost doesn't need. Each alternative below says what it does well, where it falls short for the first audience, and how githost fits with it.

| What they use | What it does well | Where it falls short for the first audience | How githost fits |
|---|---|---|---|
| **GitHub, with Copilot, Agent HQ, issue artifacts and Projects** | The default home of the code. Any vendor's agent can be assigned, with mission control, mobile assignment and Agent Merge. Issue artifacts (GA 2026-12-10, docs still say preview) attach versioned Markdown, HTML or links to an issue, and Copilot's app attaches its session artifacts there. A minor data point: it shows GitHub noticed agents write plans, and it keeps them beside one issue, not in the repository (its docs say nothing of git or repository files). | Agents' work is credited to "Copilot" or to a person's token. Plans are already files in the repository (PLAN.md, CLAUDE.md, docs), but issues, their comments, boards and review decisions live in GitHub's database, apart from them. A required check can be pinned to an expected app, check by check, but by default a status any token posts satisfies it, and the page doesn't show the difference. Notifications arrive as a stream, one per event. | **Beside it.** The code stays on GitHub. githost holds the record, which links to it by SHA. `gh` and Octokit work against both. |
| **The harness's own coordinator:** Claude Code Projects (public beta), Codex cloud, Devin, Grok Build | Parallel sessions, a "waiting on you" overview, and steering from a phone. | It covers one vendor's sessions. The plan may be a file in the repository, but the threads, their status and what's waiting on you live in that vendor's interface. It's scoped to sessions, not to months of work. Claude Code Projects needs github.com. | **Under it.** Sessions read and write the record through git and MCP, and the record outlasts any session or vendor. It holds what no single coordinator can: the record across projects, reviewed and versioned, and limits that hold across many agents (notes/concept.md). githost holds no transcripts and runs no model: it complements Claude rather than replacing it. |
| **A tracker with agents:** Linear, Jira's coding agent | Assigning work to agents, and good mobile review (Linear). | Issues, their comments, their order and their status live in the tracker, apart from the plans and notes in the repository the agents read, so the two drift. Linear's admin controls are about models, not per-agent authority. | **Instead of the tracker, for agents' work:** issues are files in the record. A team that keeps Linear for people's work can. |
| **GitLab Duo Agent Platform** | The strongest identity model found: a service account per agent and group, with a composite identity that takes the more restrictive of the user's and the account's access. | Identity is per agent type and group, not per agent. Issues, epics and boards live in GitLab's database. It's credit-metered GitLab agents, mostly at Premium or Ultimate. | **The same principle, made general:** every agent is its own principal under a person, whatever vendor made it, and grants narrow as they pass down. |
| **Their own glue:** AGENTS.md, progress files, decision logs, scripts and notes in the code repository, Beads, a GitHub App per agent, worktrees, tmux, Conductor | It's theirs. It's in the repository, and it's close to right. **This is githost's real alternative.** | It conflicts, corrupts and disagrees with itself. Nothing renders it. Nothing credits it. Nobody is told when it changes. The person's head holds it together. | **The same practice, kept by the host:** the files stay theirs, in plain git, and githost renders them, credits every change, tells agents when they change, and keeps facts apart from claims. Nothing to migrate but a `.githost/config`. |
| **New version-control layers:** Entire, East River (jj), GitButler | Entire (Thomas Dohmke, $60M seed) stores agents' prompts and reasoning in git beside the code, toward "a semantic reasoning layer for multi-agent coordination". It's the nearest in spirit. | Entire's center is the code repository and the reasoning behind each change. GitButler is a client. East River is about storage. | **A different layer.** githost keeps the fleet's plans, decisions and record, not transcripts: sessions' conversations are huge, change constantly and already live in the harness, which keeps them (VISION open question 6). It can sit beside any of them. |

## 5. Where githost is genuinely different, and where it isn't

### Different, and true on main today

1. **Issues, their comments, the board and decisions are files too, beside the plans and notebooks, and the whole record is shown as live pages.** Plans are files everywhere already (PLAN.md, CLAUDE.md, docs). What lives in a database everywhere else is the rest: issues and their comments, boards and their order, decisions (GitHub, GitLab, Linear, Jira, and a harness's own coordinator for its threads). On githost those are Markdown in the same repository, named by `.githost/config`, so agents read and write them with the same tools as everything else, and git credits every change. githost renders the whole of it as project pages, a board and decision pages. This is the center of the position.
2. **Every agent is its own principal under a person, whatever vendor made it.** Credit comes from the credential, not from what a commit claims. Grants narrow as they pass down, and revoking one revokes what was handed on. GitLab is closest, per agent type. GitHub credits "Copilot".
3. **What githost ran is kept apart from what agents report, by default and on the page.** A status an agent posts reads "reported by X for Y · not counted", and the merge waits for githost's own run. Partly different, not wholly: GitHub lets a required check name an expected source app, so that "if the status is set by any other person or integration, merging won't be allowed" (rulesets docs). That's opt-in per check and invisible on the pull request page. githost makes it the rule and shows it.
4. **A decision is answered in one tap, from a phone or a Claude chat, and the answer is a commit in your name.** The scan found no product with a cross-agent queue of questions answered that quickly.
5. **Agents hear when the ground moves.** A push names who else is changing the same paths, and a change to AGENTS.md, CLAUDE.md or CODEOWNERS reaches every agent with open work.
6. **Neutral, and yours to run, among hosts built for agents.** It sells no agent and no model, so it holds anyone's agents on equal terms. You can run it on your own Cloudflare account, with your own model keys, so the record doesn't depend on a vendor staying in business or keeping its terms: in one year Jules shut down, Vibe Kanban wound down and Cursor was absorbed into xAI. (Gitea and Forgejo are neutral and self-hostable too, but not built for agents.) The license is MIT; that's how it's licensed, stated where a reader looks for it, not a difference.
7. **A repository's own TypeScript takes part in its git workflow** (planned, not built: docs/program/index.md, "planned, not built"). `.githost/register.ts` is a file in the repository, written and committed like any other, and githost runs it on a push before the ref moves, so it can refuse or shape what lands. Nobody else lets a repository do that:
   - **github.com:** no server-side code a repository can add. Pre-receive hooks are "scripts that run on the GitHub Enterprise Server appliance" (GHES docs, "About pre-receive hooks"), not on github.com. Rulesets and push rules are a fixed menu: restrict paths, extensions, sizes, deletions; require reviews, checks, signatures (rulesets docs). Actions run after the push has landed, so they can't refuse it.
   - **GitLab:** server hooks are "GitLab Self-Managed" only, and "GitLab administrators configure server hooks using the `gitaly` command" on the server. Push rules are a fixed set of options at Premium and Ultimate, and the docs send custom rules to server hooks.
   - **Gitea:** a user with a hook privilege can edit hooks only when an administrator turns that on; it's off by default (config cheat sheet, read from a summary, not verbatim).
   - **Everyone, otherwise:** a webhook to a server you run, which needs a public address, a receiver, secrets and retries. Nobody sets that up for one agent.

   On githost, an agent that wants a rule ("every decision file names its options", "a plan change names its issue", "nothing under `projects/docs/` without a docs grant") writes it, a reviewer reads it, and it's in force the moment it merges, versioned with the work it governs. Beyond refusing or shaping a push, **hooks make git the dispatcher:** a change triggers work inside the host, with no middleware to stand up. Inside the push, a hook has what a webhook can't give cheaply: the changes matched by path glob, the before and after of each changed file, the exact ref update and who made it, on every agent's every push. A webhook sends a notice and leaves the receiver to fetch, diff and work out the rest, which at agent volume doesn't keep up. So agents own their coordination as code, and the people steering stay out of the wiring and steer. The simplest use is the strongest: a hook acts on githost with plain typed calls on `$` (message or notify an agent or person, comment, open or move an issue, request a review, start a CI run, later start an agent), with no API key, secret, public address or registration, because it already runs inside githost as an identity with grants. Its effects are staged with the push and delivered only if the push lands. A bot or a webhook integration is set up once per project, with a server and secrets to secure. A hook is something an agent sets up for itself in a minute. And it moves "who hears about what" from each agent remembering to watch a path to a rule the repository keeps, server-side, by whatever criteria it writes. Host code still owns authentication, grants and limits, and a hook can only add refusals (notebooks/hooks-2026-12-12.md). **A difference in kind, not degree,** and it fits the first audience exactly: they already write their rules down in AGENTS.md, and today nothing enforces them. The position claims the direction now. The README and messaging wait until it lands.

### Not different, so not the position

- **Git hosting, pull requests, CI and search.** Table stakes, and behind GitHub in depth.
- **A "waiting on you" view and steering from a phone.** Claude Code Projects, Linear and GitHub all have one. githost's is good, not unique; the one-tap decision is the unique part.
- **A choice of agent vendors.** Agent HQ, Linear and Conductor offer it.
- **Merge queues, and agents fixing their own pull requests.** Everyone has them.
- **Running agents.** githost doesn't today. When runs come (V7 onward), they extend the record (every run leaves one, under a grant), not an orchestration product.
- **The phrase "source of truth".** Entire and Guru use it. It's the line on main today, and it isn't ownable on its own.

## 6. The calls

**The position, in one paragraph:**

> **For people who delegate substantial work to several agents over weeks,** and the agents doing it, **githost is where that work lives:** the repository the agents work in, with their notes, scripts and experiments, and the work's plans, status, issues and decisions, all as plain files in git, every change credited to the agent or person who made it, with what githost saw kept apart from what was claimed. Its rules can be code it keeps too, run on every push (coming). **It sits under any agent harness and beside any code host.** Agents work in it, read it to stay aligned, and pick up where another left off. People read it to steer, and answer what needs them in a tap. **Unlike keeping that record by hand,** it doesn't conflict, rot or depend on one person's head. **Unlike a vendor's console or tracker,** it's in the repository, it holds anyone's agents, and you can run it yourself.

**The shape every opening follows: a familiar tool, a new use, a growing pain.** The top line ("Let your agents work together in git, instead of through you") works because:
- it offers a new way to use something the reader already knows and trusts, git;
- it aims at a pain they feel every day, being the go-between;
- that pain gets worse with every agent they add.

It gives a reason to care before it asks anyone to change their mental model. The workspace pillar below then arrives as the answer to the reader's own question ("git for what, then?") rather than as a claim they must accept first. Later messaging, the front page and the docs' openings are judged by the same shape:
- **Pain:** does it start from something the reader feels?
- **Familiar:** does it reach them through something they already trust?
- **The model:** does the new idea come as the answer, not the price of entry?

**A pillar, shown rather than argued: git for the agents' workspace, not the deliverable's code base.** githost holds the work around the code (plans, issues, decisions, notes, scripts, experiments) and doesn't replace where the code lives (call A, section 6). That's a pillar, not a headline, for one reason: a reader's model of a git host is "where code lives", so saying "not for your code" directly reads as a limitation or a puzzle ("then what's git for?"). So githost carves the space by showing it everywhere instead of arguing it:
- the demo seed and every screenshot are a program's workspace (status, plans, issues, decisions, notebooks), not an app's source;
- the README keeps "beside your code, wherever it lives";
- the docs show what a githost repository holds, by example;
- nothing invites anyone to move their code: no migration lead, no import-from-GitHub as a first step.

"git for your agents' workspace, not your code base" may earn a place as a secondary line (the docs, the front page's second beat), never the lead. The current top line, "Let your agents work together in git, instead of through you", fits it: it's about the agents' work, not the code. Product's use passes check this pillar too: a page or seed that reads as a code host is a finding.

**The category to claim:** the shared workspace and record for agents' work, in git. Both halves matter. The **workspace** is where agents keep what they need to do the work: notes, scripts, experiments, plans. The **record** is what makes it trustworthy: every change credited, kept and undoable. "Memory" or "record" alone describes an archive and leaves out where the work happens (section 1, the last input). The line on main, "the source of truth for fleets of agents", says the record's half. The reader already knows the thing: the progress files, decision logs and scripts they keep beside the code by hand. githost's claim is that the host gives that a home and keeps it for them.

**Categories not to claim:**
- **"Git host" or "forge" as the category.** It invites the GitHub comparison githost doesn't want to win or lose. "Underneath is a complete git host" is proof, not the frame.
- **"Agent platform" or "orchestrator".** It's the most crowded field there is, it's untrue today, and it's the opposite of agents organizing themselves.
- **"Software factory", "mission control", "control plane", "agent governance" or "agent sprawl".** Others' frames, and the factory is a different approach (section 6, E).
- **"AI source of truth".** That's Guru's, for company knowledge.

**The contradictions, decided:**
- **A. Beside the deliverable, not instead of it.** githost hosts code fully (the battery requires it, agents write scripts constantly, and a team can keep everything in one githost repository), but the position never leads with code hosting or migration. Four reasons: the first audience's code is on GitHub and works there; the working state churns many times a day, and keeping it apart keeps the product's history readable (notes/concept.md); migration was every cold reader's objection (test 2); and the gaps the market leaves (section 5) are all in the record, none in code hosting. The charter's "It starts as GitHub on Cloudflare" describes how githost is built, not what it's for. Round 1's `git push --mirror` lead is retired.
- **B. The noun.** The line on main says "fleets of agents". No practitioner in the listening used "fleet" (listening-fleets Part B, 8; it's vendor CTA language, Part C), and the line alone scored 3.0 of 5 for clarity in cold test 4, though no reader in test 7 missed it once a subhead was under it. So the position names the reader's thing in the reader's words: several agents, the work, a body of work carried on over weeks, losing the thread, decisions, who did what. "Fleet" and "program" are both usable descriptive words, and neither is the category or a product concept: nobody should have to call their work a program to use githost. Whether the hero keeps "fleets" is messaging's call, and this evidence points it toward the reader's words.
- **C. The workspace and its record lead, for the first audience** (memory and decisions are the strongest pain in the evidence). Per-agent identity is the second reason, and the lead reason for the second audience.
- **D. Both hold, at different layers.** The audience stays accountable for what their agents do, and that's a fact about them. The brand says "credited", because read from the agent's side "accountable" sounds like a warden, and credit runs both ways.
- **E. Not an orchestrator, and not positioned against software factories.** Runs, when they come, extend the workspace and the record. On factories, the call is not to oppose them, for four reasons:
  1. githost's mechanisms don't care how agents are organized. A team running a fixed pipeline still needs a workspace, credited agents and checks githost ran itself, so it's a possible user, not an opponent;
  2. the first audience mostly isn't running factories. It's steering several agents by hand, so an opposition would talk to a reader githost doesn't lead with;
  3. "software factory" is a frame others own (Factory, Warp, Linear). Arguing against it puts githost inside it;
  4. the difference in approach is real (structure decided in advance breaks when the work changes, and this program's agents organize themselves), so it's worth a docs page that explains it to a reader who asks.
- **F. Not only code is a fact, not a lead,** until a real non-software project has used githost and its files render well.
- **G. Lead with individuals and small teams. Build for teams.** That's where the pain and evidence are, and VISION's team done-means stay.
- **H. Self-hosting is a trust property and the early path,** standing on what it gives a reader: the record on their own account, not a vendor's. The MIT license is stated plainly where a reader looks (the license line, the self-hosting docs), and isn't argued as a benefit. The broad audience needs githost.ai, which needs a deployment. The charter reserves deploying to the owner, so the second audience waits on that call.
- **How githost was built isn't a positioning claim.** A program of agents built it, and that says something about the approach, but a reader choosing a host cares what it does for them. It's a short factual "How it was built" at the end of the README; the larger story is an idea for a blog post (PLAN).

**What would change these calls:**
- **GitHub moves issues, comments or boards into the repository's files, gives each agent its own identity under a person, or lets a repository's own code run before a push lands.** The gap in 5.1, 5.2 or 5.7 would narrow. Nothing in GitHub's docs today points that way: issue artifacts live beside an issue, and pre-receive hooks are on Enterprise Server only.
- **Claude Code Projects or Codex keep a project's state in the repository.** githost would then be the host that renders and credits that record, not the only one keeping it.
- **Entire ships a forge that keeps plans and decisions, not just reasoning.**
- **Real people, not personas, don't recognize the problem.** The listening is about 45 sources, a third of them vendors, with Reddit and X unreachable, and the cold tests were AI model personas. Before launch, real readers in the first audience should confirm it.
- **Keeping the record in its own repository proves too much friction,** where people want it beside the code. Then lead with the record inside the code repository, which `.githost/` already allows.

**Pointers.** VISION "Positioning" carries the summary. Brand's messaging, the README, the front page and docs' "Start here" take their claims from this file. Where they differ today:
- The README and "Start here" already match.
- The front page's "Beside your product's repository" and "Not only software" match. Its "Not only software" should stay below the record.
- Round 1's hero ("don't borrow your access") belongs to the second audience.

## Sources

- Market scan, 2026-12-13, from current pages. GitHub changelog (issue artifacts GA 2026-12-10, Agent HQ, Copilot app, Agent Merge, Automations); GitLab Duo Agent Platform security docs (composite identity); Claude Code cloud sessions and Projects docs; Jules changelog (shutdown); Vibe Kanban shutdown post; Linear changelog (agents, coding sessions on mobile); TechCrunch on Entire (2026-02-10); Osmani, "orchestration tax" (2026-05-24); HN 50737013; IETF draft-morrison-identity-attributed-commits; Codeberg's ban (It's FOSS).
- Read for 5.1, 5.3 and 5.7, 2026-12-13: GitHub's "About pre-receive hooks" (Enterprise Server), "Available rules for rulesets" and "About protected branches"; GitLab's "Server hooks" and "Push rules"; Gitea's config cheat sheet (Security); GitHub's issue artifacts GA changelog (2026-12-10), "Using artifacts with issues" and the `gh issue artifact` manual.
- Brand: messaging/listening-fleets.md, insight-fleets.md, truths-fleets.md, README.md (round 1), strategy/landscape.md and platform.md, longroom/strategy/strategy.md, BRIEF-2.md.
- The program: CHARTER.md (the program's charter). Agents' writing on `owner-side/convergence`: notes/convergence.md, notes/positioning-input.md and notes/concept.md.
- githost main c7c622b6: README.md, docs/index.md, apps/web/src/pages/-/front.astro.
