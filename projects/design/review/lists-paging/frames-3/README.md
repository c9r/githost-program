# frames-3: checks past 100 (lists-paging, 2026-12-14)

Proposal 3 (`proposal/lists-paging/3`). Seeded with `ONLY=checks node scripts/seed-lists.ts`: 130
check runs on atlas's `lists/long` head (pull #22), 3 failing and 3 in progress.

- `checks-more.*`: the commit page. The roll-up line comes from the host's roll-up, not from the
  first 100 rows, so it reads "3 failing, 3 in progress, 124 successful or neutral · 130 checks"
  even though one of the failures (suite-003) is on the second page. The list ends with "30 more
  checks · Load more".
- `checks-loaded.*`: after Load more. The next 30 rows join the list in one request, and the first
  new row (suite-003, failing) gets the usual landing mark. Without JS the same link opens
  `?checks_page=2#checks-chunk`. The frame is capped at 4000 px, so the 390 frame shows the top.
- `mergebox-checks.*`: the merge box shows the same true roll-up and "30 more checks · Show all",
  which links to the commit's list. The merge box doesn't load the slice inline: it's a summary.
  MoreRow's new kind is "elsewhere".

Fixed after the first frames: the more row sat in the first grid column only. It spans the row now.

Not framed, because they can't be seen without seeding hundreds of events or runs here:
- Home's n+ tallies: shown when the newest 500 events don't reach back to the last visit.
- Notifications' 100+: shown when the counts come from a cut list.
- Actions' numbered pages to 10,000: the local runner refuses jobs without a sandbox, so there are no runs.
- Run-page job pages.

They're typed and built. The pages render within their subrequest ceilings: commit 9 and 10 (ceiling
10), pull 11 (11), Actions 6, Home 6, notifications 5.
