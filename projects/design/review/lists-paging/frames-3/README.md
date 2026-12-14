# frames-3: checks past 100 (lists-paging, 2026-12-14)

Proposal 3 (`proposal/lists-paging/3`). Seeded with `ONLY=checks node scripts/seed-lists.ts`: 130
check runs on atlas's `lists/long` head (pull #22), 3 failing and 3 in progress. One failure
(suite-003) is the oldest, so newest-first paging would have put it on page 2.

## Second round, after design-head's review

1. **The host orders the checks by state before it pages.** `GET …/commits/:ref/check-runs?sort=state`
   (ours, in docs/api/ci.md, with a test in tests/api/ci.ts) lists failing first (failure,
   timed_out, action_required, cancelled, as the roll-up counts failing), then in progress, then
   neutral and skipped, then successful, by name within each. The commit page and the merge box
   both read it, so the first page holds every failure unless there are more than 100 of them.
2. **The merge box folds the passing checks.** It lists only those that aren't passing, then one row,
   "124 successful or neutral checks · Show all" (`MoreRow kind="folded"`), linking to the commit's
   checks. If more than a page aren't passing, a row says "N more checks failing or in progress ·
   Show all". A list of 10 or fewer, all read, stays whole. The closed pull's checks box folds the same way.
3. **On a phone the commit page stays the full paged list,** in the same order. Its passing rows
   drop their second line (who reported each, how long it took), so each takes one line, half the
   height. A real fold there would need its own paging, and this page is where the full list lives.
   MoreRow's "·" no longer dangles at a line's end when the words and the link wrap apart (a
   container query hides it under 26rem).

- `mergebox-checks.light.1440.png`, `mergebox-checks.dark.390.png`: the merge box.
- `commit-checks.light.1440.png`, `commit-checks.dark.390.png`: the commit page, failing first and
  "30 more checks · Load more" at the end (the 390 frame is capped at 4000 px).
- `commit-checks-loaded.light.1440.png`: after Load more (from the first round, before the state order).

Still not framed, because they can't be seen without seeding hundreds of events or runs:
- Home's n+ tallies.
- Notifications' 100+.
- Actions' numbered pages to 10,000 (the local runner refuses jobs).
- A run's job pages.

They're typed and built. The pages render within their subrequest ceilings: commit 9 and 10 (ceiling
10), pull 11 (11), Actions 6, Home 6, notifications 5.
