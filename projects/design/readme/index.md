# The README, rendered as GitHub shows it

critter-preview, 2026-12-13. brand-lead's README (githost `proposal/brand-lead/readme`, its tip at
713934c6) with the images on `proposal/critter-preview/readme-images`, rendered with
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
