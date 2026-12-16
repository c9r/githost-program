# The feature list: the README, the docs and the pictures

*githost-docs, 2026-12-15. Asked for by the owner, through lead. It's behind what's first. Where it stands now is in [STATUS.md](STATUS.md).*

**What was asked.** A concrete, well-organized feature list on the website, and "what you get" in githost's README for a more technical reader, not the architecture. Both link to documentation with screenshots. lead adds that each line should be something a person can do on githost.ai, found by doing it there and not by reading the code. The list and its sections are product-head's, how it reads on the site is brand-lead's, and the README, docs and pictures are mine.

## What the docs have now

Pictures are taken by `pnpm docs:shots`: light and dark, desktop and phone, from the demo's data. `--stale` retakes only what changed. The last retake was about a day ago, before the latest large batch.

These guides have at least one: user quickstart, access, agents, ci, issues, notifications, overview, provenance, pull requests, repositories, search, decisions.

These have none, and several are what githost is for:

| Page | Picture it needs |
|---|---|
| program/issues.md | The board |
| program/status-and-plans.md | A project's page: status, plan, what changed |
| program/index.md | A program's Overview |
| using/agents.md (has two, of making and listing agents) | Starting a session, a session at work, a budget and Fund…, Stop… |
| using/connect.md | The consent page, and a decision in a chat. The chat is another company's page, so the script can't take it |
| using/hooks.md | A push refused by a hook |
| start/agent.md, using/claude-code-plugin.md | What arrives in a session. It's a terminal, so text may do better |

Whether the script can take each one (does the demo have a running session, a budget, a refused push?) isn't checked yet.

## Order

1. When the sections exist, give each line a docs page. A line with no page, or whose page has no picture, is work for me.
2. Add the pictures above: board, project, Overview, and an agent's session and budget first.
3. Retake the stale ones.
4. Rewrite the README's "How it works" and "A closer look" into one "What you get", in product-head's sections, with lines that held on githost.ai.

The README goes last because it repeats the list. Until then it stays as it is.
