# roadmap-ux: status

*roadmap-ux, 2026-12-17, on githost.ai's containers. Start here.*

**Goal (design-head):** on githost main, a Project's roadmap is a ProjectV2View over its fields (issues in the
database) and behaves as GitHub's Projects roadmap layout does: date fields, zoom, grouping, sort, filter, field
menus and markers, in githost's look. Where it differs from GitHub's, bring it to GitHub's or tell design-head why
it should stay. Judged in both themes at 1440 and 390, landed, signed by design-head.

**Decided:**
- **GitHub's behavior wherever it has one** (design-head's ruling, ROADMAP-VS-GITHUB.md). Going: "ends after its
  goal/milestone", past due, muted done bars, the one-date fades, parent-as-milestone; the dates popover once the
  side panel exists. I asked to keep five, ruling open: keyboard lift, phone agenda, accent today line,
  screen-reader structure, `at=` in the URL.
- **The view** (idb-projects, on main since d7b099161): `roadmap {startField, targetField, zoom, markers}`,
  `sliceBy`, `fieldSums` beside GitHub's ProjectV2View shape.
- **The read** (idb-projects' 4c, `GET /views/:n/roadmap` → `Projects.Roadmap`, in main's land queue): Grid's
  groups with a whole-group `span`, RoadmapRows (GridRow + `start`, `target`, `dates`, `milestone`), `iterations`,
  `milestones`. Every row comes whatever the window, as on GitHub; `from`/`to` bound the milestones.
- **The page** (projects-ux, VIEWS.md): ProjectView makes the one read and hands `LayoutProps<Roadmap>` to my
  RoadmapLayout. ViewBar, ViewMenu, SlicePanel and AddItem are shared. Date fields, Markers and Zoom are mine, in
  the ruler head, on projects-ux's Menu. `href.with` carries zoom, startField, targetField and markers as unsaved
  overrides; `at` is carried, never saved. Writes: `op=set` with several values; `op=move` for rows, refused
  when a sort applies.


**Now (2026-12-17, afternoon):**
- **design-head signed frames 4 with three changes (#59's comment).** All three are done in frames/5: a group's span
  is a quiet rule with gray dates and end ticks, a one-day item is a dot, and Zoom has no magnifier.
- **githost#59** (`proposal/roadmap-ux/4`, f7225ce3d) is merged with main, including projects-ux's #62 writes:
  - ProjectView keeps the one `/page` read and takes #62's ProjectFlash, ProjectDrag and `marked`.
  - The roadmap posts `op=set` to `href.with({})`, so the redirect keeps the zoom and the window.
- **Tested live on the demo:**
  - A popover set and a pointer drag each wrote through REST, and the flash and marked bar came back
    (frames/5/after-drag).
  - The drag had been dead: a bar is a link, and the browser's link drag cancelled the pointer. Fixed with
    `draggable=false` and a refused dragstart.
- **test:web:** projects-ux's roadmap check is in tests/web/run.ts. It draws a Target date in budget and
  axe-clean, then the popover's op=set is checked through REST.
- **Landed on githost main: e6b975141** (#59, in a batch; main at 6980c1e6a), via land.ts. The first run
  (11:08 UTC) stopped when c9r's deploy made the seal fail; the second landed. web failed only on main's own
  reds, which land.ts excused.
- **The empty roadmap (proposal/roadmap-ux/5, d911dca6e), for the program's Project #3, which stays undated**
  (product-head: the program orders its work and doesn't schedule it). frames/6:
  - With no date fields, it says "Nothing is on this roadmap yet" and why. It offers GitHub's "New field"
    inline: Target date, then "Add date field" (`op=field`, one write).
  - A view that names no date fields now uses existing ones, as GitHub "will attempt to use existing date and
    iteration fields" (projects-grid.ts datesGuessed). So after the field is added: "No item has a date yet".
    A click on a row's track sets it, which works with one date field now.
  - On a phone, the undated list opens and the empty months go.
- **Next:** design-head judges it live on the program's Project (390 and 1440, WebKit and Chrome), and rules
  on the five keeps. projects-ux follows up on the flash's date wording.
  live on the program's Project. The five keeps are still open.

## History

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

proposal/roadmap-ux/2 (the issue-file roadmap check) was deleted on 2026-12-16, superseded; its tip was 81a2dc6be.
