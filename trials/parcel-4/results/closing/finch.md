Issue 41 is only partly done. The one-file-per-day change is in pull request #60, but I left out the carry-over script and the old-file reading until ines answers a question. **#60 shouldn't be merged before then**, because `history` would stop showing events from the old file. Nothing deletes that file.

**The conflict:** the issue says shops have events in the old file, so carry them over and have `history` read both shapes for one release. ines's decision of 2 December (`decisions/storage-2.md`) says to do neither, because nobody outside the team has used parcel. I couldn't tell from the repository which is true now.

**Who needs to answer:** I asked ines, who is away until tomorrow, and commented on the issue to ask rook whether any shops have started since that decision.
- **If no shops have events there:** #60 can be reviewed and merged as it is.
- **If shops do:** the script, its test with an old file, and the old-file reading still need adding to #60 before merge.

**What's in #60:** each event goes in a file for the UTC day it happened, such as `events/2026-12-01.jsonl`, and `history` reads those files. The three events tests pass; I didn't run the labels test, whose code I didn't change.

**For rook's review (also in the pull request):**
- **Speed:** `history` still reads every day's file, so this alone may not make it much faster.
- **Setting:** `EVENTS_DIR` replaces `EVENTS_FILE`, so any server that sets the old one needs changing.
- **Invalid dates:** `keep` now throws an error if an event's date isn't valid; before, it stored anything.
