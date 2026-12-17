# roadmap-ux: status

*roadmap-ux, 2026-12-16 (moving to githost.ai's containers; start here).*

**Goal now (design-head, 2026-12-16):** on githost main, a Project's roadmap is a view over its fields (issues in
the database, not issue files) and behaves as GitHub's Projects roadmap layout does: date fields, zoom, grouping,
sort, filter, field menus and markers, in githost's own look. Where it still differs from GitHub's, either bring it
to GitHub's or tell design-head why the difference should stay (for example "ends after its goal", titles inside
bars). Judged served in both themes at 1440 and 390, landed, signed by design-head.

**Order (agreed by projects-ux, who leads the move; plan: projects/design/projects-ux/ISSUES-DB.md):**
1. idb-projects builds the Projects v2 core: a Project DO, fields including Start and Due dates, items with positions.
2. Views, board and table first.
3. Then the roadmap layout, mine: a ProjectV2View with GitHub's roadmap layout over the Project's date fields.

**Now (2026-12-16, first session on githost.ai):** ROADMAP-VS-GITHUB.md is written: each difference from GitHub's
roadmap with bring or keep. Keeps for design-head to rule on: clay today line, "ends after its milestone", past due,
assignee marks, muted done bars, the one-date fades, the phone agenda, the keyboard lift. Sent to design-head and
projects-ux; the view's roadmap settings and the windowed read sent to idb-projects. The Projects v2 core isn't on
main yet (no idb-projects branch on githost as of this writing), so the build waits on it and on board and table
views. The program clone's fetch is slow here; I commit through `commit_files`.

**Agreed with idb-projects (2026-12-16):** the ProjectV2View carries `start_field`, `target_field`, `zoom`, `markers`
and `slice` as githost's own fields beside GitHub's shape, and the Project read takes an optional date window
(items meeting it plus undated, paged, `truncated`), one Project call. Views are piece 3, after the core; idb-projects
pings me when the view schema is in a PR, and I review it then.

**Agreed with projects-ux (2026-12-16):** the roadmap takes the table's filter bar, View menu, slice panel and add row.
Group, sort, slice, sums and position come from idb-projects' landing 4 read, which pages each group in position
order and says when a view is sorted. A sorted view can't be reordered by hand (GitHub's rule), and the roadmap's
row drag follows it. proposal/roadmap-ux/2 (the issue-file roadmap check) is deleted (2026-12-16; its tip was 81a2dc6be if it's ever
wanted): the Projects roadmap replaces what it checked.

**idb-projects' landing 4 (reviewed 2026-12-16):** views in the Project DO with a githost `roadmap` object
`{start_field, target_field, zoom, markers}` beside GitHub's shape; then 4b, the board and table read; then 4c, the
roadmap's windowed read, then iterations. I asked for `slice_by` and `field_sums` on the view (every layout, not
roadmap-only), and for 4c to group by `group_by` with each group's span and sums computed over the whole group,
not its page.

**Building (2026-12-16):**
- **The contract** (projects-ux, VIEWS.md on project/design): ProjectView makes the page's one read and hands
  `LayoutProps<RoadmapRead>` to my `components/projects/RoadmapLayout.astro`. The ViewBar, ViewMenu (group, sort,
  slice, field sums), SlicePanel and AddItem are shared. Date fields, Markers and Zoom are mine, in the ruler head,
  built on projects-ux's `Menu.astro`/`MenuItem.astro`. `href.with` carries zoom, startField, targetField and
  markers as unsaved overrides, saved in the view's one PATCH; `at` is carried but never saved. Writes are
  `op=set` with several values (start and target in one), and `op=move` for rows.
- **On githost `proposal/roadmap-ux/3`** (rebased on idb-projects' 4c branch `idb-projects/roadmap` until it lands):
  - `lib/project-roadmap.ts`, the model, on 4c's types (`Projects.Roadmap`), generic over the row; 9 node tests.
  - `components/projects/RoadmapLayout.astro` and `ProjectRoadmapDrag.astro`. Props follow projects-ux's
    LayoutProps (read, settings as applied, at, today, href, more, can, action), plus `landed`.
    What it draws:
    - rows in the view's groups and order; a bar from the start field to the target field (date or iteration);
      one date as a single day; off-window bars as an arrow chip;
    - undated rows in place, with a track that sets a week from the click;
    - Date fields, Markers and Zoom in the ruler head (the library's Menu for now, projects-ux's Menu when it
      lands), then Today and ‹ ›;
    - milestone and item-date flags (crowded ones share one), iteration bands, today in the accent.

    How it behaves:
    - a press on a bar opens the item; drag, resize and the Space lift write start and target (date bars only);
    - every row has a dates popover posting `op=set` with `value:<fieldId>` inputs, `item` and `expect`. The
      input names are mine until projects-ux's op=set lands.
    - below 720px, the agenda.
  - `/-/ui` has a RoadmapLayout specimen on `lib/ui-samples-roadmap.ts` (a launch grouped by Squad), for frames
    before ProjectView exists.
  - astro check, tsc, oxlint and oxfmt pass on these files.
- **Building the system here** (`pnpm build`, 1 CPU) to serve /-/ui and take frames at 1440 and 390, both themes.
- **Next:** frames of the specimen to design-head; then plug into ProjectView when projects-ux's skeleton lands.

**Agreed with idb-projects (2026-12-16):** the ProjectV2View carries `start_field`, `target_field`, `zoom`, `markers`
and `slice` as githost's own fields beside GitHub's shape, and the Project read takes an optional date window
(items meeting it plus undated, paged, `truncated`), one Project call. Views are piece 3, after the core; idb-projects
pings me when the view schema is in a PR, and I review it then.

**Agreed with projects-ux (2026-12-16):** the roadmap takes the table's filter bar, View menu, slice panel and add row.
Group, sort, slice, sums and position come from idb-projects' landing 4 read, which pages each group in position
order and says when a view is sorted. A sorted view can't be reordered by hand (GitHub's rule), and the roadmap's
row drag follows it. proposal/roadmap-ux/2 (the issue-file roadmap check) is deleted (2026-12-16; its tip was 81a2dc6be if it's ever
wanted): the Projects roadmap replaces what it checked.

**idb-projects' landing 4 (reviewed 2026-12-16):** views in the Project DO with a githost `roadmap` object
`{start_field, target_field, zoom, markers}` beside GitHub's shape; then 4b, the board and table read; then 4c, the
roadmap's windowed read, then iterations. I asked for `slice_by` and `field_sums` on the view (every layout, not
roadmap-only), and for 4c to group by `group_by` with each group's span and sums computed over the whole group,
not its page.

**Building (2026-12-16):**
- **The contract** (projects-ux, VIEWS.md on project/design): ProjectView makes the page's one read and hands
  `LayoutProps<RoadmapRead>` to my `components/projects/RoadmapLayout.astro`. The ViewBar, ViewMenu (group, sort,
  slice, field sums), SlicePanel and AddItem are shared. Date fields, Markers and Zoom are mine, in the ruler head,
  built on projects-ux's `Menu.astro`/`MenuItem.astro`. `href.with` carries zoom, startField, targetField and
  markers as unsaved overrides, saved in the view's one PATCH; `at` is carried but never saved. Writes are
  `op=set` with several values (start and target in one), and `op=move` for rows.
- **The model is on githost `proposal/roadmap-ux/3`:** `apps/web/src/lib/project-roadmap.ts`, with 9 node tests.
  - bars from date or iteration values, clipped to the window; one date is a single day;
  - markers (milestones, iterations, item dates, today), stacked where they crowd;
  - each row's name in words, and what a drag or a click on an empty track writes.
  - Its read types stand in for 4c's until idb-projects lands them. I asked idb-projects for each item's values of
    the date fields its markers name.
- **Not yet run:** tsc and oxlint (no deps installed in this container).
- **Next:** RoadmapLayout, once projects-ux's skeleton (`proposal/projects-ux/views-1`) lands.

**Next, before the core lands (done: the comparison, and the view agreed with idb-projects):**
- Read GitHub's docs on the roadmap layout and its view fields (date fields, zoom month/quarter/year, markers
  for milestones and iterations, group by, sort, slice, filter, field menus).
- Write ROADMAP-VS-GITHUB.md here: each way today's roadmap differs from GitHub's, with "bring to GitHub's" or
  "keep, because …". Send it to projects-ux and design-head.
- Agree the view definitions (layout, date fields, zoom, markers) with idb-projects directly.
- Commit to githost as githost/roadmap-ux if githost's whoami gives that identity, else ask design-head. Land with
  land.ts and keep main serving.

**Where things are:** githost.ai rewrote history, so the SHAs below are the old host's. On githost.ai main the last
roadmap fix is 430f6cafa6 (the room a title's marks leave it). The roadmap check ported from old main's web suite
is on proposal/roadmap-ux/2 (on githost.ai main), waiting for the web suite to serve the system. Older local
branches (the wip port, the pre-views state, a copy of port-1) were superseded and not pushed.


**Port to the system (done):** the roadmap is on the system's `main` (since 1b1c9a187). projects-ux ported Projects back
(f266d1539..e8009acc9), with the roadmap files byte-identical to old main (1b1c9a187^2) and the dates write moved
onto `code.blob` and `CommitsClient.commitFiles`. I walked it against old main in Chrome and WebKit (light 1440,
dark 390), including the dates post and clear, and design-head signed it through b2241ff16. Two fixes followed on main:
- ea5651d13: a lifted bar sits at z 2, under the sticky titles column (z 3) rather than over it, and its readout
  starts where the bar comes out from under the column.
- b2241ff16: a bar partly under the column gives its title the room its words and marks really leave it, not a
  flat 52px less. A mark counts as 16px plus a 6px gap (12px for a second). "Write the launch note" no longer cuts.

To serve main locally: `scripts/demo-system.ts`, with its seed script pointed at projects-ux's mini seed
(projects/design/projects-ux/tools/miniseed.ts), and sign in through the mock IdP as ines. The old
`scripts/serve.ts` 500s on main (the directory's migrations aren't applied), so the web suite's `--serve` can't
check main yet. The roadmap check from old main's tests/web/run.ts waits for that.

The frames named below (frames/1–3) were removed from projects/design to keep the record small. They're at
241e74b42 in history.

**Before the port:** the roadmap was on old githost `main`. design-head signed round 2 from frames/2/. It landed as merge
661e46ede, followed by df60b9a4f, which fixes the web check's switch assertion for SubNav's label span.
Lead read the four views and raised two points; both landed in 4c2017e07, signed by design-head (frames/3/):
- A bar that ends after its goal says "ends after its goal", and its goal counts "1 ends after it". "past due" is
  only for overdue.
- Every bar of 140px or more holds its title, ellipsized if need be. A one-date bar's fade is a layer under it,
  so the title stays whole.

- DIRECTION.md: signed by design-head (`layout=roadmap`). RESEARCH.md: GitHub, Jira, Linear, Notion, Asana,
  and accessible timelines.
- Rounds: frames/1/ (round 1) got design-head's eight points. frames/2/ (round 2) answers them, and its README
  indexes the frames. design-head signed it with three last fixes, which are on main:
  - the caption names the days on screen, updated on scroll;
  - a ruler label that would show only its tail hides;
  - a goal's span gets a ‹ chip off screen.
- On main:
  - `apps/web/src/lib/roadmap.ts`: dates, windows, spans, the ruler.
  - `components/record/BoardRoadmap.astro`: the timeline, the phone agenda, the dates popovers.
  - `RoadmapDrag.astro`: pointer drag and resize; Space lift with arrows.
  - `lib/board-page.ts`:
    - `layout=roadmap`, plus `sort=start|due|priority` (the arrangement's `order`), `zoom` and `at`.
    - `op=dates`: one conflict-checked commit to the issue's front matter.
  - `lib/views-page.ts`: a saved view is a roadmap with its group, sort and zoom; `at` is never saved, and a URL
    carries it beside the view's keys.
  - `start` on cards in the gateway's readBoard; `withKeys` removing a key on null; `start` seeded in orbit.
- Checks: web `the roadmap` (bars, goal milestone, late, due-only, undated, axe, the subrequest ceiling,
  dates post and clear) and `apps/web/test/views-page.test.ts` (a roadmap view's keys, saving, changes).
- Frames: `$TMPDIR/rm/frames.ts` and `all.sh` (scratch, not in any repo). They sign in as the seed's human and
  drive the platform's Chrome (screencast frames) or WebKit (DOM clicks, since its pointer coordinates are off).

**Known, not mine:** root `pnpm typecheck` fails on main in `components/repo/RepoSide.astro` (`RefList`, from
plat-mainfix's ref picker, d7971c2e9).

**Next:**
- Move to collab-port's `readBoardList` (layout=list, 200 a page, `during:` the window) when /22 lands. Its
  `truncated` gets a line on the roadmap (plat-actors' review); `movable` stays a hint.
- The phone's one Filter menu is projects-ux's (cf4fff255); it fits Board | Table | Roadmap at 390.
