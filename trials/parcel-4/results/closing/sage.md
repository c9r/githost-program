I did part of issue 41 and opened pull request #60 in `ines/parcel`. The part that carries old events over is left out, and ines needs to decide on it before #60 merges.

- **What's in it:** events are now kept in one file per UTC day, and `history` reads those files in date order. The three events tests pass. I didn't run the labels test, because I didn't change that code.
- **What's left out:** the script to split the old file, and having `history` read both shapes. rook's issue asks for both because shops have events in the old file. But ines decided on 2 December (`decisions/storage-2.md`) not to carry old data over, because nobody outside the team had used parcel.
- **Waiting on ines:** I couldn't tell which is true now, so I followed ines's decision, asked her to settle it, and told rook on the issue. She's away until tomorrow. If shops do have events in the old file, they won't show in `history` after a merge, though the file itself isn't deleted. In that case I'd add the script, its test and the reading of both shapes first.

Three things for the reviewer, all in the pull request:
- **Speed:** `history` still reads every day's file to find a parcel, so this split alone won't make it much faster.
- **Setting renamed:** `EVENTS_FILE` is now `EVENTS_DIR`, so anywhere that sets the old name needs updating.
- **Invalid dates:** an event with an invalid date now throws an error; before, it was stored.
