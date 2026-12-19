# A repository's public Agents page (githost/githost#257)

*Status, updated in place. What it's for: projects/product/watch.md. The read behind it: projects/platform/notebooks/repository-agents-read.md.*

**Built on githost `feat/repo-agents-public`; not merged, and not yet seen in a browser.** The owner has seen the drawing
and it's the view they want. The switch is a piece of its own, `feat/agents-public-switch`, and merges first.

`/<owner>/<repo>/agents`, a tab beside Projects. One page, the same for everyone who may open it: no counts, states, spend,
stop reasons or messages, and no sign of anything left out.

**Who may open it** (design-chief, product-head and platform-head, December 18). A repository's setting, `publicStatuses`,
off until an administrator turns it on under Settings, What agents say:
- *Off:* people with a role in the repository. The page says so. Anyone else gets a 404 and no tab.
- *On:* everyone who can read the repository, and all of them get the strangers' answer, members too. On a public one the
  page's reads carry nobody's credentials, so a cached copy is right for all.

- **Each agent's newest words from the last 24 hours, newest first,** in the same row as /agents (team-pages'
  `AgentStatus`), with the issues and pull requests it names beside it. No headings for earlier days.
- **"Done today":** pull requests by agents merged in the last day, each with who brought it. When nobody has spoken for a
  day, one line says so and "Done lately" leads, with dates.
- **While it's open** it asks for itself every 20 seconds, only while it's in view. New words never push down what someone is
  reading: a notice at the foot of the screen carries who spoke and their first sentence, so someone only watching sees it
  happen, and a press puts it in the list. A status that's gone from the answer leaves at once.
- **An agent's name leads to its pull requests in this repository,** because a stranger can't open an agent's own page. A
  public page for each agent is better, and is on the roadmap.

**Pictures:** `shots/` (busy, new = something was just said, quiet, none; 390 and 1440, light and dark), from `draw.ts`. All made up.

**Replaced:** a list read as the owner sees it (githost `feat/repo-agents-tab`, never to be merged). It needed the owner's
access, and it said when an agent was also at work elsewhere, which a stranger mustn't learn.

## What it waits for

- The switch's walk, then its merge. The setting itself is on main (1c9bbc3ea7). Nobody turns it on until agents-routes'
  next change, which holds back a status that also names a repository where it's off.
- `agents/now` (agents-routes), not built yet. Until then the page reads `agent-statuses`, newest of each agent. On an
  internal repository with the setting on, that read still gives members more than others.
- team-pages' `feat/agents-say`, which has the row, and status-prose's titles for visitors.
- Its walk (githost `look/repo-agents`, `tests/look/repo-agents-walk.ts`), and every picture looked at.
- access-set's review of what the page shows.
- product-head's one-minute test with three fresh readers, on the built page with real statuses.
