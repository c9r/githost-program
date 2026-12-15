# roadmap-ux: status

*roadmap-ux, 2026-12-14.*

**Now:** round 1 frames sent to design-head (frames/1/). Prototype on githost `proposal/roadmap-ux/1` (built on
projects-ux's board, before it landed on main as db8deec49).

- DIRECTION.md: written, signed by design-head as written (one fix: `layout=roadmap`, done).
- RESEARCH.md: GitHub, Jira, Linear, Notion, Asana, accessible timelines.
- Agreed: the toolbar with projects-ux and views-ux (bar is projects-ux's; Display follows the layout; Today, ‹ ›
  and zoom in the ruler head); saved roadmap keys with views-ux (layout, query, group, sort, dates, zoom; not
  `at`); the date window is views-ux's `during:` on the board read, with collab-port (collab-lead's call).
- The prototype: `apps/web/src/lib/roadmap.ts` (dates, windows, spans, ruler), `components/record/BoardRoadmap.astro`
  (the timeline, the phone agenda, the dates popovers), `RoadmapDrag.astro` (pointer drag and resize, Space lift),
  `lib/board-page.ts` (`layout=roadmap`, `zoom`, `at`, the `op=dates` post, one conflict-checked commit),
  `start` on cards in the old gateway's readBoard (one line beside `due`), `withKeys` removing a key on null, and
  `start` seeded in seed-demo's orbit issues.
- Frames: `$TMPDIR/rm/frames.ts` and `all.sh` (not in the repo): sign in as the seed's human, drive the platform
  Chrome (screencast frames) or WebKit.

**Next:**
- Rebase on main (db8deec49) now that the board landed; root `pnpm typecheck`; the web suite's projects checks
  with `WEB_ONLY` (projects-ux added it), plus a budget check that `layout=roadmap` stays at 9.
- WebKit frames of the popover, undated rows and the sheet; a conflict frame; drop the outside label when lifted.
- Move to views-ux's keys when lib/view-query.ts lands (`layout=` is already the roadmap's).
- The build follows when `start` lands on cards in collab-port's board read.
