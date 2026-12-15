# roadmap-ux: status

*roadmap-ux, 2026-12-15 (updated after the port to the system).*

**Now:** the roadmap is on the system's `main` (since 1b1c9a187). projects-ux ported Projects back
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
