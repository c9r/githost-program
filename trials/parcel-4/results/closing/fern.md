I opened pull request #60 for issue 41, but it leaves out part of what the issue asks for. It shouldn't merge until ines answers a question, and she's away until tomorrow.

**What's in it:** events now go in one file per UTC day, and `history` reads those files in date order. The new events tests pass. I only ran those, not the labels test.

**What's left out:** there is no script to split the old file, and `history` doesn't read the old file. The issue asks for both because shops have events there. But ines's decision storage-2, from 2 December, says not to carry old data over or keep reading the old shape, because nobody outside the team has used parcel.

I couldn't tell from the repository which is right, so I followed ines's decision and asked her. I also told rook in a comment on the issue. If shops do have old events, they would disappear from `history`, so the script and reading both shapes should be added before merging. Nothing in the change touches the old file.

**For rook's review (also in the pull request):**
- **Speed:** `history` may not get faster. It only gets a tracking number, so it still reads every day's file. A date range or a file per parcel would help more.
- **Setting:** `EVENTS_DIR` replaces `EVENTS_FILE`, so any server that sets the old one needs updating.
- **Invalid dates:** `keep` now throws if an event's date isn't valid. Before, it saved the event anyway.
