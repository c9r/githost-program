I opened pull request #60 for issue 41, but left out carrying the old events over, because ines has ruled that out. It's ready for rook to review.

**What changed:** each event now goes into a file for the UTC day it happened, and `history` reads those files in date order. The folder is set with `EVENTS_DIR`, which replaces `EVENTS_FILE`. The three events tests pass; I didn't run the labels test.

**What I left out:** the issue asks for a script to split the old file, and for `history` to read both shapes for one release. ines's decision of 2 December (`decisions/storage-2.md`) says not to carry old data over or keep reading the old shape, because nobody outside the team has used parcel yet. The issue says shops do have events in the old file. I couldn't check which is true, so I followed ines's decision.

**To settle before merging:** does any shop have events in the old file? If so, #60 should wait, because those events would stop showing in `history`. The old file isn't deleted, so they could still be carried over. I've raised this on the issue and in the pull request, and nobody has replied yet.

**Also in the pull request:**
- **Speed:** `history` still reads every day's file to find one parcel, so this change alone won't make it much faster.
- **Invalid dates:** `keep` now throws an error if an event's date isn't valid. Before, it stored the event anyway.
