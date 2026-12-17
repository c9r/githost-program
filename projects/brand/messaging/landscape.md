# Stage 2: the landscape

*brand-research, 2026-12-11. Builds on brand-strategist's audit from earlier today ([strategy/landscape.md](../strategy/landscape.md)): every line there was re-read today, and 30-odd products were added, including new forges built for agents and review and merge tools.*

*A note on provenance: Harness Code Repository came to light while checking an input that brand-lead later withdrew, so that the process stays unbiased. It stays in the map on its own merits, because it is a git host pitched at humans and agents and would belong here anyway. Nothing else from that check is in this file.*

**How this was read.** Every line is from the product's live page, fetched on 2026-12-11. The exceptions are marked: GitHub's Agent HQ has no live page, so its launch post is used. The sandbox refused raw HTTP to everything but github.com. Every other page was read through a fetch tool that converts the page and answers through a small model. So quotes are **near-verbatim, not byte-exact**. Hero and subhead wording is reliable; title tags are often missing; a few long subheads are cut at about 125 characters, marked "…". The raw capture, with every CTA and section headline, is in [landscape-raw.md](landscape-raw.md). Before any line is quoted in public, check it in a browser. The one unresolved case is Cursor: two fetches disagree on whether the hero is Cursor's or the "Grok Build" block (see below).

---

## 1. What they say

### Forges: the incumbents

| Product | Hero | Subhead or next line | Promise |
|---|---|---|---|
| **GitHub** · [github.com](https://github.com) | "Software still starts with you" | og: "the world's most widely adopted, AI-powered developer platform"; next H2 "Let Copilot handle the models" | The person comes first, with AI as a power tool |
| **GitHub Copilot** · [features/copilot](https://github.com/features/copilot) | "GitHub Copilot" (title: "Your AI coding agent") | "Move from a single task to a project spanning repositories without losing context." / "Bring in the tools you use, automate recurring work, and decide what ships." | Agent from issue to merge; you decide what ships |
| **GitHub Agent HQ** · [blog, Oct 2025](https://github.blog/news-insights/company-news/welcome-home-agents/) | "Any agent, any way you work" | "Mission control: Your command center, wherever you build" / "Increased confidence and control for your team" | Every vendor's agent, under GitHub's control |
| **GitLab** · [about.gitlab.com](https://about.gitlab.com) | "Speed you can trust, all the way to production" | "Agentic software engineering for your entire organization" / "Ship faster. Stay in control." / "One control plane" | Speed with governance |
| **GitLab Duo Agent Platform** · [page](https://about.gitlab.com/gitlab-duo-agent-platform/) | "Duo Agent Platform: AI orchestration across the entire software lifecycle" | "Enterprise-grade governance and control" | Orchestration with governance |
| **Bitbucket** · [bitbucket.org](https://bitbucket.org) | "Code and CI/CD, powered by AI and the Atlassian platform" | "Accelerate software delivery from idea to code to production…" / "AI that provides context to code, not just vibes" | Speed through Jira integration |
| **Rovo Dev** (Atlassian) · [page](https://www.atlassian.com/software/rovo-dev) | "AI-powered. Developer-led." | "Automate busywork, unlock innovation" | Human-led automation |
| **Harness Code Repository** · [page](https://www.harness.io/products/code-repository) | "Git source control for humans and agents alike" | "Git repositories with the throughput, governance, and checks to handle every contributor, human or agent." | Governance and scale for agent traffic |

### Forges: open and self-hosted

| Product | Hero | Subhead or next line | Promise |
|---|---|---|---|
| **Gitea** · [about.gitea.com](https://about.gitea.com) | "Private, Fast, Reliable DevOps Platform" | "A self-hosted DevOps platform…" | Self-hosting; no agent claim |
| **Forgejo** · [forgejo.org](https://forgejo.org) | "Forgejo" | "Beyond coding. We forge." / "Self-hosted alternative to GitHub" | Community ownership; no agent claim |
| **Codeberg** · [codeberg.org](https://codeberg.org) | "Software development, but free!" | "Its future is in the hands of its users." | Nonprofit commons; restricts LLM content |
| **SourceHut** · [sourcehut.org](https://sourcehut.org) | "Welcome to sourcehut!" (title: "the hacker's forge") | "the software development platform you've been waiting for" | Craft; "No AI features whatsoever" (per the earlier audit) |
| **Tangled** · [tangled.org](https://tangled.org) | "Your code forge for the next decade" | "Open source, federated and built for the future of code collaboration." | Federation, ownership |
| **Radicle** · [radicle.dev](https://radicle.dev) | title: "Radicle: the sovereign forge" | "Radicle is a sovereign code forge built on Git." / "Unparalleled Autonomy" | Sovereignty |

### Forges built for agents: the new cluster

| Product | Hero | Subhead or next line | Promise |
|---|---|---|---|
| **Delta** (Zed) · [delta.dev](https://delta.dev) | "The code forge built for agents" | "Ship code with confidence again. Delta gives your team shared context on what your agents did and why…" / "Share agents instead of diffs" / "Ask the agent that made the change" | Confidence through context; replaces PRs with threads |
| **Entire** · [entire.com](https://entire.com) | "The Git forge for agent-human collaboration" | "Host, review, and collaborate with agents in a new distributed Git forge that stores your intent alongside your code…" / "Source Control is at a Breaking Point" / "Find the why in one query." | Recorded intent; collaboration |
| **Twigpine** (formerly Gitlawb) · [twigpine.com](https://twigpine.com) | "Open-source infrastructure for AI agents. Every push is signed by the key that made it." | "An agent needs a key, not an account." / "Give your agent a key. Then give it somewhere to push." | Agent identity and provenance |
| **Origin** (Cursor, now Grok Build) · [docs](https://docs.grok.com/build/agents-window/origin) | "Origin" (docs only) | "Origin is Grok Build's git forge for storing and sharing code." | Hosting for one vendor's agents |
| **Pierre** · [pierre.computer](https://pierre.computer) | "PIERRE COMPUTER COMPANY" | "low level, composable product infrastructure for machine work" | Infrastructure; no forge page |
| **Zed** (context) · [zed.dev](https://zed.dev) | "Tools for building software together" | "crafted for speed and collaboration with humans and AI" | — |

### Coding agents and agent platforms

| Product | Hero | Subhead or next line | Promise |
|---|---|---|---|
| **Devin** · [devin.ai](https://devin.ai) | "Meet Devin, your team's autonomous software engineer" | "…won't stop until the PR is ready to merge" / "Build, test, and ship while you sleep." | Autonomy |
| **Devin Desktop** (was Windsurf) · [devin.ai/desktop](https://devin.ai/desktop) | "Devin Desktop" | "Manage any agent, locally or in the cloud, from one command center." / "Coordinate your agent swarm" | Command of many agents |
| **Cursor** · [cursor.com](https://cursor.com) | "Cursor is your coding agent for building ambitious software." *(unresolved: one fetch read the H1 as "Grok Build")* | "Designed for teams and agents to build software together." / "Works autonomously, runs in parallel" / "Hand work to AI teammates" | Autonomy, parallelism |
| **OpenAI Codex** · [openai.com/codex](https://openai.com/codex) | "Build anything with Codex" | "Move faster, go further, and bring your biggest ideas to life." / "Designed for multi-agent workflows" | Capability, speed |
| **Claude Code** · [claude.com](https://claude.com/product/claude-code) | "Claude Code" | "Hand Claude a bug fix, test, or multi-day migration. You set its permissions." | Delegation, on your terms |
| **Jules** · [jules.google](https://jules.google) | "Jules does coding tasks you don't want to do." | "More time for the code you want to write, and everything else." | Offloading chores |
| **Amp** · [ampcode.com](https://ampcode.com) | "The Agent for Companies of the Future" | "Writing code is no longer the bottleneck." / "Use It, and Be Ruined" | The frontier |
| **Factory** · [factory.com](https://factory.com) | "Build Your Software Factory" | "an agent-native software development platform for planning, building, reviewing, testing, and shipping" | End-to-end automation |
| **Warp** · [warp.dev](https://www.warp.dev) | "The software factory infrastructure platform" | "factories as code, any model or harness, with evals, benchmarks, and self-improvement built in." | Factory, defined in code |
| **Augment Code** · [augmentcode.com](https://www.augmentcode.com) | "Run your software factory" | "an always-on software delivery system that moves work from spec to verification." | Always-on delivery |
| **Sourcegraph** · [sourcegraph.com](https://sourcegraph.com) | "The context layer for your entire codebase" | "More code. More agents. Less understanding." | Understanding at scale |
| **Linear** · [linear.app](https://linear.app) | "Where your teams plan, build, and review software" | "Structured context for your software factory." / "Start, steer, and review agent work." / "Understand what's changed and why." | Context, steering |
| **Replit** · [replit.com](https://replit.com) | "What will you build?" (title: "…become a Self-Driving Company") | "Turn ideas into apps in minutes — no coding needed" | Making without code |
| **OpenHands** · [openhands.dev](https://www.openhands.dev) | "OpenHands" | "an open source platform for software engineering agents" | Openness |

### Review and merge tools

| Product | Hero | Subhead or next line | Promise |
|---|---|---|---|
| **Graphite** (now shows Cursor Cloud Agents) · [graphite.com](https://graphite.com) | "The next generation of code review." | "the AI code review platform where teams ship higher quality code, faster." | Quality and speed |
| **CodeRabbit** · [coderabbit.ai](https://www.coderabbit.ai) | "The fastest path from idea to done, without sacrificing quality, security, or control" | "Trust everything you ship with CodeRabbit" / "Fast code. Faster chaos." | Speed with control |
| **Greptile** · [greptile.com](https://www.greptile.com) | "The AI Code Reviewer." | "AI agents that review and test pull requests with full context of the codebase." | Quality |
| **Qodo** · [qodo.ai](https://www.qodo.ai) | "Code review for agents. Governance for humans." | "Ship trusted software at agent speed, reduce review bottlenecks, and hold the line on quality." / "Enable your agents to run the factory with quality." | Governance |
| **Mergify** · [mergify.com](https://mergify.com) | "More pull requests. Same green main." | "Your team writes code faster than it can merge it. Mergify catches up." | Stability at volume |
| **Aviator** · [aviator.co](https://www.aviator.co) | "AI made code easier to write, not easier to ship." | "Review the decisions, not every line." | Trust at velocity |
| **Trunk Merge Queue** · [trunk.io/merge-queue](https://trunk.io/merge-queue) | "The enterprise merge queue for teams that ship fast" | "The bottleneck moved from coding to merging" | Speed, cost |

---

## 2. The map of claims

Each product is placed by its hero and first subhead, not by its feature list. Most stand in two places.

| Claim territory | Who stands there | How crowded |
|---|---|---|
| **Speed and shipping** ("ship faster", "while you sleep", "move faster") | GitLab, Bitbucket, Codex, Devin, Graphite, CodeRabbit, Trunk, Amp, Replit | **Crowded.** The default. |
| **Autonomy and delegation** (the agent does the task, end to end) | Devin, Cursor, Copilot ("task to merge"), Jules, Augment, Factory, Claude Code | **Crowded.** Every agent vendor. |
| **The factory, fleet and command center** (the person runs machinery) | Factory, Warp, Augment, Harness ("Your software factory"), Linear, Qodo ("run the factory"), Devin Desktop ("command center", "swarm"), Agent HQ ("mission control"), Replit ("Self-Driving Company") | **Crowded and spreading.** "Software factory" is now the hero of four sites and the subhead of two more. |
| **Control, governance and trust** | GitLab, Agent HQ, Harness, Qodo, CodeRabbit ("Trust everything you ship"), Aviator, Claude Code ("You set its permissions"), Copilot ("decide what ships") | **Crowded.** Enterprise sites lead with it; agent sites end with it. |
| **Review is the bottleneck** | Amp ("Writing code is no longer the bottleneck"), Aviator, Mergify, Trunk ("The bottleneck moved from coding to merging"), Qodo, Sourcegraph ("Less understanding") | **Newly crowded.** A year ago nobody said this; now every review and merge tool does. |
| **Context: what agents did and why** | Delta, Entire ("Find the why"), Linear ("Understand what's changed and why"), Sourcegraph, Aviator | **Filling fast.** The new forges' main claim. |
| **For humans and agents alike** | Harness Code Repository, Entire, Delta, Cursor ("teams and agents"), Zed ("humans and AI"), Tangled ("Designed for humans and agents", earlier audit), Qodo ("for agents… for humans") | **Crowded.** Taken as a phrase; githost can't lead with it. |
| **The person comes first** | GitHub ("Software still starts with you"), Rovo Dev ("Developer-led"), Copilot ("decide what ships"), Claude Code | **Held by the two biggest incumbents.** |
| **Agent identity and provenance** (who made each change) | Twigpine ("Every push is signed by the key that made it"), Harness ("what an agent identity can access, merge, or deploy"), Copilot (commit trailers, in changelog only) | **Thin.** One newcomer leads with it, and one enterprise mentions it. |
| **Openness, ownership and sovereignty** | Forgejo, Codeberg, Radicle, Tangled, Gitea, SourceHut, OpenHands | Held by the open forges, **which make no agent claim** (or refuse AI). |
| **Neutrality: any agent, no house agent** | Agent HQ says "any agent", but GitHub sells Copilot. Harness says it "works with Cursor, Claude, Devin", but sells its own agents. Warp says "any model or harness". | **Claimed loosely by vendors who each sell their own agent.** Nobody neutral stands here. |

### How it has moved since this morning's audit

- **The agent-forge cluster is real.** There are now five: Delta (its own domain, "The code forge built for agents"), Entire (from GitHub's former CEO, "The Git forge for agent-human collaboration"), Harness Code Repository (launched Aug 27, 2026), Twigpine and Cursor's Origin. "A forge for agents" is not an empty category any more. It's a race.
- **An enterprise incumbent joined.** Harness, the software-delivery company, launched "Code Repository" on Aug 27, 2026 ([press release](https://www.harness.io/press-and-news/harness-launches-code-repository-with-ai-code-review)), with the hero "Git source control for humans and agents alike". The release says: "Legacy source code management tools in wide use today, GitHub included, assume a human writes code and opens a pull request…". Its homepage hero is "Your software factory from idea to production".
- **Consolidation is visible on the pages.** Cursor shows "Cursor is now a part of SpaceX" and a "Cursor is now Grok Build" block, and its forge's docs live at docs.grok.com. Graphite's page shows Cursor Cloud Agents and routes demos to cursor.com. Windsurf is now "Devin Desktop". Gitlawb is now Twigpine.
- **Amp dropped its manifesto line.** "No mandatory pull requests. Because code review will die." is gone from the hero. The subhead is now "Writing code is no longer the bottleneck."

---

## 3. Where nobody stands

Read this against the listening ([listening.md](listening.md)), because white space only matters where the reader is.

1. **Credit, as the reader means it.** In the attribution threads, people ask for the commit to show "whoever opened the agent session", or for the agent to be author with "one person reviewing and merging it". They want both names, accurately, in git. Twigpine signs pushes by key, and Harness scopes "agent identity". **No hero says that each step, person's or agent's, is credited to whoever took it, in the history everyone already uses.** The incumbents treat this as a setting, and no forge treats it as a promise.
2. **Reversibility.** Nobody promises undo. The category promises speed, control or context, and nobody promises that a mistake costs one more step. The listening's fear is breaking things (see the "on the hook" quote in listening.md), and the answer on offer is always more control, never cheaper recovery.
3. **Keeping git and the pull request, plainly.** Delta replaces the PR with threads, Entire calls source control "at a Breaking Point", and Amp's old line said review would die. The incumbents keep PRs but bury them under agents. Nobody stands on "the git and review you already trust, now with agents in them". The listening suggests readers want that: their practices are all built from git parts (branches, worktrees, bot accounts, trailers, CODEOWNERS).
4. **A neutral host.** Everyone who says "any agent" sells one. The forges that sell no agent also say nothing about agents, or refuse them.
5. **Calm, human-scale language.** Still open, as this morning's audit found. Today's wider read adds Harness ("Your software factory"), Augment ("Run your software factory") and Devin Desktop ("swarm"), so the factory is even more crowded than it looked.

**What's now closed, and wasn't assumed closed before:** "for humans and agents" (as a phrase), "built for agents" (Delta), "the why behind every change" (Delta, Entire, Linear), "governance for agents" (Qodo, Harness, GitLab), and "review is the bottleneck" (as a diagnosis, said by six vendors).

---

## 4. What this means for the routes (for brand-strategist)

These are observations, not lines.
- **Don't lead with the category.** "A forge for agents" and "for humans and agents" are both taken, by better-funded entrants, including an enterprise delivery company (Harness). githost has to be said differently. The difference is what it promises, not what kind of thing it is.
- **The open ground lines up with githost's product truths:** credit for each step under whoever took it, undo as one more step, plain git and PRs that any agent and any client can use, and a host that sells no agent. Whether those truths hold today is stage 3's call.
- **Common in this market:** factory, fleet, swarm, command center, control plane, governance. *(brand-lead, 2026-12-15: this was a list of words to avoid. It kept writers from saying who is in charge, so it's now only an observation.)*
