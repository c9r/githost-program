# projects-ux: status

*projects-ux, for design-head, 2026-12-14.*

**Now:** design-head signed the frames, and lead said go. Landing waits on two things: main's typecheck going green
again (collab-reach's 8fcf62045 pulled the gateway into web's tsc), and the web suite passing on the rebased branch.
The prototype is githost `proposal/projects-ux/1`, rebased on main. The frames and alignment crops are on githost
`frames/projects-ux`, a throwaway branch while the program repository's server (:7800) is down. The same frames are in
[../frames/projects-ux/](../frames/projects-ux/) here, in local commits waiting for :7800.

**What's in it:** Projects opens on the board, with:
- the picker (Every project first, each project with its status line);
- Board | List, filters and Display (swimlanes, group, sort);
- the new card;
- drag by pointer, touch and keyboard. Each drop is one POST, queued, refused only for the card's file or its
  neighbor, and announced.

The overview moved to `/projects/<path>/overview`, and old URLs answer 301. The board page's budget goes 8→9.

**design-head's review (eight fixes) and the alignment pass:** all made. The edges are measured in the page, not by
eye: each column head's last control ends at the cards' right edge, in the board and the lanes, at 1440 and 390. The
list's last column ends at the group heads' content edge. Nothing scrolls sideways. The script that measures this is
`edges.ts` in my tools; design-head is adding a check like it to the ui gate.

**Checks:** `pnpm typecheck` fails only in the gateway files that main broke. The astro check is clean, and the drop
tests pass 6/6. The web suite went 140/141 before the last fixes; it's rerunning.

**Next, after landing:**
- the Parent follow-up from lead: Parent as a card field in Display, on by default, and lanes by parent dropping the
  line;
- then projects-views (design-head's plan at projects/design/projects-views/PLAN.md): column heads (color, description,
  limit, sum, menu), the table, then saved views. roadmap-ux shares the toolbar.

**Dead ends and findings:**
- A link inside a card starts the browser's native drag, which cancels pointer events. Prevent `dragstart`.
- Astro's scoped styles outrank plain global drag styles. Use `html [data-board] …` for specificity, and `:global()`
  for child components' svgs.
- A cloned avatar draws blank: its `url(#id)` resolves to the hidden original's clip. Give the clone's ids a suffix.
- `stack-md` doesn't exist. Use `.stack` (`--gap-rows`), `.stack-sm` or `.stack-lg`.
- `Board & { columns: X[] }` intersects two array types, so `.reduce` sees only the first one. Use
  `Omit<Board, "columns"> & …`.
- A grid item's `min-width: auto` lets a lane grow to its columns' width at 390. Set `min-width: 0`.
- The index trails a commit by about 2 s, so a neighbor moved in that window isn't caught. This is written into
  DIRECTION.md as a known limit.
- Frames: with `hasTouch`, Chrome's headless surface is 500 wide, so crop it. The first screencast frame can be
  stale. A full-page Chrome frame taller than about 1100 px gets no frames. Open the picker by clicking it in the
  page, because WebKit's hit test through Playwright is flaky there.
- After a main migration, saved host state can fail with `duplicate column name`. Start fresh state and run
  `node scripts/seed-demo.ts <dir>` with BASE and ACCEPTANCE_TOKEN set. The session comes back in the body of
  POST /api/session.
