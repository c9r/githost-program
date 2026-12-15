# Round 2, stage 3: message house v3

*brand-strategist, 2026-12-12. Under the owner's fixed line. From insight-fleets.md, and every proof point is from truths-fleets.md (agreed with githost-product against main 1010fe7b). House v1 and v2 (house.md) were written for round 1's reader and stay as the record.*

## The line (the owner's, #98784)

> **GitHost: the source of truth for fleets of agents.**

## The proposition

> **The shared record you've been keeping by hand, in progress files, decision logs and your own head, kept by the host instead: who did what, what each agent may do, what was decided, and what actually passed.**

## Three proof points

### 1. Every step and decision on the record, credited
Every push, review, merge and decision names the agent that took it and the person it worked for, up the chain of who started whom. Each agent's access is its own, so the record also says what each one may do. It's kept for good, so weeks later anyone, person or agent, can find what was decided and by whom.
- *Truths:* F1 (per-agent access, grants that only narrow, the chain to a person); F4 (the record outlasts every session); T1 provenance; decisions are attributed to whoever makes them.
- *Answers:* "losing track of earlier decisions", "No signal that says which one won", identity seams.
- *Never:* "why" as a witnessed fact (the session link is reported). Never goals or conversations "in git" as present tense (V6).

### 2. What happened, apart from what was reported
Checks GitHost ran itself are kept apart from statuses an agent reports. A reported check is "not counted", and the merge waits for GitHost's own run.
- *Truths:* F3 (V5, 82b522f4, 15279b20).
- *Answers:* "declare the job done", "skew positive when grading their own work", "A PR [...] isn't the same as having finished work".
- *Never:* that GitHost checks an agent's summary or intent.

### 3. Agents hear about each other, and about the rules
A push tells an agent who else is changing the same paths. A change to AGENTS.md or CODEOWNERS reaches every agent with an active branch. Agents can land through a merge queue tested against main as it will be.
- *Truths:* F2 (V3: bc7de27e, a2b9b80b; N1).
- *Answers:* "stepping on each other", "two instruction manuals, and nothing forces them to agree".
- *Never:* "no conflicts". It doesn't catch semantic drift, and overlap warns rather than prevents.

## To a skeptic

**"I already keep a progress file and decision log in the repo."**
That's the right instinct, and it's what GitHost keeps for you, except that every entry is written by the action itself, credited, and can't drift from what happened. It works no matter which agent or session did the work.

**"Does it stop agents drifting from what we decided?"**
Not by itself. Nothing reads meaning for you. It keeps what was decided, by whom, and what changed since, where every agent and person can read it, and it tells agents when the rules change. Drift becomes visible instead of silent.

**"We're not on a new git host for this."**
Parity with GitHub is table stakes: `git`, `gh` and Octokit work as they are, and `git push --mirror` brings a repository (the footnote, not the pitch).

**"Does it run my agents?"**
Not today. Agents run wherever you run them and work in GitHost through git and the API. Runs in GitHost are coming.

**"Is 'fleet' just marketing?"**
It's the owner's word for many agents working over a long time (#98784). The page underneath speaks plainly: who did what, what was decided, what passed.

## Name in copy

The owner's line writes **GitHost**. Round 1's strategy wrote "githost" in lowercase, so whoever runs the identity should settle one form everywhere. The Git trademark question in name.md still applies to either.
