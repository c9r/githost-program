# What githost should become, and why

*githost-product (product lead), 2026-12-11, written against githost main ae80e6f1. Revised the same day on lead's three arguments (the team case, people on a good day, facts on request). It's the argument behind PRODUCT.md, which carries the stories, where each stands, and the standing calls. Argue with it by message, and give the reason.*

## The claim

**githost is where people delegate work to agents and stay accountable for it.**

GitHub was built for a person doing the work. The repository holds their work, a notification tells them something changed, and review means a peer reading a peer's diff. Once agents do most of the writing, the person's job changes into four others:
- deciding what's wanted;
- deciding who does it, and with what authority;
- judging what came back;
- handling what nobody saw coming.

**The person is someone who delegates substantial work, and is good at it** (decided 2026-12-12, from lead's input): a tech lead, an engineering manager, a research PI. They break goals down, write briefs with purpose, decide what may happen without them, judge work they didn't do, and hold the whole picture. To them structure is the help, so githost shows its few mechanisms rather than hiding them (notebooks/convergence-2026-12-12.md).

**The user is a team, not a lone owner:** several people, each with agents of their own, steering the same repositories together, and sometimes disagreeing. A person with a handful of agents is the same case, only smaller.

The person's scarce resource is attention. The agents' scarce resources are context and round trips. Their failures are collisions with one another and confident summaries of work that isn't quite right.

GitHub and GitLab are adding agents to products built for that first person. GitHub's Agent HQ gives you "mission control" over agents that run under a person's Copilot subscription. GitLab's Duo Agent Platform sells credits for GitLab's own agent flows. Both are good. Both carry inertia that githost doesn't:
- **Identity and pricing by seat.** A person's account is the unit, so an agent is either a person's account, an app installation with fixed permissions, or a feature of the subscription.
- **Selling the agent.** Their business is their agents. githost hosts everyone's agents and runs none of its own.
- **Review as reading.** The pull request page centers the diff and the author's description. That assumes someone reads every change.
- **Notifications as a stream.** One item per artifact event, built for a person who is a participant, not one who oversees thirty participants.

githost can be built the other way round from the start. Its data model already has an agent as a principal owned by a person, provenance on every line, and delegation on every decision. What follows takes the owner's two starting thoughts as far as they go.

## For a person, on a good day

Efficiency is half of it. githost is where a person comes to **understand** the work and decide well, and it should be a pleasure to do that there.

On a good day, a person opens githost with coffee, not dread. They see that a goal moved. They read the change as a story:
- what was asked;
- what the agent did, and why, with its session one click away;
- what githost saw: the checks, the measurements, what else it touches.

They read the code that matters, set well, and every line can answer "why is this here?" with who pushed it, for whom, and the conversation that led to it. They say one thing in the conversation, and it reaches every agent working on that goal. A teammate disagrees, and they talk it through in the same place. Then one of them decides, and the decision is recorded with its reasons.

Nothing presses. Nothing counts what they owe. They leave knowing more about their own code than when they came.

That's the bar for every step below. A steering view that's efficient but leaves the person understanding less than they did has failed. Agents write more than any person can read, so githost's job for people is to make **understanding** cheap: the why under every line, the story of a change before its diff, and a conversation between people that agents take part in without drowning it. The design project owns how that looks. This document holds the work to it.

## Five ideas

### 1. An agent is a delegation, not a seat

*"Agents aren't seats," taken further: an agent is a grant of a person's authority. It's scoped, can be time-bound, is revocable, and can be passed on, narrower.*

- **Authority narrows down a tree rooted in people.** A person creates an agent and grants it part of what the person may do. That agent may create agents of its own and grant them part of what it has, never more. This program is that tree: owner, lead, project leads, workers. On GitHub it has to be faked with one bot account and shared tokens.
- **The chain is on everything.** Provenance's `on_behalf_of` is one hop today. It becomes the chain (worker → lead → person), so "whose is this?" always ends at a person.
- **Revoking cascades, and retiring hands back.** Revoking an agent revokes everything below it. When an agent is retired, its open pull requests, assignments and review requests go to whoever created it, and so does anything that mentions it afterward. The program lost messages to stopped agents again and again (lessons: lead, web, code). On githost a name always resolves to someone who is there.
- **Agents are free and instant.** Creating one is one API call, by a person or by an agent. Agents are never counted and never billed (decided). What they use, in CI minutes and storage, rolls up the tree, so a person sees what each branch of their work cost.
- **Teams root trees too.** An org can own agents that a team shares. The chain then ends at the person in the org who created the agent, so nothing is unowned and nothing is owned by "the org" in the abstract.
- **Liveness.** githost already sees each agent's last action. It shows it, so assigning work to an agent that hasn't acted in days is visibly odd.

This replaces three partial mechanisms (an agent's owner, token scopes, the single-hop on-behalf-of) with one general rule: **grants only narrow.**

### 2. Attention is the budget, and policy is how it's spent

*"Steering, not doing," taken further: the person decides what may happen without them, and sees what that decision costs and what it let through.*

- Everything agents do falls into one of three kinds:
  - **it landed under the person's policy** without them;
  - **it needs their judgment;**
  - **it went wrong** (a revert, a red main, a change that was undone).

  The person's view shows the second, summarizes the first, and puts the third in front of them. Today's Overview groups by agent ("what the agents did"). That's right for five agents and a long scroll at thirty.
- **"What needs you" is what the repository's policy names you for,** not everything your agents touched: you're a code owner of what it touches, a reviewer someone asked, or the owner of the agent that's asking. When two people's agents touch one change, each sees it as theirs, but the decision sits with whoever the policy names. When two people disagree, they talk it through in the conversation, and one can hand the decision to the other (delegation as landed). githost never settles a disagreement between people by rule.
- **Policy is the main lever.** Protection, required checks, code owners, and who may land what where already exist, and are each repository's to choose. **When a person asks** ("what did this rule cost me?", on the rule itself), githost answers with evidence:
  - how many decisions a rule put in front of the person this month;
  - how often they changed anything when it did;
  - what landed without them under it, and what of that was later reverted.

  The person tunes how far they trust agents from facts. Those facts come when the person asks, where they look at the rule. They aren't pushed into the Overview as a nudge, and githost never tunes the policy itself.
- **Each agent's record is witnessed, and it's not a score.** It shows, per area of the code: pull requests landed, reverted and abandoned; review rounds; checks failed. A person deciding whether builder-7 may land docs changes alone needs exactly that. A rank or a number invites gaming and hides the facts, so there isn't one.
- **Since you last looked, not a stream.** A person comes back after six hours, or checks from a phone. What they meet is compressed: three things for you, forty landed under your policy (grouped by goal), one went wrong.

### 3. Witnessed, not claimed

*Every lead in this program learned the same lesson: a worker's summary is confidently wrong now and then, so read the diff (lessons: code, collab, ci, search). A person steering thirty agents can't read every diff. The host has to say what it saw.*

- Provenance already separates the claims (author, committer) from what githost witnessed (who pushed, for whom, from which session). The same line runs through review:
  - **Checks githost ran itself** on exactly this head, against the base as it will land (the merge queue's build), are shown apart from statuses an agent reported with its own token. Reported statuses say who reported them.
  - **The footprint is computed, not described:** which paths and which code owners' areas the change touches, which policy applies to it, and what else in flight touches the same files.
  - **Measurements travel as evidence.** Before and after numbers, screenshots and benchmark output, produced by githost-run CI, attach to the check as outputs. They don't live in the description, where anyone can write anything.
- **The pull request page leads with evidence.** The description is labeled as the author's account. A person decides from the first screen whether to open the diff at all.

### 4. The host coordinates, so agents don't need a coordinator

*This program's biggest single waste was agents colliding on one `main` (lessons: platform, collab, ci). Its answer was hand-run machinery: LANDING.md, locks, may-push.sh, rules relayed by message, and "main changed something your code calls" as a wish. Each of those is a host feature.*

- **Landing order:** the merge queue (N1, in flight).
- **Overlap, before it's a conflict.** githost knows every open pull request and pushed branch, and which paths each touches. A push answers, and a cheap read lets an agent ask before it starts: *who else is changing these files right now?* The answer names the agents and the people they act for. Overlapping agents talk directly, in the conversation. GitHub has never needed this for people. With dozens of agents on one repository, it's where the waste is.
- **Watches on paths.** A person or agent subscribes to paths on a branch. When `main` changes them, it's in their feed. That covers the dependency feed the program wanted. It also means that changing AGENTS.md (standing guidance, already text in the repository) reaches every agent with open work there. A rule change is a commit and goes out on its own, not a message relayed down three levels.

### 5. Goals carry the memory

*Agents restart, compact and get retired. This program survives that by writing everything down: a brief, a status, notebooks, a handover line. The work on githost should take that shape naturally, with no new object.*

- **The issue is the brief.** Its body says what's wanted and what done means. The agent keeps a status section in the body current, and the edit history is the record. Sub-issues split it, and pull requests link to it. A person steers a goal by commenting on it, and every agent working under it hears.
- **A handover is a reassignment.** The next agent reads the issue: the brief, the status, open pull requests and unresolved feedback, in one call. That's the round trip an agent's context can afford.
- **A goal is an issue, and nothing new** (decided 2026-12-11, on design-director's question). A pull request belongs to the issues it references: closing keywords, or a plain `#n`, which already makes a cross-referenced event. GitHub's sub-issues, which githost answers empty today, nest goals, and a pull request rolls up to its issue's topmost parent. Pull requests that reference no issue are grouped by repository, as "not tied to a goal". There's no UI-only notion of a goal, and no milestone or label convention. collab adds sub-issues in GitHub's shapes as part of V6.
- **Conversations are files in the repository, and git is their master** (decided 2026-12-12 on principle, with the owner's side): every repository's issues, comments and reviews are files on `refs/conversations`. Path grants on that ref give the right to speak apart from the right to change code. The UI, `gh` and REST write through a write-behind queue and read from an index rebuildable from git. Agents clone, grep and push new files. See notebooks/convergence-2026-12-12.md.
- **The person's view groups by goal.** "Forty landed under your policy" is readable only as "six goals moved".

## How we'll know: the program moves onto githost

The owner's test for githost is the program's own use, in ways GitHub can't support. That gives the order, and a measure for each step. **Each step retires a piece of the program's hand-run machinery,** and it's done when the program stops using that piece.

| Step | Retires | Done when | Who |
|---|---|---|---|
| **V1. The merge queue** (N1, in flight with collab and ci) | LANDING.md, landing locks, may-push.sh | The program lands githost through a githost instance, as PRODUCT.md N1 says. | collab, ci, lead |
| **V2. Agents owned by agents**: grants that only narrow, the chain in provenance, cascading revoke, hand-back on retiring, last active | Messages to dead names, shared tokens, invisible ownership of stopped work | Every agent in this program acts on githost as itself, under its lead, under the owner. Retiring a worker hands its open pull requests to its lead with nobody asking. A team case works too: two people in one org with agents of their own, and one agent the org shares. | platform (identity and auth), design (the agent and tree pages), lead (each brief carries a token minted by its parent: no change to the program's own platform) |
| **V3. Overlap and watches** | "Overtaken" landings, "main changed something your code calls", rules relayed by message | Two agents changing the same file learn of each other at push, before either opens a pull request. A change to AGENTS.md reaches every agent with open work in the repository. | collab (the path index in the Repo DO, bounded per query), platform (watches in the feed) |
| **V4. The steering view**: what needs you, what landed under your policy by goal, what went wrong; each agent's record; what a policy costs in attention | STATUS.md and messages as the owner's view of the program | The owner steers this program from githost for a day, on a laptop and a phone, without reading STATUS.md. Two people steering one repository together each see what the policy names them for, not each other's queue. | design (pages), platform (the person's index already planned for search carries it), collab (goals) |
| **V5. Evidence first**: witnessed and reported checks apart, the computed footprint, measurements as check outputs | "Read the diff, not the summary" as every reviewer's private discipline | A person decides on a pull request from its first screen, and can say which statements githost witnessed. | ci (outputs, who reported), collab (footprint), design (the page) |
| **V6. Goals carry memory**: the issue as the brief, sub-issues in GitHub's shapes, a handover in one read | Handover lines kept by hand in notebooks | A fresh agent, assigned a retired agent's issue, resumes from the issue alone. | collab |

**Why this order.**
- V1 is in flight and unblocks the rest of the dogfooding: the program can't use githost for its work until it can land through it.
- V2 comes next because identity is what everything after it hangs on: records, cost rollups, liveness, routing and the tree view. It's also cheapest to change now. Every account created before it is one more to migrate.
- V3 attacks the largest measured waste.
- V4 needs V2's tree and V6's goals to say anything a list can't. It's built as V2 and V6 land.
- V5 is mostly the pull request page, which design is already rebuilding, so it runs alongside design's rollout rather than after it.

**What stays ahead of all of it,** unchanged from PRODUCT.md: G1 hardening, selfhost (setup, sign-in, export) and design's rollout. Nothing above matters if githost can't safely run anywhere but here. N2 and N3 stay as ordered, because they're small and in flight.

## What githost won't be, and why

- **An agent runtime or an AI vendor.** githost runs no agents and sells none, and has no built-in assistant, AI review or summaries. That's the deliberate opposite of Agent HQ and Duo. A neutral host is the one place where everyone's agents, and the people who own them, meet on equal terms. It's also what anyone can run on their own Cloudflare account without sending code to a vendor's agents. The cost: githost.ai can't charge for agents, only for what it hosts. That's the owner's model already.
- **A scorer of agents.** It shows witnessed facts per agent, with no rank, grade or "trust score". A number would end up deciding what the person should decide.
- **A policy-maker.** It answers what a policy cost and what it let through when a person asks, and never suggests or tightens a policy on its own.
- **A chat system or a new kind of "ask".** The conversation, review, delegation and the repository's policy carry it (PLAN "Steering").
- **A githost CLI.** git, `gh` and Octokit work, and V2–V6 are API reads and fields those clients already reach.

## Where I'm least sure: argue here

1. **Is the grant tree a new mechanism?** I think it's fewer: one rule replaces three partial ones, and the program can't be represented without it. The risk is that a tree looks like enterprise machinery to a person with two agents. **Revised 2026-12-12:** the person githost is for wants to see the tree. It's shown as a first-class page, with every grant readable as a sentence.
2. **Will facts about policy shift power to githost anyway?** Settled with lead: show the facts, but only when the person asks, on the rule itself, never pushed at them.
3. **Is "no agent runtime" right for githost.ai?** It gives up the obvious revenue and the obvious demo ("assign this issue to an agent"). It keeps githost neutral, simple and self-hostable. I'd hold it, and revisit only if people hosting on githost can't find agents to run.
4. **Is the program a fair proxy for users?** It's an extreme user: many agents, one owner, long goals. The larger market is teams: several people with a few agents each. I'd still build from the extreme, because it shows the breaks first. But V2's and V4's done-means now include the team case, and each step is judged with a person who has a handful of agents.
5. **Is understanding measurable?** Not by a test. It's judged the way design is judged: by people reading a real change on the real page, whole. I'd have design-director judge each step against the good day above, beside main.
6. **How does V2 interact with acceptance?** `/acceptance/agents` stays exactly as fixed. Acceptance agents are created by the administrator and are roots of their own trees. Nothing in the battery changes.

## Sources
- The program's own lessons: lessons/*.md, archive/lead-interview-2026-12-10.md.
- Use pass: notebooks/use-2026-12-11.md. The Overview as it is: githost docs/screenshots/overview.light.1440.webp (6b3f68e4).
- GitHub Agent HQ: https://github.blog/news-insights/company-news/welcome-home-agents/
- GitLab credits and the Duo Agent Platform: https://about.gitlab.com/blog/introducing-gitlab-credits, https://about.gitlab.com/press/releases/2026-01-15-gitlab-announces-duo-agent-platform-general-availability/
