# Roadmaps elsewhere: research (roadmap-ux, 2026-12-14)

Method: fetched official docs on 2026-12-14. Items marked (unverified) were not confirmed on a current page.


## 1. GitHub Projects, Roadmap layout

Sources: [Customizing the Roadmap layout](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-roadmap-layout), [Roadmaps GA changelog, 2023-03-23](https://blog.github.com/changelog/2023-03-23-roadmaps-in-projects-are-now-generally-available/).

Verified on the docs page:
- A roadmap shows project items (issues, pull requests, draft issues) on a timeline across a configurable timespan.
- Bar dates come from a Start date field and a Target date field. A "Date fields" menu (calendar icon, top right) picks one field for each. When a view switches to Roadmap, GitHub tries to reuse existing date and iteration fields. "New field" in that menu creates one.
- An iteration field can position an item instead of two date fields.
- Dragging an item changes its start and target dates or its selected iteration.
- Markers menu (top right): shows iterations, the dates of items in the project, and milestones tied to those items. The 2023 changelog calls them important upcoming dates.
- Zoom (icon, top right): Month, Quarter, Year. Month shows one month at a time. Quarter and Year give a broader overview.
- Group by: any field except title, labels, reviewers, linked pull requests. "No grouping" turns it off.
- Sort: primary plus secondary sort; click a sorted field again to flip direction.
- Slice by: a panel lists a field's values; clicking one filters the view. Not available for title, reviewers, linked pull requests.
- Field sum: choose number fields; with grouping on, sums show in each group header.

Not covered on the docs page or changelog (unverified, needs a live check in a real project): treatment of items with no dates or one date; whether edge-drag resizes; snapping; today line and its color; Today/prev/next controls; what text sits on a bar; keyboard and screen-reader behavior; mobile behavior; header labels at each zoom level; parent/group spans.

Community complaints: a web search found no GitHub-specific threads. Not verified; check github.com/orgs/community discussions directly.


## 2. Jira Timeline (Jira Cloud, software spaces)

Sources: [What does the space timeline show?](https://support.atlassian.com/jira-software-cloud/docs/what-is-the-roadmap/), [View settings](https://support.atlassian.com/jira-software-cloud/docs/customize-your-roadmaps-view-settings/), [Dependencies](https://support.atlassian.com/jira-software-cloud/docs/manage-dependencies-between-epics-on-the-timeline/), [Timeline tutorials](https://www.atlassian.com/software/jira/guides/basic-roadmaps/tutorials), community threads linked below.

Verified:
- A bar is the duration of one scheduled work item. Parent items (epics) take dates set by hand or inferred from children. Scrum children use sprint dates or Start/Due date fields. Kanban children use Start/Due.
- Hierarchy: children nest under the parent in the left column, two levels with "Show inline hierarchy"; off gives a flat list. Children with no parent do not appear. "Start hierarchy from" sets the top level if the space has types above epic. "Show done parents": Always (default), 1-12 months, or Never.
- Dependencies: lines between bars; only the "Blocks" link type; an admin must enable linking; lines turn red when dates overlap (search summary of docs, unverified on page). Shown even when the parent is collapsed. Toggle under View settings > Visual details.
- Zoom: Weeks, Months, Quarters, via a selector in the bottom-right corner. Header label formats were not on the docs pages (unverified). Sprints show along the top row for Scrum; releases linked to the space also appear.
- Bar content: work type icon, key, summary, child status (parent status only when done), assignee. Color: purple default; optionally by status category (gray, blue, green) or custom/epic color. Optional progress fill (child work including subtasks), needs the Status column and the Progress toggle.
- Clicking a bar opens a side panel to edit. Legend and full-screen icons exist.
- Dragging a bar changes Start and Due date fields only, not estimates. Resizing a bar sets an epic's dates (Atlassian tutorial). Epics are created inline with "+ Create epic".

Not on the docs pages (unverified): today line and its color; Today/prev/next controls; snapping unit; keyboard and screen-reader support (no source found); mobile; how an epic with no dates and no children is shown (docs only say dates are manual or inferred).

Community complaints (all Atlassian Community):
- Bars not draggable until an admin enabled the Due date field: [Timeline view is not possible to use](https://community.atlassian.com/forums/Jira-questions/Timeline-view-is-not-possible-to-use/qaq-p/2585380).
- Child bars follow the active sprint and cannot be set to match the epic: [Why can't I move the issue bars](https://community.atlassian.com/forums/Jira-questions/Why-can-t-I-move-the-issue-bars-but-I-can-move-the-epic-bars-on/qaq-p/1938221).
- Child items with no dates or sprint get no bar; child issue types must be enabled in config: [Unable to drag timeline](https://community.atlassian.com/t5/Jira-Software-discussions/Unable-to-drag-timeline-for-issue-types-if-they-are-not-assigned/m-p/1908167), [US not displayed into timeline](https://community.atlassian.com/forums/Jira-questions/US-not-displayed-into-timeline/qaq-p/3231821).
- Takeaway: undated items vanish silently, and the reason is hard to find.


## 3. Linear timeline (projects)

Sources: [Timeline docs](https://linear.app/docs/timeline), [Project milestones](https://linear.app/docs/project-milestones), [Initiatives](https://linear.app/docs/initiatives), [Changelog 2024-02-29 "A new era for the timeline"](https://linear.app/changelog/2024-02-29-milestones-on-the-timeline), [Changelog 2024-01-17 project timeframes](https://linear.app/changelog/2024-01-17-project-timeframes), [Changelog 2021-05-27 roadmap preview](https://linear.app/changelog/2021-05-27-linear-preview-roadmap-timeline).

Verified:
- The timeline shows projects only, never individual issues. Open it from a projects view via Display > Timeline.
- A bar is a project, with start and target dates. Start and target can be broad ranges (month, quarter, year) instead of exact days (2024-01 changelog).
- The 2021 changelog (via search summary, not re-fetched; old, may have changed) says dragging a bar moves the start, resizing changes length, dragging vertically reorders for priority, and an estimated completion range is drawn for active projects with no target date: purple estimate, red if projected past target. A later changelog mentions "prediction bars" that can be hidden.
- Milestones: appear on project bars as diamonds showing status, if they have a target or completion date. Nearby milestones collapse into a set. Hover or click for details; double-click opens the project filtered by that milestone. Drag a milestone to change its target date; Shift-drag moves a group. Dragging a project moves its milestones unless Cmd/Ctrl is held. Right-click a date to add a milestone. The next incomplete milestone gets a yellow icon. Milestone target dates are optional.
- Chronology bar at top shows where you are in time; a cursor line shows the exact date on hover; can switch to week numbers. Shortcuts jump to Today and switch Year / Quarter / Month. The docs list week/month/quarter/year in one place and days/weeks/months/quarters in another, so the exact set is unclear. Offscreen-project indicators show each project's dates and can be dragged to reorder. Project list can be hidden (Shift [). Team cycles can overlay below the chronology bar.
- Group projects by initiative or other attributes. Optional visible properties: milestones, dependencies, lead, members, priority, status, health. Dependencies between projects can be drawn and hidden.
- Initiatives have a Target date property; docs describe no initiative timeline.

Not found (unverified): today line color; items with only one date; snapping unit; keyboard model beyond shortcuts; screen-reader support; mobile; community complaints (search returned none).


## 4. Notion Timeline view

Sources: [Timeline view](https://www.notion.com/help/timelines), [Timeline view guide](https://www.notion.com/sv/help/guides/timeline-view-unlocks-high-output-planning-for-your-team) (not re-read), [Airtable forum, undated records, comparison only](https://community.airtable.com/t/timeline-group-to-show-records-with-no-date/48737).

Verified on the help page:
- A bar is a database page. It plots only if a date property holds a range; with no date property holding a range, "nothing will be plotted." With several date properties, Layout > "Show timeline by" picks one, or start and end can be two separate properties.
- Table beside timeline: the >> and << control on the left shows or hides a table of all items. Table columns are set separately (Layout > Table properties).
- Zoom: a dropdown on the right, left of Today, switches the unit from hours up to years. Today button jumps to the current day.
- Row arrows: when an item lies before or after the visible range, a small arrow on its row shows it; clicking jumps to the item.
- Drag the left or right edge of a bar to lengthen or shorten, with date indicators while dragging. Dragging up or down reorders.
- Bar content is set by Property visibility (show, hide, reorder).

Not on the help page (unverified): a "No date" section (a third-party guide says items without a range appear as single points, unverified); today line and color; header labels per zoom; dependencies; snapping; keyboard and screen-reader support; mobile; group spans. No Notion community complaints found in search.


## 5. Asana Timeline (brief)

Sources: [Asana Help, Timeline](https://help.asana.com/s/article/timeline) (body did not load in fetch; facts below are from a search summary of it), forum threads [How to show unscheduled tasks](https://forum.asana.com/t/how-to-show-unscheduled-tasks-in-timeline-view/970781), [Tasks not appearing in timeline view](https://forum.asana.com/t/tasks-not-appearing-in-timeline-view/329067), [Only sections shown](https://forum.asana.com/t/only-sections-shown-in-timeline-view-but-tasks-assigned-to-those-sections/121693), [Inconsistent dragging of tasks](https://forum.asana.com/t/inconsistent-dragging-of-tasks-in-timeline-view/367144).

Reported (not verified against the full article):
- Tasks with no due date sit in an Unscheduled panel on the right; it can be hidden by an arrow or a toolbar toggle. Dragging a task from the panel onto the grid sets its dates; dates can also be added from list or board view. This is the clearest pattern for undated items among the five products.
- A section shows on the timeline only if it has a due date (forum finding, unofficial).
- Forum complaints: tasks not appearing, and inconsistent dragging.

Not found (unverified): zoom levels and headers, today line, snapping, keyboard, screen reader, mobile.


## 6. Accessibility: published guidance for Gantt and timeline charts

Sources: [WCAG 2.2 Understanding 2.5.7 Dragging Movements](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html), [ARIA APG treegrid pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treegrid/), [DHTMLX WCAG 2.2 AA Gantt](https://dhtmlx.com/blog/build-wcag-2-2-aa-compliant-gantt-charts-grids-and-spreadsheets-with-dhtmlx/), [Syncfusion JS Gantt accessibility](https://help.syncfusion.com/gantt-sdk/javascript/gantt-chart/accessibility), [Accessible Data Interfaces, grids](https://www.accessible-data-interfaces.com/accessible-data-tables-grid-systems/). Bryntum's Gantt docs page I fetched had no accessibility content (unverified for Bryntum).

Verified:
- WCAG 2.5.7 (AA): anything done by dragging must also be doable with a single pointer without dragging. Exceptions: dragging that is essential, and browser-controlled behavior such as native scrollbars. A drag on a bar to set dates is not essential, so it needs an alternative.
- Structure: the dominant published model is a grid pair, not a flat list. The left side is a grid or treegrid of rows; the right side is the chart. APG treegrid: role="treegrid" on the container, row, and columnheader/rowheader/gridcell; aria-expanded on parent rows only; aria-label or aria-labelledby for the name; aria-rowcount/rowindex when virtualized. Keys: Up/Down move rows; Right expands or enters cells; Left collapses or leaves; Enter toggles or activates; Home/End and Ctrl+Home/End jump; Page Up/Down move by a set count; Tab leaves the grid. A secondary source says use grid for flat rows, treegrid when rows expand, with aria-level, aria-setsize, aria-posinset (third-party, not normative).
- Syncfusion: grid, gridcell, columnheader, toolbar, dialog roles; aria-label on timeline cells, taskbars, dependency lines, and event markers; aria-expanded on parents; aria-selected; aria-describedby for tooltips and errors. Keys: Alt+J focus chart, arrows move selection, Home/End, Ctrl+Up/Down collapse or expand all, Ctrl+Shift+Up/Down for the selected row, Enter saves, Esc cancels. It lists no keys to move or resize a bar in the chart. Syncfusion rates its own WCAG 2.2 and screen-reader support "Intermediate" and admits limits on dependency visuals.
- DHTMLX: enable keyboard navigation (row mode, or cell mode); Tab order grid, then other cells; Home/End and arrows inside. Default keys for moving or resizing bars are not provided; apps add shortcuts. The drag alternative is a modal lightbox editor (dates, duration) and inline cell editing, including typing predecessor task codes instead of dragging dependency lines. Row labels summarize type, name, start, end, progress; each bar has its own label. Persistent 2px focus indicator, stays visible in Windows High Contrast. ARIA live regions announce changes without moving focus. A text description backs resource workload charts so height and color are not the only carrier.

Gaps: no published, agreed key chord for "move this bar by one day." Vendors fall back to a date editor dialog or date inputs. Screen-reader announcement wording for date changes is vendor-specific. Not verified in a real screen reader by me.


## 7. What to take, what to avoid

Take:
- Keep the item list beside the timeline (Notion, Jira, Syncfusion, DHTMLX): the list is the accessible and mobile fallback, and the chart is a second view of the same rows.
- Show undated items instead of hiding them. Asana's Unscheduled panel is the model; Jira and Asana both lose items silently, and users file threads about it.
- Offer a non-drag way to set dates on every bar: a date editor in a side panel (Jira) or dialog (DHTMLX), plus editable date cells in the list. This satisfies WCAG 2.5.7.
- Zoom Month / Quarter / Year with Today and prev/next (GitHub, Linear, Notion); keep Today a single key and button. Add arrows on rows that sit outside the visible range (Notion).
- Milestones as markers on the bar or axis with a shape that is not color alone (Linear diamonds, GitHub markers); group nearby ones.
- Bar text: a title, plus status and assignee at wider zoom (Jira). Allow broad dates like month or quarter (Linear) where a project's start is unsure.
- Use treegrid/grid semantics on the list side, aria-expanded on parents, a name on the container, live-region announcements for date changes, a persistent focus ring that survives High Contrast.

Avoid:
- Bars that only exist when two fields are filled, with no explanation (Jira child items, undated Asana sections).
- Drag as the only edit path, and a bar that cannot be changed because an admin field is off (Jira Due date thread).
- A bar whose dates silently follow another source (Jira child bars follow the sprint).
- Color alone for today, status, or overlap (Jira red dependency lines).
- Treating the chart as a single image or role="img" with no per-bar labels.
- Copying docs claims for today-line color and keyboard behavior: none of the five vendors documents them, so test the live products before saying what they do.
