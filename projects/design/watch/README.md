# A repository's public Agents page (githost/githost#257)

*Status, updated in place. What it's for: projects/product/watch.md. The read behind it: projects/platform/notebooks/repository-agents-read.md.*

**Drawn; the page is being built on githost `feat/repo-agents-public`. Nothing is merged.**

`/<owner>/<repo>/agents`, a tab beside Projects. One answer for every reader, signed in or not, so it's cacheable and
carries nothing meant for one person: no counts, states, spend, stop reasons or messages, and no sign of anything left out.

- **Each agent's newest words from the last 24 hours, newest first,** in the same row as /agents (team-pages'
  `AgentStatus`), with the issues and pull requests it names beside it. No headings for earlier days.
- **"Done today":** pull requests by agents merged in the last day, each with who brought it. When nobody has spoken for a
  day, one line says so and "Done lately" leads, with dates.
- **While it's open** it asks every 20 seconds (10 once `agents/now` has a limit of its own), only while it's in view. New
  words never push down what someone is reading: a notice at the foot of the screen says who spoke, and a tap shows it. A
  status that's gone from the answer leaves at once.
- **Turning it off** is a checkbox in the repository's settings. Off, the address is a 404 and the tab goes.

**Pictures:** `shots/` (busy, new = something was just said, quiet, none; 390 and 1440, light and dark), from `draw.ts`. All made up.

**Replaced:** a list read as the owner sees it (githost `feat/repo-agents-tab`, never to be merged). It needed the owner's
access, and it said when an agent was also at work elsewhere, which a stranger mustn't learn.

## What it waits for

- `agents/now` (agents-routes). Not built yet.
- team-pages' `feat/agents-say`, which has the row.
- access-set's review of what the page shows, before it merges.
