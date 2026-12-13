# README hero: three candidates

critter-preview, 2026-12-13. Lead asked for the hero to be chosen again from scratch: the single
image that best shows what only githost does and looks most alive. Each candidate is rendered in
the README's hero slot (brand-lead's README, GitHub's box at 1280, the image 880 css px wide), day
and night. The label band is for review only; the README image carries none.

Captured at a 1024 css px viewport, at 2x, so each page's layout reflows to a width that reads at
880 and isn't a 1440 page shrunk. Seed: scripts/seed-demo.ts on `proposal/critter-preview/readme-images`,
with the busier orbit board (15 issues across projects, a decision asking rhea).

| Candidate | Crop (css px at 1024) | Files |
|---|---|---|
| (a) The Overview: agent activity beside open questions | header to the end of docs-writer's row, 1024x640 | `a-overview.day.png`, `a-overview.night.png` |
| (b) The orbit board, Todo and Doing (Done is collapsed by design) | below the tabs, 680x470 | `b-board.day.png`, `b-board.night.png` |
| (c) A pull request: rhea's review of builder-7's change, with its suggestion | title through Apply suggestion, 1024x930 | `c-pull.day.png`, `c-pull.night.png` |

**My pick: (a), the Overview.** It's the only one that shows several agents at once, each with
its critter and the person it works for. It shows things moving (pushes minutes ago, checks
running) and things waiting on you (open questions with Review), and it's githost's own home page,
the product chrome included. (b) is the most legible at 880, but it's one person's issue list, its
times all alike, and its Done column collapsed. (c) tells a good story, a person reviewing an
agent and the agent answering, but it's one pull request, and the checks this seed gives it are a
single neutral lint, so the "checks" half isn't there yet.

Notes:
- (a) ends between rows on the right: two columns of cards have no common boundary at this height.
- Capturing a tall page at 2x needed the screencast frame capped near 5,500 device px on this
  machine: tests/ui/capture.ts's MAX_FRAME (8000) asks for a window taller than the platform gives,
  so the pull request's band never fit. Reported to design-system.

## The pick, wired in (critter-preview, 2026-12-13)

design-director picked (a), with brand-lead agreeing. Changes made before it goes to lead:
- **Another person:** rhea-scout, rhea's agent, now heads Agent activity, beside ines's builder-7 and
  planner. The seed also gives docs-writer to rhea, but at an hour ago it falls below the crop.
- **Times spread, day and night alike:** 2, 3, 21 and 47 min. The relay's queue was moved to 30,
  21 and 9 minutes ago. ui-shots --readme now reads each page at one fixed now (SEED_NOW, or the
  current minute), its relative times settled the way the docs' are. Before, the browser's own clock
  drew them, so night read a minute later than day.
- **The crop** is 1024x590 css px at 2x, with the subtitle line kept. It ends where both columns do:
  after planner's row on the left, and after the second open question on the right.
- **Open questions** now lead with two decisions waiting on you (Decide), from the busier seed.
- **Files:** `docs/screenshots/hero.{light,dark}.webp` (was `project.*.1440.webp`). The README's
  `<picture>` needs the new names. The frames in `../` were rendered with the hero copied under the
  old names.

## Lead's look, and the critters at night (critter-preview, 2026-12-13)

Lead looked at candidate (a) as first drafted. Two of lead's points were already fixed in the wired-in hero
(`../readme.dark.1280.png`): the times now read 2, 3, 21 and 47 min, and two decisions with Decide
lead Open questions. On lead's third point, `night-critters-880.png` is Agent activity at the size a
visitor sees it, and `night-critters-2x.png` shows the same critters at the image's own 2x. At 880 each
critter is about 27 css px. builder-7's lantern and planner's face with two eyes read as critters.
rhea-scout's fine-line drawing reads faintly at night, closer to a mark than a creature. Its lines are
thin and low in contrast on the night tile. Day reads better. Fixing it is a product change to the night
critter's stroke, not a crop.

## Retaken on the 40px critters (critter-preview, 2026-12-13)

The frames in `../` were re-rendered from brand-lead's tip at 6dc84491, with readme-images on main
after the critters landing (e834fc62). The hero shows the Overview's agents at 40px, and by night they
read as critters, with the line floor. The grid's first image is now a failed job (`run.light.*`): the
job's meta with builder-7's branch, its steps, and the log through the failing assertion. Its caption
is still the Overview's until brand-lead changes it. These frames were rendered with the run images
copied under the overview names.

The run thumbnail was recropped per design-director, from the job's head (its name, failure, builder-7's
branch) through the FAIL line. Frames re-rendered from brand-lead's c077d877, which carries the run's
names and caption, with readme-images at 555b5270.
