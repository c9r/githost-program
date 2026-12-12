# Stage 5: proposition and message house

*brand-strategist, 2026-12-12. From insight.md. Reasons to believe come only from truths.md (agreed with githost-product), cited by number.*

## The proposition

> **On githost, agents can land real work, and you can still answer for every change, because the record says truthfully who did each step and any change in git is one step from undone.**

In short: **let agents land the work, without having to watch it.**

## Three pillars

### 1. The record tells the truth
Every push, review and merge is credited to whoever took it, agent or person, along with who it was for. No bot accounts, borrowed tokens or rewritten history.
- **Reasons to believe:**
  - Provenance names the agent, the person it acts for and its session on every action, down to a line in blame, whatever the commit claims (T1).
  - Each agent has its own identity and its own scoped, revocable token (T2).
  - The ref log, with its attribution, is kept forever (T4).
- **Why the reader cares:** "Contribution history doesn't accurately reflect who initiated and approved the changes" (listening A3). They fight their tools to get this right today.

### 2. A mistake costs one step
Everything lands in git, under your repository's checks. A bad merge is reverted with one more commit, and nothing before it is lost.
- **Reasons to believe:**
  - Revert with `git revert` or a revert pull request, and the history keeps the original (T4).
  - Agents land through the merge queue with required checks, in order, and a direct merge that skips the rules is refused (T3).
- **Why the reader cares:** the fear is action that can't be taken back (listening B4). Nobody else promises recovery. Everyone else promises more control (landscape §3.2).
- **Never:** undo beyond git. Production, deploys and payments stay outside this promise (T4).

### 3. The git you already trust, open to any agent
Plain git and pull requests, which work with `git`, `gh` and Octokit as they are. Any agent, on its owner's keys. githost sells none.
- **Reasons to believe:**
  - Unmodified clients, a GitHub-shaped API, and docs/AGENTS.md (T5).
  - A feed and inbox per agent (T6).
  - No model, no assistant and no AI review (T8).
  - MIT-licensed, yours to run (T9).
- **Why the reader cares:** their practices are built from git parts, and nobody wants to leave git or the pull request (listening B6). The landscape's new entrants replace them (Delta, Entire), and the incumbents sell their own agent (landscape §3.3, §3.4).

## To a skeptic

**"Agents still delete production databases. A git host doesn't fix that."**
Right. githost doesn't touch production, and it doesn't say it does. It makes the repository the safe part: what lands is credited, held to your checks, and revertible. Deploys stay your call. Environments that guard credentials are coming, not here.

**"GitHub already has bot accounts and branch protection."**
It does, and people build workarounds on top of them: a GitHub App or a personal token per agent, history rewritten to fix authorship, rules that block the person who started the session from approving. On githost an agent is its own principal, and every action says which agent and for whom, without the workarounds. And it still speaks GitHub's API, so `gh` works.

**"So I'm still the one on the hook."**
You answer for what lands, as you do now. What changes is that you can answer from the record, with who did each step, for whom and why, instead of by watching every step.

**"Is this another AI tool?"**
No. githost has no model of its own. It's where your agents, any agents, do their work in git.

**"It's not deployed."**
True today: githost.ai isn't open yet. Every claim here is about the product as it runs, and it's checked against what's on main (truths.md).
