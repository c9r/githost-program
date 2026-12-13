# Critters, the kit palette and the warm neutrals, as one look (critter-preview, 2026-12-12)

The landing branch `proposal/design-director/critters`, rebased on main after /8a landed. The critters
are on the ink-wash ground (`--critter-ground`: `color-mix(in oklab, var(--fg-default) 4%, transparent)`,
one rule for every surface), with the night glow as drawn. The kit's role palette is at token level:
follow (#19648c / #8fe3ff) for links, refs that link, focus and the current tab; kind inks; the amber
primary as a fill only; the kit's attention, a step darker by day (#ad390a) so it is ≥ 4.5:1 on every
warm surface. The neutrals are today's warm set.

- `overview-1440-*`, `people-1440-*`, `pr-1440-*` (PR #11): 1440 wide, 1x (real size), full page, light and dark.
- `feed-rows-2x-*`: the Overview's first Lately rows at 2x.
- `404-1440-*`, `front-1440-*`, `overview-390-drawer-*` (the drawer open at 390, 2x): the other contexts.
- `tile-samples.json`: every visible critter on Overview, People, PR, Agents, 404, front and the 390
  drawer, day and night. Each one's ring median against the median of the surface 2–4px around it.
  By day, 0 of 66 tiles are brighter than their surface (each is 4% ink darker: on a #fefdfb card
  the tile is rgb(245,244,242)). By night each is a hair lighter, more where the glow is lit.
- `axe.json`: axe-core 4.14.1 on Overview, Repositories, People, PR #11, Agents, an agent's page and the
  signed-out front page, light and dark: 0 violations.
- `contrast.json`: follow, the inks, attention, focus and the tab line on every warm surface, plus the
  text on the amber, follow and attention fills. Everything is ≥ 4.5:1 except the kind inks on
  `--bg-active` (person 4.38, agent 4.27 by day), the pressed-control fill, where no kind is written.
- `shoot.ts`: the shoot (serve, seed, screencast captures, samples; `AXE=1` for the axe pass).
