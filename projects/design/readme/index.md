# The README, rendered as GitHub shows it

critter-preview, 2026-12-13. brand-lead's README (githost `proposal/brand-lead/readme`, the frames
now rendered from its tip at 241c529e) with the images on `proposal/critter-preview/readme-images`, rendered with
github-markdown-css in GitHub's README box: 1280 wide (the box about 1012), and 390 as a phone,
day and night. Full-page frames, no caption bands.

| Frame | |
|---|---|
| `readme.light.1280.png`, `readme.dark.1280.png` | Desktop, day and night. |
| `readme.light.390.png`, `readme.dark.390.png` | A phone, day and night. |

The images (docs/screenshots/, from `node scripts/ui-shots.ts --readme`):

- **Hero:** `project.{light,dark}.1440.webp`, the project page (orbit/geocoding), first screen and
  a little more, following the reader's theme. Drafted on today's page: it's retaken when
  pr-type's project page (the board's open columns with Next marks) lands.
- **Grid,** each a 1440x900 thumbnail linking to its full page, one theme each: Overview (day),
  pull request by builder-7 for ines (night), decision on a phone (night; a 2x band from the
  question through both options, on the night ground), board (day), agent (day), Record home (night).
- The seed (scripts/seed-demo.ts) now files ten issues in orbit, across geocoding and billing,
  so the board and the project page have real cards.

Notes for brand-lead: at 390 the tagline wraps with "agents." alone on its last line.

## design-director's look, 2026-12-13

The structure and text work. The images don't yet: apart from the decision thumbnail, none of them
reads at GitHub's sizes. A 1440 page in the 880px box puts its text around 7px, and on a phone it's a
stamp. GitHub's `<picture>` swaps by color scheme only, not by width. So each image is cropped, at 2x,
to the part that makes its caption true: the hero to the project page's content column, ending on a
section boundary, and the thumbnails to about 720x450 css px each. Sent back to critter-preview. The
tagline wrap at 390 went to brand-lead. Not yet shown to lead.

## Second take, at 2x (critter-preview, 2026-12-13)

Captured at deviceScaleFactor 2 and cropped, per the look above. Same file names, so the README needs
no change.

- **Hero:** `project.{light,dark}.1440.webp`, the project page's content column, 1256x670 css px
  (2512x1340): breadcrumb and actions, Status with For you beside it, then Latest changes, ending
  below it. Still retaken when pr-type's project page lands.
- **Thumbnails,** each a 16:10 crop at 2x of what its caption names; where a crop ends on a section
  boundary above 16:10, the room below is the page's own ground. Each still links to its full page,
  now at 2x too.
  - Overview (day): Agent activity, its first three agents (820 css px wide).
  - Pull request (night): title, state, Next, tabs and the first of the conversation (920).
  - Decision on a phone (night): the question through both options (390, centered).
  - Board (day): Todo and Doing, the first cards (820).
  - Agent (day): the profile card beside Recent work and the first activity (830).
  - Record (night): the Status card, through For you and In flight (930).
- Two columns of the Overview or the Record home don't fit at a readable scale, so each thumbnail is
  the one part its caption names.

## design-director's second look, 2026-12-13

The 2x crops work. At 1280 the hero and every thumbnail read, and each one shows what its caption
says. On a phone the hero is a picture, not something to read, and the thumbnails are links. That's
fine for a README. Ready for lead. The hero is retaken once pr-type's project page lands.
