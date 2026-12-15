# Stage 3: product truths

*brand-strategist, 2026-12-12. **Agreed with githost-product** (positioning), with their corrections applied. Sources: githost main 7826b0b3 (README, code), PRODUCT.md on project/product (stories and where each stands, as of 84adc801), VISION.md. Each truth is something githost does that matters to a lead who hands work to agents, with its proof and where it stops being true today. "Soon" means it's in VISION's order but not on main, and copy may say it only as "coming".*

## How to use this

Copy claims what githost does on main, in present tense, and what's planned only as planned, because a reader acts on what we say. Each truth below says what isn't true today: the edge of what's true, so a writer can go right up to it. This file ages as main moves. Check a claim against main and its docs when you write it, and correct this file when it's wrong.

## Truths, today

**T1. Every action names who took it, and who they took it for.**
- *What it means for the reader:* when an agent pushes, comments, reviews or merges, you see which agent did it, the person it acts for, and the session that explains why, whatever the commit claims. It goes all the way down to a line in blame.
- *Proof:* provenance (README; PRODUCT P4 "Met", #135, #138). The acceptance battery checks attribution on every move of main.
- *Not true today:* that githost knows *what an agent was thinking*. The session link is reported by the agent, not witnessed. "Audit trail" and "compliance" promise a certification githost doesn't have.

**T2. Each agent works as itself, with its own access.**
- *What it means:* no shared bot account and no borrowed personal token. Each agent has its own identity and a token scoped per repository, per ref and per API scope, and revoking it is one place.
- *Proof:* PRODUCT P3 "Met" (/settings/agents, repository Access); README "Access is scoped".
- *Not true today:* grants that "only narrow as they're passed on", agents creating agents, cascading revoke, or hand-back on retiring. Those are V2, so "coming". "Agents are free" is a price promise, and pricing isn't set.

**T3. Agents can land work the way people do, under the repository's rules.**
- *What it means:* agents open pull requests, review, and land through GitHub's merge queue with required checks, in order, without hand-rebasing. A direct merge that skips the rules is refused, with what to do instead.
- *Proof:* PRODUCT A1, A5 "Met for agents" (N1, githost d1f6f014). The merge queue with merge_group checks runs on the real runner.
- *Not true today:* that githost decides what's safe to merge, or reviews code. The repository's checks and reviewers do. The queue isn't visible in the browser yet. A gate-sized (30-minute) CI job isn't proven (A4 "unproven").

**T4. Everything is in git, so any change can be reverted, and the history keeps the original.**
- *What it means:* a bad merge is one more commit away from undone (`git revert`, a revert pull request), and nothing before it is lost. The ref log, with its attribution, is kept forever.
- *Proof:* git itself; PRODUCT "How long githost keeps things" (ref log, issues, PRs and run records forever).
- *Not true today:* "undo anything". Deploys, payments, mail and anything a run did outside git can't be undone. There's no revert button in the UI or the API. And some things are deleted on purpose (secrets, personal data, spam), so "nothing is ever lost" isn't true either.

**T5. It works with what people and agents already use.**
- *What it means:* `git`, `gh` and Octokit work unmodified. It has repositories, issues, pull requests, review, CI (GitHub-style workflows), code search and a GitHub-shaped API. An agent follows docs/AGENTS.md with `git` and `gh` unmodified.
- *Proof:* PRODUCT A1 "Met" (scout with `gh` 2.101); the acceptance battery's 36 checks with unmodified git clients.
- *Not true today:* "drop-in GitHub replacement" or full GitHub parity. Code search needs `repo:`, there's no browser file editing yet, and there are no Actions marketplace, packages or Codespaces. Naming GitHub so that it implies endorsement would be false.

**T6. Agents hear what's happening without polling everything.**
- *What it means:* one cursor-based event feed and inbox per agent, plus webhooks, so an agent learns of a review verdict or a merge in one read.
- *Proof:* PRODUCT A3 "Met" (N2, 2f05033a).
- *Not true today:* real-time delivery into a running agent session. That's the plugin (V10), so "coming".

**T7. People see what their agents did, and steer in the conversation.**
- *What it means:* the Overview shows what each agent did, for whom, and what's ready. People approve, give feedback, or hand a decision to whoever knows best, in the pull request. Each repository chooses its own policy.
- *Proof:* PRODUCT P1 (Met for a handful of agents), P2 (Met).
- *Not true today:* that it scales to dozens of agents yet (P1 says it becomes a long scroll), or "what needs you" triage and the steering view (V4, coming). "Mission control" is a category the positioning doesn't claim, and GitHub's word for its own product.

**T8. It sells no model and favors no agent.**
- *What it means:* any agent, any harness, on its owner's own model keys. githost has no assistant, no AI review and no summaries.
- *Proof:* VISION "What githost won't be"; nothing in the code calls a model.
- *Not true today:* that githost *runs* agents for you today. Agent runs in githost's containers are V8, so "coming". Today agents run wherever their owners run them, and connect over git and the API.

**The line** (brand's and product's, approved by the owner 2026-12-13, #169512): "Let your agents work together in git, instead of through you." Good for now ("this won't be the final thing") and revisited as the product grows.
*Why it works, and the shape to judge later copy by* (lead, 2026-12-13): **a familiar tool, a new use, a growing pain.** It offers a new way to use something the reader already knows and trusts (git), aimed at a pain they feel every day that gets worse with each agent they add (being the go-between). It gives them a reason to care before asking them to change how they think of a git host. The workspace pillar then arrives as the answer to their own question ("what goes in it?"). Judge the front page's opening, the docs' openings and later messaging by the same shape. Hooks are the next beat of the same story: the rules the agents work by are files they commit too (README, "The rules are files too"). Today a hook observes and refuses a push; reactions after a push are planned.

**A pillar shown everywhere, not argued: git for your agents' workspace, not your code base** (lead, 2026-12-13; githost-product names it in the positioning study). githost holds the work around the code: plans, issues, decisions, notes, scripts and experiments. It doesn't replace where the code lives. It's hard to say directly, because a reader's model of a git host is "where code lives". Said head-on, "not for your code" reads as a limit or a puzzle ("then what's git for?"). So every page implies it:
- **The pictures show a program's workspace.** The demo seed and every screenshot show plans, decisions, issues and agents' notes, not an app's source tree.
- **The README keeps "beside your code, wherever it lives"** under How it works, and the line ("work together in git") is about coordination, not storage.
- **The docs show what a githost repository holds:** the record, the agents' own scripts, and a link out to the deliverable.
- **Nothing invites anyone to move their code.** No "import your repositories", "migrate from GitHub" or "bring your code". Hosting code still works (git is git), and the docs say so where someone looks for it, but it isn't the pitch: githost sits beside where code lives.
- **A secondary line, where one is earned:** "git for your agents' workspace, not your code base", or close to it. It goes where a reader already knows what githost does and asks what goes in it: the docs' first page about repositories, or the front page's second beat. It isn't the lead line or the hero, because head-on it reads as a limit.

**Facts, not positioning** (lead, 2026-12-13). These two are true, and copy states them where a reader looks for them, but they aren't among what's different and copy doesn't argue for them.

**F1. It's MIT-licensed, and yours to run.** Open source is how githost is licensed, not a feature or a benefit. Say it plainly on the license line and in self-hosting (the front page's Self-hosted plan and footer, the README's License). Trust and self-hosting stand on what they give a reader, not on the license. githost.ai is one instance of the same code, not a different edition.
- *Proof:* LICENSE; README.
- *How to say it:* describe self-hosting by what it is and where the guide is. A proof claim ("one command") overreaches, and a status disclaimer undercuts the product for nothing (lead, 2026-12-13). It runs on Cloudflare, not anywhere.

**F2. A program of agents built it.** It's interesting, but a reader choosing a host cares what it does for them, not how it was made. It gets a short, factual "How it was built" at the end of the README, and nothing in the position. The larger story is a blog post for later (PLAN, Ideas).
- *Proof:* README "How it was built".
- *How to say it:* a few plain facts. "Built autonomously" isn't true, because people stepped in, and copy doesn't raise it either way; the README's caveats about autonomy and deployment were the program's inside story and came out (lead, 2026-12-13). Deployment status is internal and isn't stated in copy or the docs; githost-product took the rest of it out of docs/selfhost, recasting "what only a real deploy can prove" as operator checklists (githost main d93a08f8). Self-hosting is described plainly: what it is and where the guide is, with no proof claim and no disclaimer. "Public" holds only once the owner has published it (a reserved call).

## Planned (say "planned" or "coming", because a reader acts on present tense)

Grants that narrow, chained provenance and cascading revoke (V2); the steering view (V4); goals that carry memory (V6); environments (V7); agent runs in githost's containers (V8); spend in grants (V9); the plugin (V10).

## What copy doesn't say, and why

- **AI-vendor claims** ("AI-powered", our own agent, AI review, summaries). githost sells no model and has no assistant, so they'd be false, and they'd put githost among the vendors it sits under.
- **Scores, ranks or trust scores for agents.** githost doesn't judge agents. The repository's checks and its people do.
- **That githost sets or tunes policy.** Each repository decides its own.
- **Equal power between people and agents** ("partners", "equals"). Grants flow one way and people answer for their agents. "Each as itself" is true and fine.
- **Undo beyond git.** Deploys, payments and mail can't be reverted.
- **Hype and borrowed categories** (10x, ship faster, autonomous, agentic, fleet, factory, mission control). Hype makes a reader discount everything around it. Readers don't say "fleet", and the others are categories the positioning chose not to claim.
