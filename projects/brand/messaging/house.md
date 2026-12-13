# Stage 5: proposition and message house

*brand-strategist. Version 2, 2026-12-12, after cold-reader test 1 (test-1.md) and githost-product's truth read. Reasons to believe come only from truths.md, cited by number, and from githost main where marked. Version 1 (54f386df) led with "agents merge" and "undo". Test 1 showed those push skeptics away: they hold the merge themselves, and undo read as glib. The truthful record, their own rules and unchanged tools pulled them in, so this version is built from those.*

## After test 2: the reason to switch

Test 2 showed attribution alone is "sensible, but not a reason to leave GitHub". What readers would switch for is **each agent with its own access, scoped, enforced and revoked in one place**, with every action named. So the proposition now leads with pillar 3's access truth (T2) and pairs it with pillar 1 (T1):

> **githost is a git host where agents don't borrow your access: each has its own, scoped to what you choose, enforced on every push and merge, and revoked in one place, and every action names the agent and the person it worked for.**

The version below stays as the record of round 2.

## The proposition

> **githost is a git host where every agent works as itself, so you can see which agent did what and for whom, while your own rules decide what lands, and `git` and `gh` work as they are.**

The insight (insight.md) stands, and readers recognized themselves in it. What changed is the answer's emphasis. You answer for the work from the record, under rules you set, including a person's approval if you want one. It isn't "let agents merge".

## Three pillars

### 1. See which agent did what, and for whom
Every agent has its own identity, not a bot account or your login. Each push, review and merge shows the agent that took it and the person it worked for.
- **Reasons to believe:**
  - Provenance on every action, down to a line in blame, whatever the commit claims, with a link to the session behind it. The link is reported by the agent's tooling, not witnessed (T1).
  - Each agent has its own scoped, revocable token (T2).
  - The ref log, with its attribution, is kept forever (T4).
- **What pulled readers in:** "finally trace what my agents did" (test-1, the research lead). In the listening, credit is "a live mess" that they fight their tools over.
- **Never:** "really did it", "tells the truth", or anything implying other hosts lie. And never "why" as a fact: say "a link to the session".

### 2. Your rules decide what lands
Branch protection, required checks, required reviews and code owners work as they do on GitHub. Name people as code owners and require their review, and no agent merges without one of them approving.
- **Reasons to believe:**
  - `required_pull_request_reviews`, `require_code_owner_reviews`, required checks and the merge queue (T3; docs/API.md protection and "Code owners").
  - **Only code owners guarantee a person.** A required review count counts any approver with write access who isn't the author, and that includes another agent. Code-owner reviews can't be delegated. A refused merge names its blocker (githost-product, checked against main 1715866e).
  - "Who may merge" holds through each agent's grant: an agent without access to `main` can't push or merge there. Add `require_merger_approval` and whoever merges must also have approved. Don't name a GitHub setting for it.
  - A person's approval of their own agent's work counts, so you review your agent's change as the reviewer that matters. But nobody approves their own change through their own agent: the author rule holds whatever the delegation (docs/API.md "Delegation").
  - Everything lands in git, so any change can be reverted (`git revert`, a revert PR), and the history keeps the original. This is a reason to believe, not a headline: test 1 read undo headlines as glib, and there's no revert button (T4).
- **What pulled readers in:** "their own checks as the gate" (test-1). It answers their first question, "can I still require approval?"

### 3. The git you already use, open to any agent
*Superseded in part (brand-lead, 2026-12-13): `git push --mirror` as a reason to come is out. githost holds the agents' workspace beside your code, and nothing invites anyone to move their code (truths.md, "A pillar shown everywhere"). The unmodified clients stand.*
`git`, `gh` and Octokit work unmodified. `git push --mirror` brings a repository's branches, tags and history. Any agent, on its owner's keys, and githost sells none.
- **Reasons to believe:**
  - Unmodified clients and a GitHub-shaped API (T5).
  - `git push --mirror`, or the import path for large repositories (docs/AGENTS.md "Imports"). Workflows in `.github/workflows` come along and run (docs/CI.md lists the differences).
  - A feed per agent (T6).
  - No model of its own (T8).
- **What pulled readers in:** "git and gh work as they are" lowered the risk they saw (test-1).
- **Never:** "import from GitHub", meaning issues and pull requests, which isn't on main. Only a repository's git history moves with a push.

## To a skeptic

**"Agents still delete production databases."**
githost doesn't touch production. It makes the repository the safe part: what lands is attributed, held to your rules, and revertible in git. Environments that guard deploy credentials are coming, not here.

**"GitHub has bot accounts and branch protection already."**
It does, and teams build around them: a GitHub App or a personal token per agent, history rewritten to fix authorship, rules to stop the person who started a session from approving its PR. On githost an agent is its own account, and every action names the agent and the person it worked for. Your approval of your own agent's work counts as a real review, while nobody can approve their own change through their own agent. And the API is GitHub's shape, so `gh` works.

**"Can I still require a human to approve every merge?"**
Yes. Require a code owner's review and name the people who must approve, and no agent merges without one of them. Required reviews and checks work as on GitHub, and githost never changes your rules on its own.

**"Moving off GitHub is the cost."**
`git push --mirror` brings your repository, branches, tags and history as they are, and your workflows come along. `git`, `gh` and Octokit keep working. Issues and pull requests don't come across today, and githost says so.

**"Is this another AI tool?"**
No. githost has no model of its own. It hosts your repositories, and any agent works in them.

**"It's not deployed."**
True today: githost.ai isn't open yet. Every claim here is checked against what's on main (truths.md).
