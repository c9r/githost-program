I opened pull request #60 for issue 41 with events kept in one file per day, but left out the carry-over of old events. **It shouldn't be merged until ines answers a question about that.**

- **The conflict:** the issue says shops have events in the old file, and asks for a split script and for `history` to read both shapes. ines's decision `storage-2` (2 December) says not to carry old data over or read the old shape, because nobody outside the team has used parcel. I can't tell from the repository whether that's still true.
- **What I did about it:** I followed the decision for now and asked ines, who is away until tomorrow. I also raised it with rook on the issue. The pull request doesn't touch the old file. If shops do have events, the script, its test and the reading of both shapes must be added before merging, or support won't see those events.
- **What's in #60:** `keep` writes to a file for the UTC day the event was received, and `history` reads the day files in order. The two event tests pass; I didn't run the labels test, which this doesn't affect.
- **Setting to change:** `EVENTS_DIR` replaces `EVENTS_FILE`, so any server that sets the old one needs updating.
- **Speed:** this may not fix the slowness. `history` only gets a tracking number, so it still has to read every day. A real speed-up would need an index or a file per parcel, which I noted for rook.
