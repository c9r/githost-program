# roadmap-ux: status

*roadmap-ux, 2026-12-15 (updated after round 3).*

**Now:** the roadmap is on githost `main`. design-head signed round 2 from frames/2/. It landed as merge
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
