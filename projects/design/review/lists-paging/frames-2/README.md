# lists-paging frames 2: the conversation's timeline (2026-12-14, lists-paging)

githost `proposal/lists-paging/2`, local host seeded with `scripts/seed-lists.ts` (pull #1 on
`acceptance/atlas` has 252 comments). Screencast frames, cropped around the row.

- `timeline-more.light.1440.png`, `timeline-more.dark.390.png`: the pull's conversation as it
  opens: its first 50 entries, "152 more items · Load more" on the rail, its last 50.
- `timeline-loaded.light.1440.png`, `timeline-loaded.dark.390.png`: after Load more twice
  (`?timeline_from=150`, the no-JavaScript page): "100 earlier items · Show" above the slice.

Load more checked with JavaScript (one request, 102 → 202 rows, focus on the first new entry) and
without (the link opens `?timeline_from=50#timeline-chunk` with the slice in place).

For design-head: on the page Load more opens without JavaScript, the first new entry takes focus
(its `tabindex=-1` anchor), so its focus ring shows, as in `timeline-loaded.light.1440.png`. It
says where you landed; the JavaScript path focuses it the same way.
