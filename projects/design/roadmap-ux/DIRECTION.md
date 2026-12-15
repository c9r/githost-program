# The roadmap: the direction

*roadmap-ux, for design-head, 2026-12-14. Grounded in GitHub's roadmap (the owner's screenshot,
`../projects-ux/refs/github-roadmap.png`) and in [RESEARCH.md](RESEARCH.md) (GitHub, Jira's timeline, Linear, Notion,
Asana, and accessible timelines). It builds on projects-ux's [DIRECTION.md](../projects-ux/DIRECTION.md) (the
picker, the toolbar, drag) and planning's (a parent with a due date is a milestone; no cycles), and on lead's
decisions: `start` sits beside `due`, views are saved in `views.yaml`, and number fields sum.*

## What it's for

A roadmap answers three questions a board can't: **when** is each piece of work happening, **what overlaps**, and
**will we make the date**. On githost the date that matters is a goal's: a parent issue with a `due` is a milestone,
and its children are the work that has to land before it. So this roadmap is built around milestones and the work
that feeds them, rather than around bars for their own sake. A person running a dozen agents should see in one
look which goal is at risk and why.

## 1. Where it lives: a third view of the same page

`Board | List | Roadmap` in the projects-ux SubNav, at `?layout=roadmap` (views-ux's keys: `view=` names a saved
view; `layout=` is board, table or roadmap). It uses the same picker, filters (Mine,
Assignee, Label, Project, title words), Display menu, and New issue button. It's drawn from **the same one board
read**, so the page's subrequest ceiling (9) doesn't move, whatever the span or the number of items. Saved, it's a
`views.yaml` entry with `layout: roadmap`, its query, `group`, `sort`, `dates` (the start and target keys) and
`zoom`. It never saves `at`: a saved roadmap opens on today. Agreed with projects-ux and views-ux (2026-12-14): the
bar is projects-ux's with Roadmap added to the switch, Display's contents follow the layout, and the timeline's own
controls sit in its ruler head. On a phone the switch shows icons only, so three layouts fit beside the picker.

## 2. The layout at 1440

```
[▦ acme/plans ▾] [Board | List | Roadmap]                    [Filter by title] Mine Assignee▾ Label▾ Display▾ [New issue]
14 open issues and 6 done in acme/plans, by goal.
┌───────────────────────────────┬──────────────────────────────────────────────────────────────────────────────┐
│                               │ [Today] ‹ ›   December 2026            January 2027             [Month|Quarter|Year] │
│                               │ 30   7   14   21  │today  4   11   18   25  ◆ Launch · Jan 22     │
├───────────────────────────────┼──────────────────────────────────────────────────────────────────────────────┤
│ ▾ Launch the front door  4/7  │ ═══════════════ Dec 1 – Jan 20 (from its children) ═══════◆ Jan 22 │
│   Write the announcement      │          [● Write the announcement      🐙]                            │
│   Settle the launch date      │   [● Settle the launch date 🦊]                                         │
│   Rehearse the rollback       │                          [● Rehearse the rollback ▸ Jan 26]  ← late (attention) │
│   ▸ 2 not scheduled           │                                                                          │
└───────────────────────────────┴──────────────────────────────────────────────────────────────────────────────┘
```

- **Two panes, one sheet.** On the left, a sticky column of titles (about 22rem), grouped, in the same rows as the
  bars. On the right, the timeline, which scrolls sideways under its ruler. The rows line up because they're one
  grid, not two lists kept in step by script.
- **The ruler** has two lines: months (or quarters, or years) above, and the units below (week starts at Month,
  months at Quarter and Year). Weekends are a faint band at Month zoom. Milestones hang from the ruler (below).
- **Today is clay, not red.** A hairline through the rows with a small "Today" tab on the ruler, in the accent:
  clay's job is "you are here" (the current tab, focus), which is what today is. GitHub's red line reads as an
  alarm on a perfectly ordinary day; red here is for faults.
- **The timeline's own controls** sit in the ruler's head, as GitHub's do, because they move the timeline and not the
  set of items: **Today**, **‹ ›** (one step: a month, a quarter or a year), and **Month | Quarter | Year** as a
  segmented control (it's a view of one thing). Without script they're links that set `at=` and `zoom=` in the URL;
  with script, Today and the arrows scroll smoothly when the target is already drawn.

## 3. The time scale

- **The unit is a day,** because the dates are days. Bars snap to days at every zoom; at Quarter and Year a day is
  narrow, so a drag reads out the date as it moves rather than relying on the eye.
- **Zoom by width per day:** Month 28px (about five weeks at 1440), Quarter 9px (about four months), Year 2.6px
  (about fifteen months). Each draws a fixed window around `at` (today by default): 16 weeks, 40 weeks and 2 years,
  wider than the screen so it scrolls freely, and opens with `at` a fifth of the way in, so you see a little of the
  past and mostly what's ahead.
- **Weeks start on Monday** (ISO 8601). A locale setting can change that later; the dates in the files don't
  depend on it.
- **A bar that runs off the window** is clipped at the edge with its far date on it ("← Nov 28", "Mar 3 →"); the date
  is a link that moves the window there (GitHub's arrow button, with the date said).

## 4. Bars: what one is, and what's on it

- **A bar runs from `start` to `due`,** both inclusive, both read from the schema's keys (`x-githost` renames them
  like the others). Its accessible name is its title and dates.
- **On the bar:** the title, then the assignees' marks at the end (agents square, people round, as on cards). When
  the bar is too short for its title, the title runs on past its end in muted ink, as GitHub's does, so nothing is
  clipped to "Wri…".
- **Color is state, quietly:** an open bar is a sheet (`--bg-canvas`, hairline border, card shadow), as a card is. A
  done bar is flat and muted with a check, so the past recedes. The selected or lifted bar takes the focus ring.
  No per-item colors: color has jobs here, and "this team's color" isn't one.
- **Past due is attention, not danger.** An open bar whose `due` has passed gets an attention end cap and "3 days
  late" in its name. A child that ends after its parent's `due` (the board read's `late`) gets the same cap and
  "after Launch (Jan 22)". These are expected stops, things to look at. Red is reserved for faults (a write that
  failed).
- **Progress** on a parent's bar is a 2px rule along its foot: its children closed out of total, the same figure as
  "4/7" on its card.

## 5. One date, or none

- **Only `due`:** the item is a deadline without a plan. It's drawn as an end cap at its date, with a bar that fades
  in over the week before it. That says "needed by" without inventing a start. Its name says "due Jan 9, no start".
- **Only `start`:** work under way with no target. Open, it runs from its start to today and fades out past today
  ("started Dec 3, no target"); done, it's a single day.
- **Neither:** the row has no bar. Undated items gather at the foot of their group, folded into one row, "3 not
  scheduled", so they're counted and findable without pushing the scheduled work apart (GitHub lists them as bare
  rows; Jira hides them in the backlog. Both lose them). Opened, each row has **Schedule**, which opens the dates
  popover (§7) with today and a week later filled in.

## 6. Groups, parents and milestones

- **Group by** (Display): none, state, assignee, project, or **goal** (the parent). Grouped by goal is the roadmap's
  default when any card has a parent, since that's how githost's work is shaped. Items without a parent gather
  under "No goal", last.
- **A group's head carries its span:** a thin bar from its earliest date to its latest, labeled with both dates, as
  GitHub's squads are. For a goal it's labeled "from its children", because it's computed, not written.
- **A parent with a `due` is a milestone.** It hangs from the ruler as a small diamond in ink with its title ("◆
  Launch · Jan 22"), with a hairline down through the rows, and sits at the end of its group's span. When children
  end after it, the diamond says "2 late" in attention, and hovering or focusing it lights those bars. Milestones
  are the roadmap's point: a goal's date with the work that feeds it laid out before it.
- **Crowded milestones** (two within a label's width) stack into one marker, "2 milestones", which opens a short list.
- **A parent issue that's also a row** (not grouped by goal) is drawn as a bracket, not a solid bar: its own dates
  if it has them, otherwise its children's span, labeled as such.

## 7. Changing dates

Every change is **one commit to the issue's front matter, by the person, conflict-checked**, like a board move:
`start` and `due` written with the file's blob as `base`. If the file changed since the page was drawn, nothing is
written, and the page says so (attention): "'Rehearse the rollback' changed since you looked. Its dates are as they
stand." The commit message reads "Dates: Dec 3 to Dec 21: Rehearse the rollback".

- **Pointer:** drag a bar's body to move it (both dates shift), or its ends (8px handles, the resize cursor) to change
  one date. A pill above the bar reads out the dates and length as it moves ("Dec 3 – Dec 21 · 19 days"). It snaps
  to days and auto-scrolls near the timeline's edges. A press without movement opens the issue, as a card's does.
  Touch lifts on a 350ms long press, as the board's does.
- **Pressing a bar opens its dates** (the title in the left column opens the issue, and so does the popover's
  heading). GitHub opens the item; here the bar is the dates, and the issue is one step away in either place.
- **The dates popover** (`popover` anchored to the bar, two native date inputs, Save and Clear dates) is the
  single-pointer and screen-reader way to change dates (WCAG 2.2's 2.5.7), and it works without script (it's a form
  that posts). Every bar opens it: double-click, the bar's ⋯, or Enter.
- **Keyboard:** a focused bar lifts with **Space**, as a card does. ← and → move it a day, Shift a week. Alt with
  either changes only its end. **Enter** or Space commits it, and Escape puts it back. The read-out pill shows the
  whole time, and a polite live region says "Rehearse the rollback, Jan 5 to Jan 26, 3 weeks" as it moves, and
  "Saved as a commit by you" once it lands.
- **Not by drag:** moving a bar to another group (that would change its assignee or parent: the board's job), and
  a group's span (it's computed; move the children).

## 8. Reading it without seeing it

- The timeline is a picture of facts that are all in text. Each group is a section with a heading, and each item is
  a list item: its title link, then its dates button, named in full: "Rehearse the rollback: Jan 5 to Jan 26, 2027,
  3 weeks. Late: after Launch (Jan 22). Doing, builder-7." The ruler, gridlines and today line are hidden from
  assistive technology, and the window is said once: "Showing Nov 30, 2026 to Mar 21, 2027."
- Milestones are listed in their group's head, in words, and in the summary line.
- Focus moves title, then dates, row by row. A grid with roving focus (one tab stop for the whole chart) is the
  better model once it's proven on the table view; the table's grid comes first, and the roadmap follows it.

## 9. On a phone: a dated agenda, not a squeezed chart

A Gantt at 390px shows three weeks and a pile of clipped titles. What a phone reader wants is "what's happening now,
and what's next", so below 720px the roadmap is drawn as **an agenda by month**:

```
◂ Earlier · 6 done
DECEMBER 2026
  Settle the launch date            Dec 1 – Dec 12  ▬▬▬▬░░░░░░░░
  Write the announcement            Dec 8 – Jan 5   ░░░░▬▬▬▬▬▬▬▬ →
─ Today, Dec 14 ───────────────────────────────────────────────
JANUARY 2027
  Rehearse the rollback     late    Jan 5 – Jan 26  ░░▬▬▬▬▬▬▬▬▬░
◆ Launch the front door · Jan 22 · 4/7 · 1 late
  Not scheduled · 3  ▸
```

- Items sit in the month they start, in date order, each with its dates in words and a slim track showing where it
  falls in that month (continuing past it with an arrow). Milestones are dividers at their dates, with progress and
  what's late. **Today** is a divider where it falls. Earlier months fold into one line at the top.
- **Time is the only grouping on a phone.** Grouping by goal inside months made two nested headings on a 390px screen
  and pushed the work below the fold. Goals still show, as milestone dividers with their progress; the filters
  apply. (Changed from the first draft, which kept the groups.)
- Tapping an item opens it; its dates button opens the same popover, as a sheet. No drag on a phone.

## 10. Bounds and cost

- **No new subrequests.** The roadmap draws from the board read the board and list already make: a ceiling of 9 in
  `tests/web/budget.ts`. Changing dates is the board move's cost: one blob read and one commit, then a redirect.
- **The board read's bound shows.** It returns at most 50 cards per column. A roadmap feels that first in Done, the
  column that only grows. The sum line says it ("Showing 50 of 212 done"), as the list does.
- **The API ask that removes it:** a window on the board read (`from=` and `to=`): the cards whose dates meet the
  window, plus open undated ones, in the same one query. It's what the engine already does for `due=`, widened.
  This is the roadmap's one API ask, alongside `start` on cards. It's the same thing as views-ux's `during:a..b`
  qualifier (spans that overlap the range), so collab-lead's call is one mechanism: the board read takes the view's
  query, and `during:` is the window, within the port's capped read and its `truncated`. It rides with collab-port.

## 11. Fields it needs

- **`start` on cards**, read like `due` (`dueOf(front[start key])`), and the schema's `x-githost.start` to rename it.
  The prototype reads it from front matter now (extra keys are allowed), in one line beside `due`.
- **Which keys are the dates** is a view setting (`dates: [start, due]`), choosable from the schema's date fields.
  Until a schema has others, Display shows the pair as a fact, not a choice.
- **Sums:** when a number field such as `estimate` is in the schema, a group's head sums it, as the board's column
  heads will.

## 12. What we're not doing, and why

- **Dependencies and arrows between bars.** Planning ruled out `blocked_by` until real use asks for it, and the arrows
  are the most complained-about part of every Gantt (Jira's included): noise at any size. Goals and milestones carry
  the "this before that".
- **Iterations, cycles and sprints as markers.** No cycle objects (planning §4). A date range filter does the job.
- **Auto-scheduling, critical paths, baselines, capacity.** Project-management machinery that would make the roadmap
  the source of truth for dates. The files are.
- **Per-item or per-group colors.** Color has jobs here; groups are named.
- **Dragging bars between groups,** or several at once. The board does reassignment; a multi-move is a later
  convenience, not a need.
- **Hours.** Dates are days.

## 13. The prototype (proposal/roadmap-ux/1, on proposal/projects-ux/1)

1. `?layout=roadmap` beside Board and List, from the one board read, with `start` seeded in front matter.
2. The two panes, the ruler, today, zoom, Today with ‹ ›, and the window in the URL.
3. Bars with their states, one-date and undated items, group spans, milestones and lateness.
4. The dates popover that posts (one commit), then drag, resize and the keyboard lift.
5. The phone agenda.

Frames: light 1440 and dark 390, in Chrome and WebKit: grouped by goal with a milestone and a late child, each
zoom, a drag in progress, the keyboard lift, the dates popover, undated items open, and a conflict.
