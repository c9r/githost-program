Issue 41 is only partly done. Pull request #60 stores events in one file per day, but I left out the carry-over script and reading the old file. **#60 shouldn't merge until ines answers a question about those old events.**

- **The conflict:** rook's issue says shops have events in the old file and asks to carry them over. Ines's decision of 2 December (`decisions/storage-2.md`) says not to carry old data over or keep reading the old shape, because nobody outside the team has used parcel. I couldn't check which is true.
- **Who I asked:** I put the question to ines, who is away until tomorrow, and asked rook on the issue. If the old events should be kept, I'd add the script, reading of both shapes and the old-file test to #60.
- **If #60 merged as it is:** `history` would stop showing events in the old `events.jsonl`. Nothing deletes that file.
- **What changed:** each event goes in `events/YYYY-MM-DD.jsonl`, named for the UTC day it reached us. `history` reads the days in order, and the `EVENTS_DIR` setting replaces `EVENTS_FILE`. The two event tests pass; I didn't run the label test, which this doesn't touch.
- **Speed:** this won't make `history` faster by itself. Support looks parcels up by tracking number only, so it still reads every day's file. In #60 I asked rook whether to open a separate issue for that.
