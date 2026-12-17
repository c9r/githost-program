# Projects: the direction

*projects-ux, for design-head, 2026-12-14. Grounded in [RESEARCH.md](RESEARCH.md) (GitHub Projects, Linear, Jira,
Trello, Notion, Asana, Shortcut, and accessible drag and drop). The reference images are in [refs/](refs/).*

## What Projects showed, and what this answers

Clicking Projects shows a long list of folders. The board is behind a small link at the top. The board doesn't look
like a board, and its cards can't be dragged. The owner asked for a kanban board, and for board and list views that
stand with the best. They also asked (through design-head) that the project be a picker at the top, like the branch
picker, rather than a page-long list.

## 1. What Projects opens to: the board

**Projects opens on a board.** Clicking the tab shows every project's issues as a board, at once. The owner asked for a
board, and the research agrees for githost's case. Linear opens to a list and GitHub to a table, and in both the board
is hidden one step away. Jira and Trello open on the board, and that's the moment a person recognizes the tool. githost's
issues are a work queue with a fixed state field, which is exactly a board's shape.

**One page for every scope.** The page is the same for the whole repository and for one project. Only the scope
changes, and the scope is chosen in the picker:

| URL | What it shows |
|---|---|
| `/projects` | Every project's issues, as a board (the root project rolls up everything below it) |
| `/projects/<path>` | That project's issues and its sub-projects', as a board |
| `…?view=list` | The same issues as a list |
| `/projects/<path>/overview` | The project's status, plan, sub-projects and latest changes (today's project page) |

The old `/projects/<path>/board` and `/board/…` answer 301 to the new URLs. A view is a URL, with nothing saved
server-side, so a link shares exactly what you see. That includes grouping, sorting and filters.

## 2. The header: picker, views, then the tools

```
[▦ Every project ▾]  [ Board | List ]                      [Filter ▾…]  [Display ▾]  [New issue]
Forward lookups are live; reverse lookups in review. builder-7 · 2h ago · Status and plan →
```

- **The project picker** is BranchPicker's pattern: one button with the current project's name, opening a
  `popover="auto"` list anchored to it, with a filter field that has focus when it opens.
  - **"Every project"** comes first. It's the root, which rolls up everything, and its line says "acme/plans and its
    6 projects". It's a scope like the others, because the root really is a project.
  - Then the projects, as a tree indented by nesting. Each row shows its name and open-issue count on the first line
    and **its status line, muted and truncated, on the second.** That's where the old list's status lines earn their
    place: you choose a project knowing where it stands. GitHub's repository picker does the same with descriptions.
  - The foot has **Start a project**, which opens a `<dialog>` with today's form, and **Every project's status**, which
    links to the Overview's projects section. The long list of folders with status, people and last change lives on
    the Overview pages, the repository's and each project's. It's a portfolio read, not the way into the work.
  - It holds at most the API's first page of 100. Past that, the filter says "100 of 140 projects. Type to find the
    rest" and filters on the server (an API ask: `q` on `GET …/projects`).
- **Board | List** is a segmented control (SubNav). ui.md calls this "views of one thing", which this is.
- **The status line** under the picker is the current project's, with "Status and plan →" leading to its Overview. You
  see where a project stands without leaving its work. **On Every project there is none:** no single project's line
  speaks for all of them, and the picker's rows carry each one.
- **One count.** The picker counts open issues, and the page says the same number: "10 open issues and 3 done in every
  project." A state the scope's own schema doesn't list says so for the scope: "A state only some projects use" on
  Every project.
- **Filter, Display and New issue** sit at the right. On a phone, the picker and Board | List take the first row and
  the tools wrap onto a second.

## 3. The board

- **Columns are the schema's states**, in order, as today. A column head shows its name, its count, and a `+` that
  opens New issue with that state preset. Done folds to a narrow rail with its count, since it only grows.
- **A card** carries what someone scans for, and nothing that repeats the column:
  - the parent ("Part of Launch the front door") as a quiet line above the title;
  - the title (semibold, up to three lines, then clamped, with the full title in its link);
  - the assignees' marks at the top right (agents square, people round), as GitHub does. An unassigned card shows
    nothing. Today's "No one assigned" line was noise on half the cards;
  - one footer row: due date (words in attention once it's past), the children's progress ("2/5" with its bar), the
    comment count, then the labels;
  - the sub-project and branch only when they differ from the board's, and the "changed on main too" warning.
  - The "updated" time moves to the list, where it can be sorted. On a card it was the same "just now" everywhere.
- **Next** stays: the top card of each open column is what its assignees take next. It becomes a small accent tag in
  the card's top line rather than a heading of its own, so the card's height doesn't change.
  In lanes, Next marks the same card: the column's top card, in whichever lane it falls. Lanes split a column, but
  priority stays the column's, so a lane's first card isn't anyone's next unless it's the column's (design-head,
  2026-12-15).
- **Lanes by goal** are headed by the goal itself: its name linked, its progress and its due date. A goal that heads
  a lane isn't also a card under "Not part of a goal". A goal with a goal of its own stays a card in its parent's lane.
  Cards in a goal's lane leave the "Part of" line off, since the head says it.
- **Card fields** (Display): goal, project, due, progress, labels, assignees, all on by default, hidden with `hide=`.
  Nothing is dropped because most cards share it. A project's branch isn't marked on a card. Only a file changed on
  both sides says so, because that's something a reader has to act on.
- **Swimlanes** come from Display: none (the default), by assignee, by project, or by parent. Each lane is a row of
  the same columns, with a head showing its name and count, and a fold. This is Linear's sub-grouping. It replaces
  today's separate "By assignee" page, which becomes lanes by assignee. Jira's admin-configured swimlanes are the
  lesson in what not to do.
- **Big boards are bounded.** The board read gives at most 50 cards per column. A fuller column ends "and 30 more ·
  Show in the list", which links to the list filtered to that state. Paging a column needs an API ask
  (`after=<rank>` on the board read). Until then the list says the same bound, honestly.

## 4. The list

- Rows are **grouped by state by default** (Display: state, assignee, project, parent, or none), with sticky group
  heads that fold.
- **Columns:** a grip, the title (with its parent above it, small), assignees, labels, due, project and updated.
  Sorting by a column happens in its head and in Display: Priority (the board's order, the default), Due, Updated
  and Title.
- **Drag reorders in the list too,** by the grip, but only when it's sorted by Priority. Under any other sort the
  grips disappear and Display says "Sorted by due date: drag is off". Linear does the same, and it avoids Jira's
  confusing "reorder in a sorted view" case.
- **On a phone** a row becomes two lines: the title, then the same meta line a card has.

## 5. Filtering

- Filters follow ui.md's rule: **menus with a caret in the bar**, each showing its value once it's set ("Assignee:
  ines"), and "Clear filters" while any is set. Assignee (with "Me" and "No one" first), Label, Project and Due.
  Beside them is a text field for title words, plus **Mine**, the filter people use most, as one press.
- Filters live in the URL (`?assignee=ines&label=ui&q=tiles`). The page filters the one board read it already makes,
  so filtering costs no subrequests.
- **Honest about the bound:** when a column holds more cards than the read returned, a filtered column says
  "Matching among the first 50 of 80 in Doing." The fix is an API ask: the same filters applied in the engine's one
  read.
- **Rank survives filters.** A card dropped between two visible cards lands right after the upper one. Cards that the
  filter hides keep their places, and the confirmation names the neighbor: "after 'Rehearse the rollback'". This is
  the lesson of Jira's filtered-backlog bugs.
- We won't build a query language now. GitHub's is powerful and nobody discovers it. The URL parameters are the
  syntax agents use, and the menus are the way people find them.

## 6. Drag and drop

One interaction, the same on the board and in the list, built on pointer events with no library (the ui-primitives
audit):

- **Mouse and pen:** press anywhere on a card and move 4px to lift it, so a click without movement still opens the
  card. The card follows the pointer with a lifted shadow. Where it would land, a placeholder opens at the
  card's height, and the column under the pointer is tinted. Near the board's edges it auto-scrolls: sideways for
  columns, up and down for the page.
- **Touch:** a long press of 350ms, with 8px of tolerance, lifts the card, so swiping still scrolls the board. Once
  it's lifted, scrolling is held, and dragging to an edge scrolls to the next column. The ⋯ menu is always visible on
  touch.
- **Keyboard:** with a card focused, **Space lifts it**. ↑ and ↓ move it within its column, ← and → move it to the
  next column, and Space or Enter drops it. Escape puts it back. That's GitHub's board, dnd-kit and Primer. It uses
  the same placeholder, so a sighted keyboard user sees where the card will go. An `aria-describedby` hint on every
  card says "Space to pick up."
- **The Move menu (⋯) stays** on every card, as the single-pointer and screen-reader way to do any move. WCAG 2.2's
  2.5.7 requires it, and Atlassian's guidance makes it the primary alternative. It also works without JavaScript, as
  it does today.
- **Announcements** go to one polite live region, with names and 1-based positions: "Picked up 'Write the
  announcement', Todo, 1 of 6." "Doing, 3 of 5." "Moved to Doing, after 'Settle the launch date'. Saved as a commit by
  you."

**Each move is one commit, shown at once, and honest under concurrency:**
- Dropping leaves the card where it was dropped. The card shows "Saving…" in its footer, and the page sends one form
  POST: `{path, into, after}`. The board page gains a placed move: after that card, or at the top. It's
  `place()`'s existing slot logic over a target index, and it writes one file, or a few renumbered neighbors in the
  same commit as today.
- The redirect answers with the board as it stands. The script swaps the columns in, keeps the `w` carry in the URL
  (`history.replaceState`), and marks the card with the landing edge that eases out (design's convention).
- **When someone moved first:** the page reads the board fresh before it writes. If the card's neighbor has left that
  column, or the file changed (the commit's `base` oid), nothing is written. The board as it stands swaps in, the
  card visibly returns, and a flash says what happened and what to do. It's styled as **attention, not danger**,
  because nothing broke: "'Settle the launch date' moved since you looked, so 'Write the announcement' stayed put.
  Drop it again." Nobody's move is silently rebased onto another's.
- **A drop is refused only for what it depended on:** the card's own file (its blob oid) or the neighbor it was
  dropped after. Other cards moving in the column don't refuse it; the card lands after its neighbor, wherever that
  neighbor now is.
- **Drops are serialized.** Each drop's POST waits for the one before it, and the board swaps in only when nothing is
  pending and no card is lifted. So under load a dropped card stays where it was dropped and stays usable, and two
  quick drops don't fight over the board.
- **A known limit:** the "neighbor moved" check is only as fresh as the board read, and the index trails a commit by
  about 2 seconds. A neighbor moved in that window isn't caught, and the drop lands by the ranks it read. Nothing is
  lost: the card's own file is still guarded by its oid, and the result is an ordinary order someone can fix by
  dragging again.
- **No tilt.** The lifted card carries a shadow only (decided with design-head). The tilt read as playful and made
  titles harder to read in motion.
- **Without JavaScript,** the Move menu posts and redirects, as it does today.

## 6a. The board on a phone

At 390 the board shows **one column at a time**, at 86% of the width so the next column's edge shows there's more.
Columns snap as you swipe (`scroll-snap`). Above them, a **column strip** lists every state with its count, marks the
one in view (`aria-current`), and jumps to a column when tapped. Touch drag works across columns: hold a card, drag it
to the edge, and the board scrolls to the next column. The tools row scrolls sideways in one line rather than wrapping
into three, and the status line clamps to two lines.

## 7. A project versus every project

They are the same page at two scopes, so a person learns it once. The differences are only what the scope implies:
- at every project, cards say which project they're from, and "by project" is a useful swimlane;
- at a project, its status line sits under the picker, and its sub-projects' cards say where they're from;
- each scope's Overview is the reading page, with the status, plan, sub-projects and changes. The board is where the
  work is steered.

## 8. Cost (subrequests)

The board page now reads the projects list for the picker, one fixed call, so its ceiling in `tests/web/budget.ts`
goes from 8 to 9. Filters, grouping, swimlanes and the list view all render from the same board read. A drag is the
same POST the Move menu makes. Nothing fans out per card.

## 9. Not now, and why

- **Saved views as tabs** (GitHub, Notion). A URL is a view, and a bookmark or a link in a status file saves one.
  Shared saved views need somewhere to live, such as `views:` in the issue schema. That's a mechanism worth adding
  only when a team asks for it.
- **WIP limits.** They're cheap to show (`x-githost: {limits}` in the schema), but no one here has needed them yet.
- **Roadmap.** Issues have `due` but no start date. A timeline waits for one.
- **Letter-key shortcuts and a command menu** (Linear). They're worth doing, but site-wide, not just for this page.

## 10. The prototype (proposal/projects-ux/1)

1. Projects opens on the board, with the picker, Board | List, and the status line. Overview moves to `/overview`.
2. The redesigned card and column heads.
3. Drag with pointer, touch and keyboard, the placed move on the server, and conflict handling.
4. The list view, grouped and sorted.
5. Filters (Assignee, Label, Project, Mine, text) and Display (group, swimlanes, sort).

Frames: light 1440 and dark 390, in Chrome and WebKit, including a drag in progress, a keyboard lift and a conflict,
named `<engine>.<width>.<scheme>.<scenario>.png`. They're in the program repository at 241e74b42, under
`projects/design/frames/projects-ux/`. Review frames now stay out of every repository: a review names the commit,
the route and what to look at, and design-head shoots them (design-head, 2026-12-15).

**Swimlanes** share one row of column heads (the first lane's), as Linear's do. Later lanes keep the heads for
screen readers only. An empty cell in a later lane is just the gap, and Done is a narrow rail in every lane, so the
cells line up.

design-head's frame review (a727a51) asked for eight fixes, all made on the prototype: scope honesty on Every
project, one count, Done fitting the content box, the ghost's avatar (its SVG ids now get their own suffix), one
focus ring, the page's spacing (`stack-md` never existed), the phone's filter row fading at its end, and lighter
empty lane cells.
