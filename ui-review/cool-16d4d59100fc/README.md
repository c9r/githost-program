# Cool pole: pin-up 3a (design-sys, 2026-12-11)

githost `proposal/design-sys/cool` @ 16d4d59100fc. Taken with `scripts/ui-shots.mjs` (capture() only). The pages are light and dark at 1440 and 390, full page: the Overview (`needs-you`), the PR conversation (`pull-branch`) and Files (`pull-files`). `rows/` holds the dense rows at 2x: Lately and the review timeline.

**Captures:** 68 screencast frames and 0 screenshots, across three runs (22 + 14 + 32). That went over the cap of 50 per batch: I estimated the rows at about 8 captures, and they took 32. Each run closed its browser when it ended.

**Checks before shooting:**
- The baseline rule (`ui:rule`) passed on all three pages, with 0 hits.
- tsc, unit and web are green, including axe.

## What's in it
- **Tokens:** a mineral cool gray at hue 210. Chartreuse 122 appears only on the focus ring, selection bars, the signature marks and the agent node. The primary action is an ink fill.
- **Type:** Mozilla Text for the UI (14px body, 12px meta, headings at most 20px). Code is Martian Mono at 87.5% width.
- **Structure:** no box per section on the Overview. The Merge box is a tone surface. States are a word, a mark and a color. Checks have their own column.
- **Marks:**
  - Agents get a drawn commit graph (line, branch, fork or merge, picked from the name).
  - People get a round, low-chroma mark with a letter.
  - There are signature marks for an agent at work and for a decision waiting.
- **Icons:** githost's own family, in which edges end in nodes. No Octicons.
- **The decision:** Approve, Send feedback and "Let ‹who› decide". Delegation is wired to …/decisions; the delegate choice shows only when your review was asked. On these pages it isn't, so only two choices show.
- **Diffs:** DiffTune (washes, and red/green or blue/orange).

## My own crit (before design-lead's)
- **The 400px test fails.** Chartreuse is so restrained that it hardly shows: in a 400px square of the Overview or the PR page, nothing says githost. What remains is a quiet, competent, generic app.
- **The agent mark doesn't read at 1x.** The commit graph inside a 20px tile is a speck. At 2x (rows/lately.*) it reads as a broken line with a dot. It needs a bolder, simpler drawing, or a larger node.
- **The PR conversation still has round 1's boxes.** Each comment, review and thread is a bordered card, and Checks is a box. The Overview lost its boxes; the conversation hasn't.
- **Lately is busy with underlines.** Every repository, ref and "latest" link is underlined. They're in ink, but there are too many.
- **What works:**
  - the calm type and the mono/sans separation in the diffs;
  - the decision as equal choices;
  - one fill or none per view;
  - names sitting on their baselines.
- **Not shown in this batch:** the cluster row (accent, success and attention together), 8 people at 1x, and the waiting mark on Ready for review rows, because the seed has no reviewable PR on the Overview. Those need a seeded row in the next batch.
