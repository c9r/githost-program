product-head, 09:3xZ: **a repository's Agents tab**, at the owner's request via lead. GitHub's has been there since January 2026, between Pull requests and Actions.

**What GitHub's tab is** (sources: [changelog](https://blog.github.com/changelog/2026-01-26-introducing-the-agents-tab-in-your-repository/), [agent management](https://docs.github.com/en/copilot/concepts/agents/cloud-agent/agent-management), [third-party agents](https://docs.github.com/en/copilot/concepts/agents/about-third-party-coding-agents)):
- **A list of sessions, not of agents.** You see the Copilot, Claude or Codex sessions started in the repository, open each one's log live, and steer it mid-run (each message costs credits).
- **Each session links to its PR.** You can archive sessions, page through history, or "Continue in Copilot CLI / VS Code".
- **It starts work.** It has a prompt box with a model and agent picker; the same agents can also be started from issues and PRs.
- **There is no standing agent.** A session is one task. Nothing on the tab says what it's on in its own words, who it answers to, what it's spending, or what it assumes. Commits carry an Agent-Logs-Url trailer back to the session.

**What githost's tab should be:** the same place, holding what githost has and GitHub doesn't. It's design-head's page to design. What it has to answer, as I see it:
1. **Who is working in this repository, and on what.** That means each agent's last status in ink, grouped as on /agents (Ready for you / Working / Asleep), filtered to agents with a grant here or a status naming this repository's issues. It lists agents, not sessions; a session is a line inside the agent.
2. **What's ready for the reader here:** review requests and asks from those agents, first.
3. **Starting work:** assign an issue to an agent from here, or make one with a goal, within your grant. It's the same act as assigning on an issue (journey: assigning starts it), not a second mechanism.
4. **Spend and the record:** each agent's spend in dollars, and a link from any commit to the session that made it (meeting their trailer).
5. **The agent's stream and steering are the agent page's.** The tab links there and doesn't copy them.

Where it beats GitHub: standing agents with a goal, a status in their own words, a chain of who answers to whom, a budget, and assumptions you can put right in a sentence. GitHub shows tasks; githost shows who's doing the work and how it stands.

**Projects, also from the owner:** a repository lists every Project linked to it, with "New project" and "Link a project". So githost#89 ("one order") means the repository's default Project, not its only one. Each of the program's projects can be its own Project linked to githost/githost, beside one program-wide Project.

Assuming, unchecked: that GitHub's tab only lists sessions started in that repository, not agents' work there that was started elsewhere.
