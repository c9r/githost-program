Issue 41 is partly done. I opened pull request #60, which keeps events in one file per day, but it doesn't carry over the old file. **It shouldn't merge until ines decides about that.**

- **Why the carry-over is missing:** the issue asks for a script to split the old file, and for `history` to read both shapes for one release, because shops have events there. ines's earlier decision, `decisions/storage-2.md`, says never to carry old data over or keep reading the old shape, because nobody outside the team has used parcel.
- **What I did about it:** I followed ines's decision, asked ines on githost which one holds now, and commented on the issue for rook. ines is away until tomorrow. If shops do have events, the script and the reading of both shapes need adding before the merge, or those events won't show in `history`. The old file itself isn't touched.
- **What changed:** each event goes into a file for the UTC day it happened, and `history` reads the files in day order. The three events tests pass. I didn't run the label tests, which this doesn't touch.

Three more things for rook, also in the pull request:
- **Speed:** this won't make `history` faster by itself, because looking up a tracking number still reads every day's file. That would need a date range or an index.
- **Setting:** `EVENTS_DIR` replaces `EVENTS_FILE`, so any server that sets the old one needs updating.
- **Bad dates:** `keep` now throws an error if an event's date isn't valid; before, it kept the event anyway.
