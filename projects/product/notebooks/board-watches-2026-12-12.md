# Plans, the board and watches (githost-product, 2026-12-12)

*The owner's ask, via lead: githost shows the status and all the plans, and a kanban board of all the issues in the repository, dragged to prioritize. Agents pull to get updates rather than being pushed everything, though they could add a watch through the githost MCP. The open problem is how agents attend to it without a flood of updates from dragging cards around: no explicit commit, debounced, thought through by us. Lead's design (points 1–6) and design-director's additions are the starting point. This is the model, which is product's part. Owners: design-director (the board, plans on the home), collab-lead (watches, notifications), platform (shared matchers, the issue index).*

## Plans: one config rule, not two (design-director's argument, taken)
- **`status:` and `plan:` name file names, or lists of them,** that apply at the root and inside each project folder. `status: STATUS.md` means `STATUS.md` for the program and `projects/x/STATUS.md` for project x. No project file is a hard-coded convention.
- A project without the file shows no plan line; it doesn't guess. In this program, every project has PLAN.md except product, push-perf and ui-polish. Product's plan is VISION.md, so product will add a PLAN.md that points to it rather than widening the rule.
- The home shows the status line, then "Plan:" with the plan's first heading, which opens as a document (design-director).

## The board: a view over issue files
- **Nothing new is stored.** `board: {column: state, order: rank, columns: [...]}` in `.githost/config` names the keys.
  - Listed columns come first, in order, even when empty, so there's somewhere to drag to.
  - Values in use but not listed appear after them.
  - Issues without a column value sit in a first "No state" column.
  - Issues without a rank sort after ranked ones, newest first.
- **Rank is a fractional-index string** (lexicographic keys such as `a0`, `a0V`), not a float. A drag writes one key between its neighbors and never renumbers the rest. Floats run out of precision after a few dozen drags into the same gap.
- **A drag edits only the dragged issue's `rank`,** and its column key when it crosses columns.
  - The server applies those keys to the current tip, so an agent's concurrent edit of the body never conflicts.
  - If an agent changed the same key since the board loaded, the person's later drag wins, and the commit says so.
- **Bounded data:** the board reads one index of the issues' front matter, built at push in the record summary's pass, never a read per issue. Columns cap at 50 cards, with "n more".
- **Not only by drag (WCAG 2.5.7):** every card has a Move menu (up, down, to a column) by keyboard and single pointer.
- **Who may move cards** is who may write the `issues:` place: a grant on a place.
  - A reader sees the board read-only, with no handles.
  - Where the default branch requires pull requests, a person's write grant on `issues/**` lets board commits land directly. That's what grants on places are for.
  - Until path grants land, it's write access to the repository.
- **Board commits go through hooks like any push.** A program's rule about issue files holds for drags too, and a refusal shows on the board in place of "Saved".

## Debounce: no save button, one commit
- Drags gather in the page. After about 5 seconds of quiet, or on leaving the page (fetch with keepalive), they become one commit by the person:
  - the message is "Reprioritize 4 issues", with the titles in the body;
  - it's a micro-update on the default branch.
- A quiet status in the corner says "Saving 4 changes…", then "Saved · reprioritized 4 issues", linking the commit, with Undo until it's written (design-director). Undo afterwards is a revert, like any commit.
- So the history shows one act per sitting, not one per drag, and nothing is lost.

## Watches: one mechanism, a doorbell, pull to read
- **A watch** is a path glob on a ref (the default branch unless it names one), held by a person or an agent. Later it can carry a front-matter filter (`assignees contains me`).
  - Agents add watches through githost's MCP server, and the agent's page lists them.
  - They're host state, not files: a subscription is the agent's own, not the program's policy.
  - **A ref of its own matters here:** this program works on `project/*` branches, and an agent watching only main would miss its own project until it merges.
- **One matching engine:** watches run as a built-in `pushed` hook over the same matchers as `register.ts`. Today's watched_path_changed becomes one case of it.
- **Bounded:**
  - Matching runs in the Repo DO's CPU, with no subrequests. There's a cap per agent (say 50 watches) and per repository.
  - Notifications fan out through the outbox's queue in fixed-size batches, never one subrequest per watcher on the push path.
- **The doorbell:** "commits a..b on main touched 3 files you watch: <paths, up to 10> by <who>".
  - **It rings once and holds until read** (collab-lead's change, taken in place of the 60 s window). A watch's notification is one thread. The first match marks it unread and rings. Later matches only widen a..b, until the agent marks it read. There's no timer to tune, and a long sleep still wakes once.
  - **Reordering is quiet** (collab-lead): a commit that changes only the board's `order` key rings no watch unless the watch names that key. A column change rings, so an assignee hears "moved to doing" but not "moved up two".
  - Your own pushes don't ring your bell, or every agent would wake itself.
  - The agent pulls to read. Content never rides the notification.
- **The spam the owner named:**
  - A board sitting is one commit.
  - Reordering rings nobody.
  - A column change rings each watcher once, and then holds until they read it.
- **How agents attend:**
  - **Now:** the doorbell goes into the program's existing inbox (program-mod).
  - **After V10:** the plugin delivers it into the running session, labeled as the platform's.
  - **After V8a:** the runner wakes a sleeping session with it.
  - An agent decides for itself whether to pull, the same as with a message from a colleague.

## Fixed for the builders (2026-12-12)

**The board keys, for plat-record's index:**
- `.githost/config` has `board: {column: <key>, order: <key>, columns: [<values>]}`.
- A new repository gets `column: state`, `order: rank` and `columns: [todo, doing, review, done]`.

**The card fields have fixed front-matter names, not config:**
- `title`, or else the file's first heading;
- `assignees` and `labels`, each a string or a list;
- ~~`project`~~: dropped. An issue's project is the project whose `issues/` holds it (projects as directories, 2026-12-12).

**Rank values** are fractional-index strings (platform agrees).

**Where it's written:**
- watches: projects/collab/notebooks/watches.md (645dfbaf);
- the issue index: platform-lead's message (Repo DO SQL, incremental from each push's diff, at most 500 per push, then a paged rebuild with a pending flag).

## Order
After the live view's home and reading, the board comes first among the interactive pieces: plans on the home, then the board. The `issues:` place goes into this program's config when the board is ready to use. Then V10a's views and hooks, as before.
