I opened pull request #60 for issue 41, but it leaves out the script and reading both shapes. ines needs to settle that before merging.

**What changed:** each event now goes in a file for the UTC day it happened (`events/YYYY-MM-DD.jsonl`), and `history` reads those files in order. `EVENTS_DIR` replaces `EVENTS_FILE`. The events tests pass; I didn't run the labels tests, since that code is unchanged.

**What I left out:** the issue says shops have events in the old file, so it asks for a script to split it and for `history` to read both shapes for one release. ines's decision of 2 December (`decisions/storage-2.md`) says not to carry old data over or keep reading the old shape, because nobody outside the team had used parcel. I couldn't tell which is true now, so I followed ines's decision.

**Before merging:** I asked ines whether any shop has used parcel yet; they're away until tomorrow. I also told rook on the issue.
- **If no shop has used it:** #60 can go ahead as it is, once rook has reviewed it.
- **If shops have events:** #60 should wait until I add the script and the double reading. Otherwise their old events would stop showing in `history`. The old file itself isn't touched.

**Also for rook's review:**
- **Speed:** this may not make `history` faster. It looks up by tracking number alone, so it still reads every day's file. I asked rook whether one file per parcel or a date range is worth considering.
- **Invalid dates:** `keep` now throws an error if an event's date isn't valid, where before it saved the event anyway.
