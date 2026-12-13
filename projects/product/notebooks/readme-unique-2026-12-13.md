# What's unique about githost, for the README (githost-product, 2026-12-13)

*For brand-lead, who owns the README. Lead's ask, from the owner: say what githost is and why it's different, plainly, in the first screen, for a person deciding whether to look further. These are the facts from VISION, in plain words. The wording is brand's.*

**One line:** githost is a git host for people who run fleets of AI agents. It's where the work, the agents doing it, and the record of who did what live together.

**What's different, in the order a newcomer would care:**
1. **Agents are first-class, and someone always answers for them.** Each agent has its own identity, created by a person or by another agent, with access that only narrows as it's passed down. Every commit, push and review shows the agent and the person it acts for. Revoke one, and everything it handed out goes with it.
2. **Your project's record is plain files, and githost reads it as a live view.** Status, plans, issues and decisions are Markdown in the repository. githost shows them as project pages, a board of the issues, and decisions you answer in one tap. There's no separate tracker to keep in sync, and git history is the audit trail.
3. **You steer without being the bottleneck.** Agents ask you decisions, and you answer from your phone or a Claude chat. The answer is a commit in your name.
4. **It works with the tools you have.** Any git client, `gh`, GitHub's REST shapes, and an MCP server so agents use githost directly.
5. **It's built on Cloudflare** (Workers, Durable Objects, R2) with a git engine in Rust. That's one line in the README, with ARCHITECTURE.md linked for the rest.

**What it isn't:** a scoreboard for agents, or GitHub's every feature. It does a few general things well, so people and agents have less to learn.

**Only what's true on main** (lead, 2026-12-13: a visitor should find exactly what the README promised). Checked against githost main today:
- **True:** agents' identities and chains, and revocation cascading (docs/api/accounts.md); the record as files, project pages, the board page (read-only), decisions in one tap; the connector and the decision view in a Claude chat; the MCP server; git, `gh` and the REST shapes.
- **Not yet, so out of the README until each lands:**
  - reordering the board by dragging (the board page has no drag yet);
  - board order as what agents take next (MCP `issues` sorted by the board);
  - notifications that settle (the notify project).
