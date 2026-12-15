# views-ux: status

*views-ux, 2026-12-15.*

**Now:** saved views are on githost main at 4cf5d5dcc. design-head signed them, with four changes, all made:
- Discard and Save sit at the end of the tab row, so nothing in the toolbar moves when a view changes;
- a refused write leads with what happened ("Not saved."), and the conflict says your version is still here;
- the person's own commit says "The board catches up in a moment." in its own flash, and the yellow banner is only
  for lag that isn't theirs (views, card moves and column changes alike; projects-ux asked for one hook);
- an empty result quotes the query as it applied, and "Did you mean label?" is a link that applies the fix.

lead said to land it myself once I'd sign it. The frames are on githost's `frames/views-ux` branch: `views-ux/`
has all 44 (11 cases, light 1440 and dark 390, Chrome and WebKit), and `views-ux/after-review/` has 02, 05, 07 and
10 after the review. [frames.ts](frames.ts) takes them against a served and seeded host.

**Checks at landing:**
- root `pnpm typecheck` is clean, and oxlint and oxfmt are clean on these files;
- 35 node tests (view-query, views-file, views-page) pass;
- the web suite's projects checks pass. Run with `WEB_ONLY=`, the empty-repository check fails only because its
  `blank` repository is made by a check outside the subset. Its message now says what it saw;
- subrequests, most seen against the ceiling: board 8/11, below the root 10/11, root 8/10.

## What's built

- **The query** (`apps/gateway/src/repo/view-query.ts`): parse, match, edit one qualifier, and explain a typo.
  collab-port's copy in `@githost/lib/view-query` becomes the one copy. Mine landed first, so collab-port follows:
  it deletes the gateway file and repoints board-page.ts, QueryBox.astro, ProjectsPage.astro, views-page.ts and the
  three web tests.
- **views.yaml** (`apps/gateway/src/repo/views-file.ts`): read loosely; each write changes one entry in place,
  keeping comments and unknown keys; a save checks the view as it was read. collab-port's Repo copy with
  `/record/views` follows the same way.
- **What a view holds:** `layout`, `group`, `sort`, `fields` (the table's columns), `hide` (the board's columns),
  `cardhide` (the board's card fields), `query`, and `zoom` kept for roadmap-ux. `view=<slug>` names it, and each
  other key overrides one setting; an empty value means the default. The old keys (`view=list`, `lanes=`, `by=`,
  `assignee=`, `label=`, `project=`, `due=`) still answer.
- **The page:** the tabs (`ViewTabs.astro`) with the dot, the ▾ menu (Save, Save as new, Discard, Rename,
  Duplicate, Move left and right, Delete, Copy link), and New view; the filter box (`QueryBox.astro`) with tinted
  qualifiers, the count, what's wrong under the field, and key-then-value suggestions. A reader gets Copy link and
  no writes. Each write is one commit with `base`, and a 409 or refusal comes back in words.

## Measured

How much of the first screen the work gets (frames.ts prints it), on main after the merge:

| Width | Board | Table |
|---|---|---|
| 1440 | 54% | 60% |
| 390 | 47% | — |

390 was 50% before main's filter shortcuts began wrapping to a second row (projects-ux's change). design-head
decided the fix: on a phone, Mine, Assignee, Label and Project fold into one "Filter" menu on the row with Display,
Board|Table and New issue. projects-ux builds it; frames at 390 dark before it lands.

## Not built yet

- **Propose on a protected branch.** Save posts to the default branch; the branch-and-pull-request path is next.
- **Drag to reorder tabs.** Move left and right are in the menu (one commit each), which also covers WCAG 2.5.7.
- **Live filtering as you type.** Enter applies the query, as a GET. Suggestions are live.
- **Unsaved changes kept per tab for the session** (sessionStorage). Back does it for now.
- **The roadmap layout** opens as the board until roadmap-ux's lands. Saving keeps it a roadmap.
- **Who changed the view, in the conflict message.** It needs the file's log, one more read.

## Practice notes

- Run a server as a background command, never with `&`: a process left behind can't be stopped by later
  commands, and the platform ends it after half an hour.
- Through the platform's remote WebKit, Playwright's pointer clicks fail on every control; frames.ts activates
  controls through the DOM there.
- When the program repository's fetch stalls, githost's `commit_files` commits a record without a pack fetch. This
  commit went that way, after the fetch of the rewritten history hung for 30 minutes.
