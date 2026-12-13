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

## On main (critter-preview, 2026-12-13)

/changelog landed on githost main as 5297a886. Since the first frames:
- "Work on githost began" is the quiet last line of Day 1, not a day of its own.
- Inline code in titles renders as code.
- The footer carries Changelog beside Docs.
- Six entries have pictures: the board, a project's page, Watch, a decision on a phone, a failed run and a pull request's review.

The pictures come from `node scripts/ui-shots.ts --changelog` (CHANGELOG_SHOTS). Each is cut to the box around its elements, at 2x, so every crop ends on an edge. The wide ones are shot at 1024 so their text reads at the column's width; the pull request is shot at 1440, where its diff fits its frame. Access has no picture: what's there is the settings page, and the entry describes the People page.

Frames from main: changelog.night.1440.png and changelog.day.390.png. On a phone the board picture is small; it links to its full size.
