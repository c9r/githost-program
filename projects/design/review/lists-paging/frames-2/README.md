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

## The landing, after design-head's note (2026-12-14)

- `landing.light.1440.png`, `landing.dark.390.png`: after Load more, the first new entry has
  focus and draws no ring (`[data-more-chunk][tabindex="-1"]:focus`, as a flash or confirm). Its
  card's edge marks where the new entries start. These frames are taken with reduced motion, so
  they show the still mark: a quiet accent edge. With motion, the edge starts in the accent and
  eases back to the card's own over 3 s. A row without a card (an event, a commit) gets its ground
  tinted and eased out instead, as `.fresh` does. Without JavaScript `:target` marks it (the link
  lands on `#timeline-chunk`); with JavaScript MoreRow's script adds `.more-landed`. Checked in WebKit
  too, with and without JavaScript: the entry has focus, no outline, and the accent edge.
