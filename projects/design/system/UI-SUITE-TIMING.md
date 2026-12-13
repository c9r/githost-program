# The ui suite's time, measured (2026-12-12, design-system)

`pnpm test:ui` (tests/ui/run.ts --serve --rule all --every-page) on this machine, engine already built.

| phase | before (main 7b07b3e4) | after (main 932da5e9) |
|---|---|---|
| serve to ready | 35–43 s | 43 s |
| seed (seed-demo + seed-ci) | 158–174 s | 158 s |
| checks | 462 s, 524 views (light and dark, 1440 and 390) | 110 s, 262 views (light, 1440 and 390) |
| total | 861 s | 313 s |

Per page, one browser context, 116 pages at 1440 (Chromium): load 0.28 s, overflow check 0.09 s,
opening every `<details>` 0.31 s, baseline rule 0.04 s, inset rule 0.05 s.

What changed:
- Signed-out pages got a context of their own (they used to clear the shared context's cookies),
  so each view measures six pages at once: checks 462 s → 273 s. The rest is bound by the one local
  server (page loads and island hydration).
- The checks measure geometry, which the moods share, so the gate measures by day; axe checks
  contrast in both moods in apps/web/test/ui.test.ts. 273 s → 110 s.

Left: the seed is now half the run. critter-preview is profiling seed-demo.ts and seed-ci.ts to make
the same data faster (concurrent pushes, batched git work, shorter polls); run.ts needs no change.
A build adds about 80 s (cargo) when the engine changed; the gate runs prebuilt.
