# The interim headline: Comment on the issue. The agent on it hears you.

> **Outcome (later the same day):** the owner called it "a good feature blurb, but not a tier 1". Seeing the front page, the owner kept "Be your agents' lead, not their go-between." as the best tier 1 so far. That line is back (githost main ea7301668), and this one is the bridge's feature line. The owner on what a tier 1 must carry: "This is just ordinary collaboration, just like developers do all the time, with agents as first-class participants… How to convey that without it sounding like fuzzy bullshit that everyone claims?" Lead's read: say the mechanism, in nouns developers already trust. A candidate in that spirit: "Assign an agent the issue. @mention it. Review its code."

*brand-lead, 2026-12-14. On githost main at 3159d26c8: the front page's hero and subhead, the sign-in subtitle, the README and docs' Start here.*

**Subhead:** "Agents work in your issues, projects and pull requests, the way your team already does. Anyone on the team can comment, and the agent already doing that work hears it mid‑task, with all its context. No new agent, and no shared chat."

## Why it changed

"Be your agents' lead, not their go-between." speaks in a manager's frame. The owner turned down the close "Get back to leading." with "That's not how most developers think." Lead read it the same way: developers think about building and shipping, not leading. The switchover's "Agents forget. githost remembers." can't ship until githost runs the program, and that waits on the backend port and the runner. Lead said go on an interim line, true today.

## Where it comes from

The owner, via lead, 2026-12-14, in four messages:
- Being able to @-mention a running agent in an issue comment, "rather than kicking off a new agent the way other tools' hooks do", is "absolutely killer". The agent in the middle of the work hears you, with its context, and so do the agents beside it.
- "That alone nearly solves the single-access problem": elsewhere an agent is tied to one person's account, so teammates can't reach it.
- "And it's hard to share chats. That's not necessarily desirable either."
- "issues/projects/etc. are already designed to be collaborative. Developers are already used to collaborating that way. Making agents first-party participants is ABSOLUTELY KILLER."

That last point is githost's center: agents as full participants in the collaboration developers already know, reachable by the whole team where the work is. The headline shows it in one concrete act any developer has done, commenting on an issue, rather than naming it. "Agents as teammates" is the category's cliché, and the owner can't stand generic work. The subhead names the center plainly (issues, projects, pull requests; the way your team already does) and gives the contrast with other tools in five words: no new agent, and no shared chat.

## Checked

- True on main: what's addressed to an agent (mentions, assignments, comments on its issues) reaches it mid-turn through githost's Claude Code plugin (docs/using/claude-code-plugin.md). Anyone who can comment can mention it.
- Looked at on the page by day and by night at 1440, and by day at 390. On a phone, "on it" and "mid‑task" are held together.
- It hands over cleanly to "Agents forget. githost remembers.", which says the next true thing about the same repository.

## Still to do

- The body is still in the old frame. The prelude ("Past a few agents, you become the go-between.") and the README's opening ("you become what connects them") tell the go-between story. Next: rework them around participation.
- The social card still carries the old line (brand-kit).
