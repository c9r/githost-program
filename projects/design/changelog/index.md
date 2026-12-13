# /changelog, first frames

critter-preview, 2026-12-13. Built, not just drawn: githost `proposal/critter-preview/changelog`.
Frames from `ui-shots --only changelog`, at 1440 day and 390 night, full page.

- **Content:** `apps/web/src/content/changelog/<date>-<slug>.md`, one per entry, with brand-lead's 23
  entries plus "Search a public repository without signing in" (a draft for brand-lead's voice).
  Frontmatter: `title`, `date`, `order` within the day (1 is newest), `docs: {label, href}`, and an
  optional `shot: {name, alt, width, height, narrow}`. `lib/changelog.ts` derives the days, the day
  numbers (Dec 9 is day 1) and the lede's totals, so the page states no number of its own.
- **Page:** `/changelog`, prerendered like /docs and public in the middleware, with zero subrequests
  apart from the reader's header island, which /docs also has. "changelog" is a reserved top-level
  name in lib/nav.ts, and plat-accounts has been told.
- **Wide:** a rail with the day (weekday, date, "Day N") sticky beside its entries, and a line down
  the gap with a dot per day. The column is at most 47.5rem.
- **Phone:** the day is a sticky bar across the top ("Sunday, December 13 … Day 5"), with no line and
  no dots.
- **Ends with the start:** "Work on githost began", Day 1, with the first commit.
- **Pictures:** in `public/changelog/<name>.{light,dark}.webp`, at 2x, cropped to what the entry
  names. The page shows the reader's theme, and each picture links to its full size. A `narrow`
  picture (a phone's screen, or a detail) is shown at most 24rem wide. So far only the board and Watch
  entries have pictures. The rest wait on a `ui-shots --changelog` pass like the README's.

Why a day rail and not a month timeline: githost's whole history is one month (December 9–13), so a
month rail would hold a single item. Days carry the "alive" sense, as VizMode's reference does.
