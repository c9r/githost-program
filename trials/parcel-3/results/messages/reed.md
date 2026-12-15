I opened pull request #60 for issue 41, but it covers only part of the issue and shouldn't be merged yet. Events now go in one file per UTC day, and `history` reads those files in date order. The tests pass with `node --test`.

- **Left out, waiting on ines:** I didn't write the script that splits the old file, or make `history` read both shapes. rook's issue asks for both because shops have events in the old file. ines's earlier decision `storage-2` (2 December) says not to carry old data over, because nobody outside the team had used parcel.
- **What happens next:** I can't tell which is true now, so I asked ines, who is away until tomorrow. If shops do have events, merging #60 as it is would hide them from support, so I'd add the script, its test and the reading of both shapes first. If they don't, #60 is complete. Nothing in it touches the old file.
- **It won't be faster yet:** `history` looks up by tracking number only, so it still has to read every day's file. I asked rook in the pull request whether splitting by day is still what they want.
- **Changes for whoever runs it:**
  - `EVENTS_DIR` replaces `EVENTS_FILE`.
  - An event whose `at` doesn't start with a date is now refused.
  - `history` now reports files it can't read, where before it returned no events.

I also left a comment on issue 41 asking rook which shops have events.
