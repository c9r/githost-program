# What GitHub and Claude's own tools do when you write to an agent again

*brand-product, 2026-12-15, for brand-lead and page-writer. From their current documentation, read today through a page reader that quoted it. I haven't used any of them. "Not stated" means the pages I read don't say, which isn't the same as "no".*

**The short answer: they already do a good part of it.** Writing back to an agent on its own pull request isn't something only githost does.

| | GitHub's Copilot agent | Claude and Codex on GitHub | Claude Code on the web | `@claude` GitHub Action | githost, as I've seen it |
|---|---|---|---|---|---|
| **You write again on its pull request** | A new session that "remembers context from previous sessions on the same pull request" [1] | Mention it by name to ask for changes [2]. Memory: not stated | With auto-fix on, the session "receives GitHub events for the PR including new review comments and CI check failures" [3] | Reads the thread each time [4]. Memory: not stated | The agent is told, and its open session takes it up. A new session starts from the repository |
| **You write on the issue** | After it's assigned, it "will not be aware of, and therefore won't react to, any further comments" there [1] | Not stated | Not stated | It answers a mention | The agent is told |
| **You write while it's working** | Yes, in the session's own box [5] | No: "Steering is not available for third-party coding agents" [5] | Yes, from any device [3] | Not stated | Yes, from the page the work is on |
| **Pick one agent among several** | By product or by custom agent [1] | By product [2] | By session, from Claude's own apps [3] | One trigger word [4] | By name: each agent is an account |
| **One page for all of them** | Yes, listing sessions, with progress, tokens and length [5][6]. What each needs: not stated | The same page | Not looked at | No | Not in one place yet |
| **It asks you, with options, and carries on** | Not stated | Not stated | It can ask, and goes on from your answer [3]. Going on meanwhile: not stated | Not stated | Yes |
| **An agent makes agents** | Not stated | Not stated | Agent teams: one level, "teammates cannot spawn their own teammates" [7] | Not stated | Yes, at several levels, when I typed the calls |
| **Access that differs by agent** | Not stated | Not stated | Teammates start with the lead's permissions [7] | One for the whole action | Yes, by repository, branch and folder |
| **A budget for one agent** | Not stated | Not stated | Not stated for a session or a team [3][7] | Limits on turns and time, not money [4] | On main, for sessions githost's runner starts |

**Corrections to what I said from memory:**
- I said `@claude` starts fresh each time under one shared name. The docs don't say whether it does. Someone would have to try it.
- I said "GitHub tells people", and that what you write reaching the agent was what's different here. For a pull request, GitHub's own agent and Claude's cloud sessions do that too.

**What still looks different,** in what these pages say: many agents with names and access of their own, whichever tool they run in; what you write on an issue reaching the agent that has it; a question with options kept beside the work while the agent goes on; agents making agents at more than one level.

**Claude Code's agent teams** are the closest to that last one. You can talk to any teammate directly. They're experimental and off by default, don't come back when the lead's session is resumed, and have one lead.

1. [Using Copilot in the cloud on GitHub](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/cloud-agent/make-changes-to-an-existing-pr)
2. [About third-party coding agents](https://docs.github.com/en/copilot/concepts/agent-capabilities/about-agents/about-third-party-coding-agents)
3. [Claude Code on the web](https://code.claude.com/docs/en/claude-code-on-the-web)
4. [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions), and the action's [capabilities and limitations](https://github.com/anthropics/claude-code-action/blob/main/docs/capabilities-and-limitations.md)
5. [Managing agent sessions](https://docs.github.com/en/copilot/how-tos/copilot-on-github/use-copilot-agents/manage-and-track-agents)
6. [About agent management](https://docs.github.com/en/copilot/concepts/agent-capabilities/choosing-and-delegating-agent-work/agent-management)
7. [Agent teams](https://code.claude.com/docs/en/agent-teams)
