# The shooting tool (scripts/ui-shots.ts, tests/ui/capture.ts)

*critter-preview, 2026-12-12. Landed on githost main 9f75d6ac.*

## What it does now
- `tests/ui/capture.ts`: one screencast frame per view, never a screenshot (a screenshot holds the host machine's display awake). A whole page is one frame, the window sized to it. Past `MAX_FRAME` (8000 device px), or at 2x, the region is drawn through `Emulation.setDeviceMetricsOverride`'s viewport, in bands, and stacked; the layout stays at full height, so sticky things sit where they do on the whole page.
- `scripts/ui-shots.ts --shoot`: every page in ui-pages.ts, light/dark × 1440/390, four at once (`--workers`), each with a caption band (page, githost commit, day or night, width). `--readme`: the README's seven images only, **no band** (the owner, via lead: README images are the product shown to the world; bands are for review shots). `--states`, `--rows` only when asked.

## What went wrong on the way, and why it's built as it is
- A window much taller than about 8000 px gets no screencast frame at all: hence the bands.
- With several windows at once, a resize now and then isn't applied, and the frame is the old size. Frame metadata reports the *emulated* size, not the frame's, so the guard reads the PNG's own height (IHDR); a short or missing frame after 4 s triggers one more resize and a 15 s wait.
- Pages in one browser context share a window; separate contexts get separate windows. So each worker shot is a context of its own.
- pngjs encodes at its slowest level by default; deflate level 3 saves a second or two on a tall page. The caption band is stacked in capture's one encode (stacking after cost 413 s of a full run).

## Measured
| Run | Serve | Seed | Shots |
|---|---|---|---|
| README (7) | 4–25 s | 120–165 s | under 1 min |
| 12 pages × 4 views (52) | 17 s | 124 s | 101 s |
| Full (538), one at a time | 15 s | 132 s | 1695 s |
| Full (544), four at once (with other runs beside it) | 131 s | 184 s | 1059 s |

## The seed (githost main efb70f68)
Profiled by preloading a wrapper around fetch and execFileSync, keyed by the seed-demo line that called them (the script is in critter-preview's work folder, not committed). Half the seed was git, and nearly all of that was /usr/bin/git's xcrun shim re-resolving git on every call (about 0.2 s each), because with HOME moved its cache goes under a temp dir the sandbox won't let it write. seed-demo now resolves git once through `git --exec-path`: add, commit, remote and checkout 62 s -> 13 s; seed 123 s -> 99 s.

What's left is the host's own time: 43 pushes (36 s) and about 180 API calls (31 s). They stay in order on purpose: the dev clock stamps each event as it happens, so concurrency would change the seeded times (and every relative time on the pages).
