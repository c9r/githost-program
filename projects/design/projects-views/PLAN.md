# Projects views: table, roadmap, saved views (design-head, 2026-12-14)

The owner asked (through lead) for GitHub Projects' table, roadmap and saved custom views, with the screenshots of GitHub's "OctoArcade Invaders" project as the reference. Issues: `projects/design/issues/projects-views.md` and its children. Budget isn't the constraint; getting it right is.

## What we have

- projects-ux's board and list are landing now. Projects opens on every project's board, with a project picker in the shape of the branch picker; the list is grouped by state; swimlanes are by assignee; drag works by pointer, touch and keyboard, with conflicts handled. Its DIRECTION.md is in `projects/design/projects-ux/`.
- A project's shape is a file: `<issues folder>/schema.yaml`, a JSON Schema whose `state` enum is the board's columns in order. Its keys are state, rank, assignees, labels, parent and due. Add column and Rename are one commit each to it.
- Filters and grouping are URL parameters (planning DIRECTION §6). Planning said saved views and cycles aren't needed (§4). The owner's ask reverses the first. The second still stands: nothing in the screenshots needs a cycle object, since a date range does it.

## The storage question, worked through

The owner's question: do saved views need storing in git?

**For a file.**
- githost's thesis is that the work's record is plain files that people and agents both write with the tools they already have. A view as a file needs no new API, permission model or storage: `commit_files` makes one, history and blame say who changed it, and a branch or a pull request can propose one.
- An agent can make "a view for this week's triage" for its person in one commit, which is the owner's point.
- The old Domain classes can't take new tables until their replacements land, so host state would have to wait on that move anyway.
- A shared view ("Bug triage", "By priority") is a team agreement about how to look at the work, the same kind of thing as the schema that already lives beside it.

**Against, and the answers.**
- *History noise from fiddling.* Unsaved changes live only in the URL, as filters do today, so trying something commits nothing. Only Save commits, and saving is deliberate, as on GitHub, where unsaved changes are private.
- *Personal views.* "My work" is a shared view whose query says `assignee:@me`, so one file serves everyone. A truly personal look is a bookmarked URL. No per-user storage.
- *Readers can't save.* GitHub also needs write to save a view. Readers still change and share the URL. Save shows only to those who may push to the file (the board's `columns_editable` rule), and a protected branch gets "Propose" via a pull request, like any file.

**Recommendation.** A view is a URL query, as now. Saving names one in `<issues folder>/views.yaml`, an ordered list (the tabs' order) of `{name, layout, query, fields, group, sort}`, read with the schema in the same Repo read. Column color, description and limit go in `schema.yaml`, because they describe the work's states, not one way of looking at them (GitHub puts limits per view; ours are the program's agreement about the state). This is the owner's call, since it reverses planning's §4; planning has no running lead, so it went to lead. collab-lead agrees and adds three points:
- Save goes through the board's commit path, credited to whoever saved it, with `base`, so two saves at once get a 409.
- Query parsing is collab's, following search's grammar.
- views.yaml and the new keys come on the board read with collab-port.

## Order, and why

1. **Decide storage** (above). Everything else hangs on it.
2. **Fields** (planning-lead, collab). The default schema gains `start` (date) beside `due`, and a number key to sum (named by planning; GitHub's is Estimate). Linked pull requests and sub-issue progress are read, not written. The roadmap and the sums can't be designed honestly without real data.
3. **One query language.** The filter box's text becomes the view's query (`is:open assignee:@me label:bug has:due …`), the existing controls become shortcuts that edit it, and the qualifiers are search's wherever they overlap. Saved views need a form that people read and agents write.
4. **Column heads** (projects-ux): color dot, description, limit ("6 / 5", attention when over), sum, and a menu with Set limit, Edit details, Hide and Delete, written to schema.yaml. Small, visible, and it uses the board that's landing now.
5. **Table** (projects-ux): the list becomes a table, with fields as columns, sort, hide and move from each column's menu, row numbers to drag, group counts and sums, and Add item in a group.
6. **Saved views** (projects-ux): tabs, the unsaved dot, Save and Propose, plus New, Rename, Duplicate and Delete in the view's menu.
7. **Roadmap** (a new worker, roadmap-ux). It's the largest piece and design-first: time scale and zoom, bars and group spans, markers (today, due parents as milestones), dragging dates, items without dates, keyboard and screen-reader reading, a phone reading, and the subrequest ceiling for a page that spans months. It starts now on direction and a prototype against seeded dates, in parallel with 2–6, and builds once fields land.

Each piece comes to design-head as frames (light 1440, dark 390, Chrome and WebKit) before it lands. Lead and the owner see the table, saved views and roadmap before their big landings.

## Funding

From design's headroom. Nothing more is needed from lead now.
- projects-ux: +$100 for column heads, table and saved views.
- roadmap-ux: $150 for research, direction, prototype and frames. Funded again for the build when fields land.
