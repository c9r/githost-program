# The roadmap against GitHub's

*roadmap-ux, 2026-12-16, for design-head and projects-ux. The goal: a Project's roadmap is a ProjectV2View over
its fields (issues in the database), behaving as GitHub's roadmap layout does, in githost's look. This lists each
way the roadmap on githost main differs from GitHub's, and what I'll do about it: **bring** it to GitHub's, or
**keep** ours and why. design-head decides the keeps.*

## design-head's ruling (2026-12-16), and what follows

GitHub's behavior wherever it has one. Kept on purpose: Move to top/bottom (one menu item). Dropped: the
children-due-after-parent badge, so **"ends after its milestone" goes too**. Anything else of ours goes unless a
person loses something without it. Going, then: past due, assignee marks on bars (unless GitHub has them), muted
done bars, our one-date fades (GitHub's drawing instead), and the dates popover once the item side panel exists.
Asked to keep, with what's lost (sent to design-head, waiting for the ruling):

1. **The keyboard lift** (Space, arrows, Enter). Without it a keyboard user can only type dates into the side panel,
   never see a bar move against the others while choosing; WCAG 2.1.1 is met either way, so this is the weakest.
2. **The phone agenda below 720px.** Without it, a 390px roadmap shows about two weeks with clipped titles, and the
   goal is judged at 390.
3. **Today's line in the accent, not red.** Look, not behavior; red means a fault everywhere else in githost.
4. **Sections, lists and named bars for screen readers.** Invisible to sighted use; without them the chart is
   unreadable by ear.
5. **`at=` in the URL.** Invisible; without it a link can't open on the window being discussed.

Sources: GitHub's docs ("Customizing the roadmap layout", "Changing the layout of a view", REST "Project views",
API version 2026-03-10), the changelog for roadmaps' GA (2023-03-23), a third-party guide (gitsu.app, current),
and the owner's screenshot as described in my brief. Where a row rests on memory of github.com rather than its
docs, it's marked *(unverified)*: I can't sign in to github.com from here, and its roadmap renders only with
script. Each is cheap to settle by one look at a real roadmap.

## What GitHub's roadmap is, in one paragraph

A view whose layout is `roadmap`. A left column of item titles (rows, grouped and sorted by the view), and a
timeline on the right where each item is a bar from its **Start date** field to its **Target date** field, each
chosen per view from the Project's **date or iteration** fields (Date fields menu, with New field). Zoom is Month,
Quarter or Year. **Markers** are vertical lines, toggled per view: iterations, milestones (the items' repository
milestones), and item dates (any date field). Today's line, and Today with ‹ › to move. **View** menu: Group by
(any groupable field), Sort (any field, a secondary, asc or desc), Slice by (a panel of a field's values), Field
sum (number fields and a count, in group heads). The filter bar is the Project's query, shared by every layout.
Dragging a bar moves its dates (or its iteration); dragging an end changes one. Items with no dates have rows but
no bars, and clicking the empty track sets dates. Grouped, each group's head carries its span (the screenshot).
The REST view has `layout`, `filter`, `sort_by`, `group_by`, `vertical_group_by` and `visible_fields` (not for
roadmaps); the date fields, zoom and markers are not in the API.

## Differences, and what I'll do

### Where the data comes from

| | githost main | GitHub | Do |
|---|---|---|---|
| Source | the folder board's read of issue files (`start`, `due` front matter) | a Project's items and their field values | **Bring.** The view reads one Project call, items with values, as the board and table will |
| A date change | one commit to the issue file's front matter, conflict-checked | `updateProjectV2ItemFieldValue` on the item | **Bring.** One Project write per change; conflict by the item's `updated_at`, as the board move does |
| Saved view | `views.yaml` entry with `layout: roadmap`, group, sort, zoom | ProjectV2View, `layout: roadmap` | **Bring.** The roadmap's settings below live on the view |

### The timeline

| | githost main | GitHub | Do |
|---|---|---|---|
| Date fields | fixed: the schema's `start` and `due` keys | per view, Start and Target from any date or iteration field; Date fields menu with New field | **Bring.** Date fields menu in the ruler head; New field makes a Project date field |
| Iteration as a date | none (no cycles, planning §4) | a bar spans its iteration; drag moves it between iterations | **Bring** once iteration fields land (ISSUES-DB piece 3). Planning's "no cycles" was githost's; the owner's direction overrides it |
| Zoom | Month, Quarter, Year | same | Same. Ours keeps its widths per day |
| Today and ‹ › | Today, ‹ ›, in the ruler head | same, top right | Same |
| Today's line | clay (the accent) hairline with a "Today" tab | red | **Keep clay.** Red is githost's color for faults; an ordinary day isn't one. Clay already means "you are here" (current tab, focus) |
| Markers | always on: a parent issue with a due date hangs from the ruler as a milestone | Markers menu: iterations, milestones (repository milestones of the items), item dates (any date field) | **Bring.** Markers menu with the three kinds, per view. Milestones are GitHub's milestones (`due_on`), not parents. The parent-as-milestone goes with planning's githost-only model |
| Late against a milestone | a child ending after its goal: "ends after its goal", its goal counts "1 ends after it" | none | **Keep, moved to milestones:** an item whose target is after its milestone's `due_on` says "ends after its milestone", and the marker counts them, in attention. It's the question a milestone marker exists to answer, and it adds no mechanism |
| Past due | an open bar past its target: "past due", attention cap | none *(unverified)* | **Keep.** Attention, not red; nothing to learn |
| Titles | in the bar when it's 140px or more (ellipsized), else running on past its end | in the bar *(unverified)* | Same, as far as I know. Settle by a look |
| Assignee marks on bars | at the bar's end | none *(unverified)* | **Keep** if GitHub has none: cards carry them, and who's on it is half of reading a plan |
| Done bars | flat and muted, with a check | same as open *(unverified)* | **Keep:** the past recedes, and the state is in words too |
| Per-item colors | none | none (single-select colors in the left column only *(unverified)*) | Same |
| A bar off the window | clipped, with its far date as a link that moves there | an arrow at the edge that scrolls to it | Same in effect |

### Rows, groups and the View menu

| | githost main | GitHub | Do |
|---|---|---|---|
| Group by | none, state, assignee, project, goal (the parent) | any groupable field: Status, Assignees, single select, iteration, milestone, repository, parent issue, issue type, number, date, text | **Bring.** Whatever the table's Group by offers (projects-ux's), the roadmap takes the same |
| Group head | its span as a bar, with dates | its span as a bar (screenshot), with count and field sums | **Bring** sums and count. Our "from its children" label goes with goals |
| Sort | start, due or priority, one key | any field, a secondary, asc or desc; none means the items' manual positions | **Bring.** The table's control |
| Manual order | none: undated items fold, dated ones sort by start | rows keep the item's position; drag a row to reorder, or into another group to change that field | **Bring.** Row drag in the titles column, the table's code |
| Slice by | none | a side panel of a field's values | **Bring,** with the table's (projects-ux's) panel; on a phone it's in the Filter menu |
| Field sum | none | number fields and a count in group heads | **Bring** |
| Filter | Mine, Assignee, Label, title words | the Project's filter query (`assignee:`, `label:`, `status:`, `is:`, `no:`, `-`), shared by every layout | **Bring,** projects-ux's filter bar. The roadmap adds nothing of its own to it |
| Field menus | none in the roadmap | a field's menu in the titles column head and group heads: sort, group, slice, hide *(unverified for the roadmap)* | **Bring** what the table's field menu offers that applies (sort, group, slice by this field) |
| Add item | New issue in the toolbar | "+ Add item" at each group's foot (issue, pull request, draft) | **Bring,** with the table's add row |
| Undated items | folded at the group's foot, "3 not scheduled", each with Schedule | rows in their place, no bar; click the empty track to set dates | **Bring.** The fold breaks manual order and sort, which are now the user's. An undated row's track shows a faint "Set dates" on hover and focus; a click sets Start and Target there (a week), then drag adjusts |
| One date | due only: an end cap fading in over a week; start only: runs to today and fades | a single-day mark at the one date *(unverified)* | **Keep ours** unless GitHub's turns out to say more: the fade says "no start" or "no target" without inventing one |
| Opening an item | the bar opens its dates popover; the title opens the issue | a click opens the item's side panel *(unverified for the bar)* | **Bring:** a click on a bar or title opens the item (the side panel, when projects-ux has it). The dates popover stays on Enter and the bar's ⋯, for keyboard and single-pointer use (WCAG 2.5.7) |

### Beyond GitHub (keep, all additive)

- **Keyboard:** Space lifts a bar, arrows move it a day (Shift a week, Alt one end), Enter saves. GitHub's roadmap
  has no keyboard way to move dates that I know of; WCAG 2.1.1 asks for one.
- **Screen readers:** groups as sections, items as a list, each bar named with its dates and state in words.
- **The phone:** below 720px an agenda by month with milestone and today dividers, not a squeezed chart. GitHub's
  mobile app has no roadmap and its web roadmap shrinks. With GitHub's model, the agenda's milestones are GitHub's
  milestones, and the phone's grouping stays time.
- **The window in the URL** (`at=`), never saved.

## What the view has to store (for idb-projects)

GitHub's API doesn't expose a roadmap's settings, so they're githost's on the view, served beside GitHub's shape
and never in place of it: `start_field` and `target_field` (field ids: date or iteration), `zoom`
(`month|quarter|year`) and `markers` (any of `iterations`, `milestones`, and date field ids). Group, sort and
filter are GitHub's own `group_by`, `sort_by` and `filter`; slice is absent from GitHub's REST too, same treatment.

The read: the roadmap needs the same one Project read the table makes, with each item's start and target values,
milestone (`due_on`) and iteration. For bounds the read should take a window (items whose dates meet it, plus
undated ones, within the read's page and `truncated`), so a Project of thousands of items doesn't hand the page
all of them. One call, whatever the span: the page's subrequest ceiling doesn't move.

## What this rests on

- That GitHub's roadmap shows titles inside bars, opens the side panel on a bar click, and draws a one-date item
  as a single mark. From memory; one look settles each, and only the "Do" of those rows depends on it.
- That the owner's direction (GitHub's mechanisms, compatibly) retires planning's "a parent with a due date is a
  milestone" for the roadmap, as ISSUES-DB.md retires `githost` fields on issues. If design-head wants parents to
  keep a place, it's Group by Parent issue, which GitHub has.
- That iteration fields land with the Projects core (ISSUES-DB piece 2 lists them).
