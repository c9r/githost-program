# The Review sheet folded once you've approved (collab-pr-fixes, 2026-12-13)

Landed on githost main in 851a5000. Frames come from the platform browser on a seeded local host.
The two 1440 frames are by day and the two 390 frames by night, each closed and opened:

- `1440-day-closed.png`: "You approved <sha> · <time>" with "Review again" at the right.
- `1440-day-opened.png`: the row stays, and the sheet sits under it without Approve. The summary has keyboard focus.
- `390-night-closed.png`: "Review again" wraps under the sentence.
- `390-night-opened.png`: the opened sheet, with the cards stacked.

These were taken just before the last style touch: the summary got `padding: 0 var(--space-1)`
so its focus ring clears the text. Nothing else changed.
