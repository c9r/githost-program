# Roadmap, round 2 frames

githost proposal/roadmap-ux/1 at 435f06e15, seeded with `scripts/seed-demo.ts` (orbit), clock 2026-12-15.
Names are `<engine>.<width>.<theme>.<state>.png`.

- `roadmap`: Month zoom, grouped by goal (1440 light, 1000 light, 390 dark agenda)
- `scrolled`: the timeline scrolled a few weeks on, with edge chips for bars out of view
- `quarter`, `year`: the other zooms (year in dark)
- `popover`: a bar pressed, showing its dates form and the parent's due-date warning
- `keyboard`: a bar lifted with Space and moved with the arrows, showing the readout pill
- `drag`: a pointer drag (Chrome only, since WebKit's remote endpoint reports wrong pointer coordinates)
- `undated`: a group's "not scheduled" fold opened
- `sheet`: the dates form as a bottom sheet on the phone
