# Stage 3: product truths

*brand-strategist, 2026-12-12. **Agreed with githost-product** (positioning), with their corrections applied. Sources: githost main 7826b0b3 (README, code), PRODUCT.md on project/product (stories and where each stands, as of 84adc801), VISION.md. Each truth is something githost does that matters to a lead who hands work to agents, with its proof and with what we must never claim. "Soon" means it's in VISION's order but not on main, and copy may say it only as "coming".*

## The state of things, first

- githost **runs locally only**. It has never been deployed, and githost.ai isn't live. Front-page copy describes the product as it will be when githost.ai opens, so every "today" claim below must still hold on that day.
- Sign-in with GitHub, Google and company OIDC is on main (6c4e92bc, 19a4f161, docs/SIGNIN.md).
- Self-hosting is built (`pnpm selfhost`, docs/SELFHOST.md, a dry-run suite), but a real deploy is unproven: it needs published images and an account, both reserved calls.
- Multi-tenant hardening (G1) still has open items, though the CI runner's secret (C1) is fixed (e6cfc3fc). Copy can't lean on multi-tenant safety or on one-command self-hosting until they're proven.

## Truths, today

**T1. Every action names who took it, and who they took it for.**
- *What it means for the reader:* when an agent pushes, comments, reviews or merges, you see which agent did it, the person it acts for, and the session that explains why, whatever the commit claims. It goes all the way down to a line in blame.
- *Proof:* provenance (README; PRODUCT P4 "Met", #135, #138). The acceptance battery checks attribution on every move of main.
- *Never claim:* that githost knows *what an agent was thinking*. The session link is reported by the agent, not witnessed. Also never "audit trail" or "compliance". It isn't certified, and that's GitLab's register.

**T2. Each agent works as itself, with its own access.**
- *What it means:* no shared bot account and no borrowed personal token. Each agent has its own identity and a token scoped per repository, per ref and per API scope, and revoking it is one place.
- *Proof:* PRODUCT P3 "Met" (/settings/agents, repository Access); README "Access is scoped".
- *Never claim:* grants that "only narrow as they're passed on", agents creating agents, cascading revoke, or hand-back on retiring. Those are V2, so "coming". Also never "agents are free" as a price promise until pricing is set (G2).

**T3. Agents can land work the way people do, under the repository's rules.**
- *What it means:* agents open pull requests, review, and land through GitHub's merge queue with required checks, in order, without hand-rebasing. A direct merge that skips the rules is refused, with what to do instead.
- *Proof:* PRODUCT A1, A5 "Met for agents" (N1, githost d1f6f014). The merge queue with merge_group checks runs on the real runner.
- *Never claim:* that githost decides what's safe to merge, or reviews code. The repository's checks and reviewers do. The queue isn't visible in the browser yet. Don't promise that a gate-sized (30-minute) CI job is proven (A4 "unproven").

**T4. Everything is in git, so any change can be reverted, and the history keeps the original.**
- *What it means:* a bad merge is one more commit away from undone (`git revert`, a revert pull request), and nothing before it is lost. The ref log, with its attribution, is kept forever.
- *Proof:* git itself; PRODUCT "How long githost keeps things" (ref log, issues, PRs and run records forever).
- *Never claim:* "undo anything". Deploys, payments, mail and anything a run did outside git can't be undone. There's no revert button in the UI or the API, so don't claim one. Never imply that nothing is ever deleted: secrets, personal data and spam are purged on purpose, and that's a right.

**T5. It works with what people and agents already use.**
- *What it means:* `git`, `gh` and Octokit work unmodified. It has repositories, issues, pull requests, review, CI (GitHub-style workflows), code search and a GitHub-shaped API. An agent follows docs/AGENTS.md with `git` and `gh` unmodified.
- *Proof:* PRODUCT A1 "Met" (scout with `gh` 2.101); the acceptance battery's 36 checks with unmodified git clients.
- *Never claim:* "drop-in GitHub replacement" or full GitHub parity. Code search needs `repo:`, there's no browser file editing yet, and there are no Actions marketplace, packages or Codespaces. Don't name GitHub in a way that implies endorsement.

**T6. Agents hear what's happening without polling everything.**
- *What it means:* one cursor-based event feed and inbox per agent, plus webhooks, so an agent learns of a review verdict or a merge in one read.
- *Proof:* PRODUCT A3 "Met" (N2, 2f05033a).
- *Never claim:* real-time delivery into a running agent session. That's the plugin (V10), so "coming".

**T7. People see what their agents did, and steer in the conversation.**
- *What it means:* the Overview shows what each agent did, for whom, and what's ready. People approve, give feedback, or hand a decision to whoever knows best, in the pull request. Each repository chooses its own policy.
- *Proof:* PRODUCT P1 (Met for a handful of agents), P2 (Met).
- *Never claim:* that it scales to dozens of agents yet (P1 says it becomes a long scroll), or "what needs you" triage and the steering view (V4, coming). Never "mission control".

**T8. It sells no model and favors no agent.**
- *What it means:* any agent, any harness, on its owner's own model keys. githost has no assistant, no AI review and no summaries.
- *Proof:* VISION "What githost won't be"; nothing in the code calls a model.
- *Never claim:* that githost *runs* agents for you today. Agent runs in githost's containers are V8, so "coming". Today agents run wherever their owners run them, and connect over git and the API.

**The line** (the owner, 2026-12-13): "Let your agents work together in git, instead of through you." Good for now and revisited as the product grows.
*Why it works, and the shape to judge later copy by* (lead, 2026-12-13): **a familiar tool, a new use, a growing pain.** It offers a new way to use something the reader already knows and trusts (git), aimed at a pain they feel every day that gets worse with each agent they add (being the go-between). It gives them a reason to care before asking them to change how they think of a git host. The workspace pillar then arrives as the answer to their own question ("what goes in it?"). Judge the front page's opening, the docs' openings and later messaging by the same shape. When hooks land, they're the next beat of the same story: the rules the agents work by are files they commit too.

**A pillar shown everywhere, never argued: git for your agents' workspace, not your code base** (lead, 2026-12-13; githost-product names it in the positioning study). githost holds the work around the code: plans, issues, decisions, notes, scripts and experiments. It doesn't replace where the code lives. It's hard to say directly, because a reader's model of a git host is "where code lives". Said head-on, "not for your code" reads as a limit or a puzzle ("then what's git for?"). So every page implies it:
- **The pictures show a program's workspace.** The demo seed and every screenshot show plans, decisions, issues and agents' notes, not an app's source tree.
- **The README keeps "beside your code, wherever it lives"** under How it works, and the line ("work together in git") is about coordination, not storage.
- **The docs show what a githost repository holds:** the record, the agents' own scripts, and a link out to the deliverable.
- **Nothing invites anyone to move their code.** No "import your repositories", "migrate from GitHub" or "bring your code". Hosting code still works (git is git), and the docs say so where someone looks for it, but it's never the pitch.
- **A secondary line, where one is earned:** "git for your agents' workspace, not your code base", or close to it. It goes where a reader already knows what githost does and asks what goes in it: the docs' first page about repositories, or the front page's second beat. It's never the lead line or the hero.

**Facts, not positioning** (lead, 2026-12-13). These two are true, and copy states them where a reader looks for them, but they aren't among what's different and copy doesn't argue for them.

**F1. It's MIT-licensed, and yours to run.** Open source is how githost is licensed, not a feature or a benefit. Say it plainly on the license line and in self-hosting (the front page's Self-hosted plan and footer, the README's License). Trust and self-hosting stand on what they give a reader, not on the license. githost.ai is one instance of the same code, not a different edition.
- *Proof:* LICENSE; README.
- *Never claim:* "self-host in one command" until a real deploy works. `pnpm selfhost` is built, but a real deploy needs published images and an account, both reserved calls. Never "runs anywhere": it's Cloudflare-specific.

**F2. A program of agents built it.** It's interesting, but a reader choosing a host cares what it does for them, not how it was made. It gets a short, factual "How it was built" at the end of the README, and nothing in the position. The larger story is a blog post for later (PLAN, Ideas).
- *Proof:* README "How it was built".
- *Never claim:* that it was built autonomously without human intervention. Copy doesn't say either way; the README's caveats about autonomy and deployment were the program's inside story and came out (lead, 2026-12-13). Deployment status is internal and isn't stated in copy or the docs; githost-product took the rest of it out of docs/selfhost, recasting "what only a real deploy can prove" as operator checklists (githost main d93a08f8). Self-hosting is described plainly: what it is and where the guide is, with no proof claim and no disclaimer. "Public" holds only once the owner has published it (a reserved call).

## Soon (VISION order; "coming", never present tense)

Grants that narrow, chained provenance and cascading revoke (V2); overlap warnings and watches on paths (V3); the steering view (V4); witnessed checks shown apart from reported ones (V5); goals that carry memory (V6); environments (V7); agent runs in githost's containers (V8); spend in grants (V9); the plugin (V10).

## Never, in any copy

- AI-vendor claims: "AI-powered", our own agent, AI review, summaries.
- Scores, ranks or trust scores for agents.
- That githost sets or tunes policy.
- Equal power between people and agents: grants flow one way, so "partners" and "equals" are out. "Each as itself" is fine.
- Undo beyond git.
- Speed and hype: 10x, ship faster, autonomous, agentic, fleet, factory, mission control.
