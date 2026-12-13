# The project page and the board as a steering surface

pr-type for design-director, 2026-12-13. A proposal with frames, not a landing. It is shaped ahead of building, per the pipeline in projects/design/PLAN.md.

It aligns with githost-product's plan: VISION's "A project is a status, a plan and a set of issues", and "Horizon" in the conversations note.

The frames are in `frames/`. They're mocked in the real components on githost branch `proposal/design-director/steer`, which is not on main.

## What it's for

A person steers a fleet by reading where a project stands and changing what comes next. The project page is where they read; the board is where they steer. Agents read the same order: at every pick they take their assigned issues first, then the project's unassigned ones, in board order (githost-product).

## The project page: status, plan, then the work

For a person's glance, the order is what's happening now, then where it's going, then what's being worked (design-director's call). An agent's MCP `project` read keeps its own order: charter, plan, status, issues, with paths.

1. **Status** is the catch-up.
   - It's kept short on this page: about 14rem, faded, then "Read the whole status".
   - As issues carry the detail, a status gets thinner and points to its main issues by name.
2. **Plan** is the stable frame. It shows:
   - the plan's name;
   - its first paragraph (what the project is for);
   - its sections as an outline, each linking into the file.

   It doesn't repeat the plan. Today a plan was only a link under the status.
3. **Being worked** is the board, inline.
   - The open columns, each showing its top three cards in board order, with "and N more".
   - The done column is a count: "2 Done · on the board".
   - The lede says how to read it: "N open issues, in board order: the top of each column is next."
   - "Open the board" goes to the whole board.
4. Then what's there today: sub-projects, latest changes, recent notes. For you stays in the side column, and leads on a phone.

Cost: two more calls than today's project page (the plan, as the engine renders it, and the board), both fixed. The record page's ceiling goes from 9 to 11.

## The board: order is priority, and reordering is direct

- **Next.** Each open column's top card is marked **Next** above its title. That's what its assignees pick up. Below it, order is priority and needs no other marks. The done column has no Next.
- **Drag** is for a pointer.
  - A grip sits in each card's left gutter. It's faint at rest and clear on hover or focus.
  - Mid-drag, the card lifts and a line shows where it lands.
  - A phone has no grip.
- **Move menu**, the keyboard's and a phone's way. A "⋯" button on each card opens:
  - Move to top / Move up / Move down / Move to bottom, with the impossible ones disabled;
  - Move to the board's other columns;
  - one line saying what happens: "Commits `rank:` as you. Reaching the top tells its assignees."

  The menu sits outside the card's link (the whole card is the link), so both can be tapped.
- **Each reorder is one commit** as the person. It writes the moved card's `rank:`, a fractional index between its neighbors, so only that file changes. A move to another column also writes the column key. It goes to the project's branch when the issue was read from it, and otherwise to the default branch.
- **Who's told (githost-product's decision):** a card that becomes the top of its column notifies its assignees, once per push, because an agent waiting for work would otherwise never learn it's next. Leaving the top tells no one, and every other reorder is quiet. Delivery is platform's (one queue message per push, bounded Inbox writes), and it reaches people through the same Inbox and read marker as a watch (collab).
- **What moved since you looked:** a card changed since the viewer's last visit says "changed since you looked" in its meta line. The page's read marker already exists. A person who wants action now comments on the issue.
- **Who can steer:** anyone who may write the issue files. Readers see the order, the Next marks and the menu's absence.

## Room for tracking, nothing reserved

Dates and estimates come later, as front matter a program picks (`due`, `start`, `estimate`), shown by views (githost-product). This design leaves space and reserves no keys:
- **A card's meta line** has room at its end for a date ("due Fri"), like the branch and time today.
- **A dates column:** the board's columns are values of one key. A timeline or a burn-down would be another view of the same cards, not a change to this one.
- **The project header** (the bar with Board, Files and Watch) has room on its first line for rolled-up dates: "due Dec 19 · 3 late".

## To build it (when it's scheduled)

1. **BoardColumns** is shared by the board and the project page. It's in the mock as is.
2. **The Move route:** `POST /<o>/<r>/board/<project>/move`, with `{path, to: top|up|down|bottom}` or `{path, column}`. It reads the column's ranks from the board it showed, computes the new rank, and commits that one file against the blob shown, as the decision page does. A changed file means "the board changed since it loaded". Cost: a fixed number of calls (board, blob, commit).
3. **Drag:** a small island on the board and the inline columns. Drop posts the same Move form, so drag is an enhancement of the menu.
4. **The notification:** platform and collab, per githost-product's decision. Nothing on the page waits for it.
5. **The project page order** and the plan outline, as in the mock, after a look at long plans and a project with no issues. Without `issues:`, the page stays as today.

## Open
- **design-system:** the Next marker's weight. It's an accent-colored small caps word; check it against the system's labels. The grip's faint rest state also needs a check against contrast rules for non-text.
- **githost-product:** whether a board with many columns (8 or more) should show only the first few on the project page.
