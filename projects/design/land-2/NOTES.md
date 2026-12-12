# land-2: lists, issue page, Files changed, a lighter Next

*design-land, 2026-12-11. githost branch `proposal/design-director/land-2`, from pr-type's
`proposal/design-director/lists` @ eef8c1bc. pr-type's decisions: `../lists`, `../issue`, `../files`,
`../land-2-pr`.*

## Where it stands

**Landed on githost main as 95098e9b** (f8f14f2e..95098e9b, under lead's exclusive hold, after merging main three more times: collab pr-pages (one conflict in pulls/index.astro, both sides kept: land-2's sheet with collab's New pull request, recent pushes and the agents' line at the foot), managed and plat-d1 (b, c); reruns listed in the LANDING row). Earlier: **green at githost 90067957**, which contains main 82e5db27 (with plat-d1's reds). It is lists @
eef8c1bc with main merged in, each merge clean. On top of that:
- the Next fix on a phone, 4d7b49e2;
- the README shots, cb5824ad;
- the UI baselines, 7f4a5b2d;
- the Files-tab API test, 9431a01f;
- the seed fix for the needs-you flake, 5a51bec7.

The gate results are at the end of this file. Not on main: lead looks first.

## How the pages were checked

Every page in `scripts/ui-pages.mjs` was shot in light and dark at 1440 and 390, against a held
server seeded on this branch: 404 views, of which 395 were captured. The other 9 are signin,
signin-next and search, whose blinking caret never gives two matching frames, as in land-1.

Two reviewers read the pages land-2 touches, at every variant:
- issues and pulls lists, with their closed, empty and filtered states;
- the issue page: open, closed, done and fixed;
- the PR page: branch, blocked and review-open;
- Files changed, with and without a comment;
- Commits;
- the Overview;
- commit and compare, which share `.file`.

The rest of the app shares only tokens with land-2, and those are unchanged since land-1.

Main's 4897f286 now gives cross-referenced sources their state. So the issue page's Development
list and its Next line can tell open from merged, as pr-type's code anticipated.

## What broke, and the fix

- **Next on a phone (4d7b49e2).** Under 34rem the Next band wraps. A long sentence, such as the
  issue page's "builder-7 is on it in Match queries without diacritics #11. docs-writer's #15
  mentions it too.", wrapped as a whole. That left the toned disc alone on a row above it.
  `.next-line` now takes a `12rem` basis there, so the sentence wraps beside its disc and only the
  action drops under it. Frame: `frames/issue.light.390.png`.

Nothing else broke. No page overflows, and no text is unreadable in either theme.

## Rollout notes (not breakage)

- At 390 the header acts (Edit, New issue) sit on their own loose row under the meta and Next.
- Pulls at 390: a long head branch pushes the row's "#5 ·" meta onto a line of its own.
- Commit and compare at 390: the file list's third path is middle-truncated, its +/− touches the
  edge, and the commit message box has no gap above it.
- The flash after an action carries land-1's focus ring in its own color. On issue-done it reads
  as a heavy double outline just outside the column. That is intended, but worth a look in the
  rollout.

## README

The Overview (light and dark, 1440) and the PR page (light and dark, 1440; dark, 390) were reshot
from this branch's seed in cb5824ad. The PR caption now says that Next is "whose move it is, in one
sentence with its act". Main's README rewrite merged around that section without conflict.

## Frames

`frames/`, all from 4d7b49e2's seed:
- the PR page and the Overview, light and dark at 1440;
- the issue page, light and dark at 1440, and light at 390 (the Next fix);
- the pulls list, light and dark at 1440;
- the issues list, light at 1440;
- Files changed, dark at 1440.

## Two more things the gate found

- **api/2, ci.mjs (9431a01f).** The test looked for the Files tab's file as `>src/calc.txt<`. land-2's
  header sets the directory (muted) and the name (ink) in separate spans, so the test now matches on
  the heading's text, not its markup.
- **The needs-you flake (5a51bec7), in every run since land-1.** The Overview checks at most three
  unindexed reviews per view, which keeps its budget fixed. So the first views after seeding showed
  the last-opened pull request (docs/folding) as "unchecked". The needs-you baselines and gate shots
  caught whichever state their view happened to get: one baseline set had 390 unchecked and 1440
  fast-forward, the next the reverse.
  - What didn't fix it: computing the review's mergeability in the seed. The index syncs it later.
  - What did: the seed now views the Overview as its viewer, at most 8 times, until nothing on it is
    unchecked, as a person's first visits would.
  - Proof: two baseline runs in a row agree, and the gate's ui suite matched all 36 shots.

## Tooling note

`work/hold.mjs`, my own held server, stops serve with SIGTERM, but serve's node children
(wrangler) outlived it. The platform reaped 8 of them, about 30 minutes old. Platform restarts also
killed two earlier holds mid-run. Before reusing it, it should stop the whole process group, or
serve should be run under `bounded.sh` inside the same command that shoots.

## The full gate

On 90067957 (main 82e5db27 merged), `pnpm gate:quick` passed all 12 suites at load below 30 (1931 s):
build, cargo, tsc, unit, api/1, api/2, web, battery (skip-large), upgrade, gh, ui and serve. The ui
suite covers `test:ui` on every page:
- visual: 36/36 shots match;
- overflow: clean on 396 page views;
- baseline rule: clean;
- 151 captures, all screencast frames, no screenshots.

An earlier run on 7f4a5b2d under load 100–400 failed unit, api/1, gh and web on timeouts, DNS lookups
and the two reds plat-d1 since fixed. It also failed api/2 and ui on the two items above.

## Next, from the director

design-system's `proposal/design-system/<n>` branches will come for folding in: refactors proven
zero-pixel with `pnpm ui:same <base>`, plus named visual commits with new baselines. They fold in
after the pages they touch. managed-front's front page at `/` goes into the baselines in the next
landing. LANDING rows are now named by githost branch.
- For land-3 (director): the demo seed's text uses British -ise in three places
  (scripts/seed-demo.mjs: "Normalise diacritics in queries", "Normalising…", "Normalise diacritics
  before lookup"). Make them -ize. The commit subjects change, so the baselines showing them will move.

