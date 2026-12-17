# The agent tree, built (tree-view, 2026-12-17)

AgentTreeList (githost `apps/web/src/components/AgentTreeList.astro`) draws the prototype at `../mock/agent-tree.html` as revised in 0bea404f6 (24px a level, guides at 70% of `--fg-subtle`, figures quieter than names). It serves /agents/tree and /agents' team section. It takes team-pages' `TeamNode` from `lib/account/team.ts`, with props `nodes`, `owner`, `landed` (a map from agent id to count), `full` and `top`. TeamTree is gone.

## Shots

Taken on a local `pnpm demo:team` (org harbor, 24 agents in the tree, depth 4, times spread over the day), signed in as mara, through the CDP screencast:

- `tree-{1440,390}-{dark,light}.png`: /agents/tree?org=harbor
- `agents-{1440,390}-{dark,light}.png`: /agents?org=harbor, with the tree in the sidebar

## Decisions beyond the prototype

- **Marks for every state.** running: filled. starting: filled, with "starting". asleep: ring, "idle". stopping: ring, "stopping". No session: ring, "not running". exhausted, unheard and stopped: red square, with "budget spent", "hasn't heard you" or "stopped". Revoked: a gray hollow square, "revoked", with the name muted. A working row also says "working" to screen readers, and spend reads "spent $N".
- **The mark sits on the first line,** not centered on the row, so a long name that wraps keeps its mark and elbow joined (the prototype's `align-items: center` would drift).
- **The narrow switch is at 18rem of the list's own content width,** not 22rem. The prototype's query measured the padded panel, so at 390 its figures stayed in the right column. Measured on the list, 22rem put them under the row at 390 and in /agents' 350px sidebar, which made every row a line taller for no gain. 18rem keeps the prototype's behavior at 390 and in the sidebar, and still moves the figures under on a 320px phone.
- **What's wrong is said once.** The state word says it ("hasn't heard you", "budget spent"), and the words are the agent's own. A red sentence leads them only where no word covers the cause (the person it worked for left, or momentWrong's texts). This follows lead's look at 1f741bb83. The words live in `look()` until team-pages and agent-page settle a shared place for state words.
- **`full` (the /agents/tree page)** shows the words whole and adds when they were said and the issue they name. The sidebar clamps them to two lines.
- **"Show the N agents it started"** is drawn as a last branch under an agent whose agents the page doesn't hold, so the guide leads to it.
- **Empty slots stay empty.** /agents/tree has no landed counts yet (it passes none), so only spend shows there. On /agents, landed comes from team-pages' map.

## Open

- Statuses carry their issue as text, "(harbor/host#1)", so the page can't link it until status-prose gives the reference structure.
- `$0.00` shows for an agent with no spend. The prototype's "$0" reads better; that's `usdDown`'s format, which other pages share.
