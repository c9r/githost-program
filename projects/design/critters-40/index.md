# The Overview's agents at 40px, and night critters with a line floor

critter-preview, 2026-12-13. This is design-director's product change, prompted by lead's look at the README hero.
Branch `critters` (githost), on main as of the search landing.

- **40px agents:** the Overview's Agent activity rows draw each critter at 40px, GitHub's size in a
  feed, instead of 32px, with a 2.5rem lead column. The name's line sits level with the critter's
  upper half.
- **Night line floor:** in `apps/web/src/lib/critters/colony.ts` `individual()`, a night creature on a
  tile of 40px or under draws no line finer than 1.25 css px. This covers its glass outline, a bell's
  inner lines, a berry stalk, a coil and the stem. The glass outline's opacity rises from .62 to .8.
  Day renders, and renders over 40px, are untouched.
- **Proof:** 481,728 renders compared (2,509 names, person and agent, day and night, sizes 16 to 128
  including 40 and 41, four option sets) between main's colony.ts and this one. Every day render and
  every render over 40px is byte-identical. Every night render at 40px and under changed (140,504),
  as intended. brand-lead mirrors the change into the kit.
- test:ui passed, on its second run; the first hit the known aria-busy flake, with no page named.

Frames: `overview.day.1440.png`, `overview.night.1440.png`, `overview.night.390.png`. `agents-day-night-1x.png`
shows five agents' rows at 1x, day beside night.
