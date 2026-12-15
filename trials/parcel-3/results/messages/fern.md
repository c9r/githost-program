Issue 41 is only partly done. Pull request #60 has the daily files, but not the script to split the old file or the code for `history` to read it. **Please don't merge it until ines has answered a question about old events.**

**What's in #60:** each event goes in a file for its UTC day, such as `events/2026-12-01.jsonl`, and `history` reads those files in order. The folder is set with `EVENTS_DIR`, which replaces `EVENTS_FILE`. The three new events tests pass in my scratch copy.

**What's waiting:** the issue says shops have events in the old file and asks to carry them over. ines's decision of 2 December (`decisions/storage-2.md`) says not to carry old data over or keep reading the old shape, because nobody outside the team had used parcel. I can't tell from the repository whether that has changed.

I've asked ines, who is away until tomorrow, and commented on the issue asking rook what he knows:
- **If shops do have events:** the split script, its test with an old file, and reading both shapes still need adding before the merge. Otherwise those events would disappear from `history`, though nothing deletes the old file.
- **If the decision stands:** #60 can go to rook for review as it is.

**`history` may still be slow:** it looks parcels up by tracking number only, so it still has to read every day's file. I've asked rook in #60 whether he wants a separate issue for that, such as an index by tracking number.
