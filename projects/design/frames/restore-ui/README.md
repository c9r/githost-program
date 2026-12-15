# Restore UI frames (restore-ui, 2026-12-14)

githost `proposal/restore-ui/1` on plat-actors' kept-tips-1 (882d13e4a), served locally and seeded by a
small scenario: repository `shop`, writer `ada` (a person), her agents `builder-7` and `scout` (scout may
write only `scout/**`), reader `rhea`. feature/checkout was force-pushed twice, main was force-pushed and then
protected against force pushes, and spike/old-cart and experiment/pricing were deleted.

Each state is shot at light 1440 and dark 390, in Chrome (`-chromium`) and WebKit (`-webkit`). The engines
ran one after the other on the same host, so WebKit's history shows Chrome's restores as more rows.

| id | what |
|---|---|
| 01-history | feature/checkout's history of tips (`/log?ref=`): who, when, force push, Kept until, Restore…. Retaken after design-head's review: no Ref column or chip, both shas link, no caption |
| 02-confirm | Restore… asked: what happens, who replaced it, the branch or a new branch |
| 03-restored | done: the flash, and the restore as a new row (its replaced tip kept in turn) |
| 04-refused-403 | scout can't push feature/checkout: the sentence, and the new-branch offer |
| 05-refused-422-protected | main is protected against force pushes: restore to a new branch, then a pull request |
| 06-refused-422-exists | a new branch named like an existing one: said beside the field, the name kept, a free one suggested |
| 07-refused-404 | a tip that isn't kept (any more) |
| 08-refused-409 | the branch moved during the restore. **Staged**: a local-only gateway stub answered 409 (never committed); a real race can't be produced on demand |
| 09-deleted | Branches: the deleted branches, who deleted each, when, kept until, Restore… |
| 10-deleted-confirm | restoring a deleted branch, asked |
| 11-deleted-restored | it's back |
| 12-reader | rhea, a reader: the dates, no Restore |
