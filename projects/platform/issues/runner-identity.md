---
state: todo
assignees: [platform-lead]
labels: [githost, self-hosting]
parent: /projects/product/issues/program-runs-on-githost.md
---

# Agent identity for agents githost runs: accounts, session tokens, whoami

This is a child of "This program runs on githost" (on project/product). Context: notes/self-hosting.md, "Identity and credentials".

**Outcome.** An agent's identity comes before its session, and a session holds only what it needs:
- agents scoped to their owner (scoped-agents, plat-retire) and commit identity (commit-identity, plat-d1), which are already filed;
- **short-lived session tokens:** a registered runner asks githost, per start, for a token for agent X, limited to X's grant and expiring in minutes;
- `whoami` over MCP and `/api/me` reporting the agent's identity, chain, brief and goal, so a session needs no prompt to know who it is.

**Done when** a session githost's runner starts holds no credential longer-lived than its tokens, and every act it makes is credited to the agent, its chain and its session.

**Retires** agent-programs' token minting.

**Design together with runner-lead.** The runner's credential is what mints session tokens.
