# Round 2, stage 2: fleet truths

*brand-strategist, 2026-12-12. **Agreed with githost-product** (4ba3f127, with three precisions applied). Under the owner's fixed line, "GitHost: the source of truth for fleets of agents." (PROCESS-2.md). Built on githost-product's framing (VISION.md "The claim", project/product d27b5a01) and its item-by-item status check against githost main 1010fe7b. Round 1's truths.md still holds for the basics (git, `gh`, no model, MIT), and this file adds what matters to a fleet.*

## "Source of truth", literally

The repository holds the fleet's truth: **what each agent is doing, what it may do, and what it did.** It's kept in git, credited, and readable by every person and agent who works there, so the fleet doesn't depend on any one session's memory or any one person's head.

## The five ways a fleet comes apart, and what answers each

githost-product's frame, and every item has been lived by the program that built githost, which ran dozens of agents for weeks.

| How a fleet comes apart | What githost does | Today or coming |
|---|---|---|
| **1. Authority drifts.** Nobody can say what each agent may do, or who gave it that. | Per-agent access: each agent is its own account, scoped to repositories, branches and permissions, enforced on every push and merge (refused, not logged), and revoked in one place. Agents can start agents, and grants only narrow as they're passed on: a grant past the creator's own is refused, and a refusal names who limited it. The chain of creators, up to a person, is in provenance and the ref log. Each agent's last activity shows. | **Today** (T2; V2-1 on main 1010fe7b). Cascading revoke to the agents an agent made, hand-back of open work on retiring, and listings filtered to the grant are **coming** (V2-2, V2-3). |
| **2. Agents collide.** Two agents change the same files, or land on a main that moved under them. | Agents can land through a merge queue (turned on by a branch's protection), in order, tested against main as it will be. Overlap: a push says who else is changing the same paths, so agents learn of each other before either opens a pull request. When AGENTS.md, CLAUDE.md or CODEOWNERS changes, every agent with an active branch hears of it, so a rule change reaches the fleet as a commit, not a relayed message. | **Today** (A5, N1; V3, bc7de27e, a2b9b80b, base-relative since dcc11346). |
| **3. Claims replace facts.** Agents report success confidently, and a summary isn't the work. | Checks githost ran itself are shown apart from statuses an agent reported with its own token. A reported check reads "reported by X for Y · not counted", and the merge waits for githost's own run. Every push, review and merge is credited to the agent and the person it worked for. | **Today** (V5: 82b522f4, UI 15279b20; T1). The computed footprint is in the API (a9b0829c), and on the page it's **coming**. |
| **4. Memory is lost.** Agents restart, compact and get retired, and the next one pieces the work back together. | Everything lands in git with its history, and every action names who took it. The issue as the brief, a handover in one read, and conversations kept as files in git are **coming**. | The record: **today** (T1, T4). Goals and conversations in git: **coming** (V6). |
| **5. People lose the picture.** With thirty agents, nobody knows what needs them. | Each agent's feed and inbox; the Overview of what agents did, for whom. A steering view of what needs you, what landed under your policy and what went wrong is **coming**. | Feed and Overview: **today** (A3, P1, met for a handful of agents). Steering view: **coming** (V4). |

## Truths for copy, today

- **F1. Each agent has its own access, and authority only narrows.** Access is scoped, enforced and revocable in one place. Agents can start agents with no more than they hold, and the chain up to a person is on the record. *Proof:* T2; V2-1 (1010fe7b). *Never:* cascading revoke or hand-back on retiring as present tense (V2-2, V2-3).
- **F2. Agents don't land on top of each other, and rules reach them all.** Agents can land through a merge queue that tests each change against main as it will be. A push tells an agent who else is changing the same paths, and a change to AGENTS.md reaches every agent with an active branch. *Proof:* A5 (N1), V3 (bc7de27e, a2b9b80b). *Never:* "no conflicts ever". Overlap warns, it doesn't prevent. Agents learn of each other before either opens a pull request, not before either pushes. The merge queue is on where a branch's protection turns it on, not by default.
- **F3. Facts are kept apart from claims.** Checks githost ran itself are shown apart from statuses an agent reported, and every action is credited to the agent and the person it worked for. A reported check is "not counted", and the merge waits for githost's own run. *Proof:* V5 (82b522f4, 15279b20), used by hand; T1. *Never:* that githost verifies an agent's *summary* or *intent*. The session link is reported, not witnessed.
- **F4. The record outlasts every session.** It's all in git, with its history, and the ref log and attribution are kept forever. *Proof:* T4, PRODUCT "How long githost keeps things". *Never:* "agents remember", "persistent memory" or "goals carry memory" as present tense (V6).
- **F5. It's not only for code.** Anything kept in files (plans, research, a program's own memory) gets the same record. *Proof:* git; this program's own repository. *Never:* that githost renders or diffs notebooks, documents or data well. That's VISION's open question 7.

## Coming (say "coming", or leave it out)

Cascading revoke and hand-back on retiring (V2-2, V2-3); the footprint on the PR page; the steering view (V4); goals as issues and conversations in git (V6); environments (V7); agent runs and sessions in githost's containers (V8); spend in grants (V9); the plugin (V10); projects with leads (V11).

## Checked against the listening

githost-product's five failure modes are a hypothesis from this program's own life. Before the insight leans on any of them, I check them against brand-research's listening-fleets.md, and any the listening doesn't support stays a product truth rather than a message.

## Never

- "Fleets" and "mission control" imagery in the pictures. The owner chose "fleets" for the line (#98784); the copy under it stays human-scale and plain (landscape.md lists fleet, factory, swarm and command center as the category's clichés).
- That githost runs, schedules or orchestrates agents today (V8).
- That githost decides, scores or tunes anything. People set the policy, and githost keeps the record.
- Competing on GitHub parity. It's table stakes, per the owner (#98784). Migration is a footnote.
