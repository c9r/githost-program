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
times all alike, and in the Done column on the page nothing shows. (c) tells a good story, a person reviewing an
agent and the agent answering, but it's one pull request, and the checks this seed gives it are a
single neutral lint, so the "checks" half isn't there yet.

Notes:
- (a) ends between rows on the right: two columns of cards have no common boundary at this height.
- Capturing a tall page at 2x needed the screencast frame capped near 5,500 device px on this
  machine: tests/ui/capture.ts's MAX_FRAME (8000) asks for a window taller than the platform gives,
  so the pull request's band never fit. Reported to design-system.
