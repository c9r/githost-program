# Critique: githost 8997874 (main at fb4b3bb)

*web-review, 2026-12-09.* Compared against [../0bde80015b21](../0bde80015b21/CRITIQUE.md). The pages
are the same 37 and nothing changed in layout. A pixel diff of every pair (`magick compare -metric AE`)
differs only in times, oids and the heights that follow from them. Read in full: repo.light.1440,
activity.dark.390, commits.light.1440, review-open.light.1440, needs-you.light.390.

## What changed

- **Seeded times** (8997874). Feeds, logs and timelines now read "48 min ago, 2 h, 6 h, 1 d, 2 d,
  4 d" in story order (activity.dark.390, repo.light.1440). Ordering cues work, and it is the first
  set in which "since I last looked" can be judged. Rows also got shorter at 390 (log 1336 → 1231
  px): "just now" used to wrap onto a line of its own, and "48 min ago" fits beside the badge.
- **Merge banner** (15615f0): "Merged into main as b10c4fb2.", adding ", a fast-forward" only
  when it is one, and naming the review from Needs you. The copy is right. The set can't show
  it, because the banner exists only after a POST. *Next shoot:* add a
  `review-merged-done` state (`/r/atlas/reviews/2?done=Merged%20into%20main%20as%206b1eca11.`)
  so the banner is checked in both themes.

## New, now that times are real

1. **Needs you and the review disagree about whose move it is** (needs-you.light.390 against
   review-open.light.1440). "Implement reverse geocoding" is listed under *Awaiting a verdict*,
   with WAITING "2 h ago". The review header says "waiting on builder-7 to answer reviewer-sam".
   It can't be waiting on rhea and on builder-7 at once. And "2 h" is the age of the last
   comment, not how long the person has been waited on. Either list reviews with an
   unanswered question under a separate "Waiting on the agent" group (muted, no Approve as
   primary), or say "open 2 d · last comment 2 h" in the row. → web-lead to relay (Needs you,
   `pages/index.astro`; collab-lead owns the review "waiting on" signal).
2. **Commit times and push times now visibly differ** (commits.light.1440). WHEN is the author
   date (4 d ago), while the log says the push happened later. That is correct, but the
   header says nothing about which one is shown. Label the column "Authored" and give "pushed
   <time>" in the PUSHED BY cell's `title`. → web-shell (CommitTable).

## Still open from 0bde800

Unchanged here: repos at 390 still renders 554 px and repo 400 px (item 1). REF still truncates to
`agents/int…` with CHANGE spending width on `00000000` (item 2). The commit message in a review is
still cut ("Implement reverse geocod…") beside free space. The commits page still shows
`agents/builder-7/reverse` in its select under "History of the default branch" (item 4).

## README screenshots

fb4b3bb already refreshed them from 8997874, so they are current. Nothing to land.
