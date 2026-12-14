# lists-paging frames 1 (2026-12-14)

githost `proposal/lists-paging/1` (709bd828e), seeded with seed-demo + `scripts/seed-lists.ts`
(org `routing` of 131 members and 60 teams; atlas with 134 labels, a 252-comment pull request #1
and a 230-commit pull request #22; `crowd` with 121 direct collaborators). Chrome, screencast frames.

The pieces (`/-/ui`, "Long lists"):
- `lib-pager.*`: Pagination by number, at 1440 and 390 (on a phone Previous and Next are chevrons;
  the window is the ends and one either side, "1 … 4 5 6 … 12").
- `lib-more.light.1440`: MoreRow in a sheet, alone, with a lower bound, and on the rail.
- `lib-count.light.1440`: Count and Counter, exact and bounded ("100+", heard "at least 100",
  a dotted underline whose title says why).

One page of each kind:
- Subject, numbered: `org-people.*` (Members 131, pages 1 2 3) and `org-people-p3.*` (the last page).
  `access-crowd.light.1440`: "121 with direct access" (was the first page's length), pages below.
- Inside a page: `pull-commits.*`: a 230-commit pull request's Commits tab, the first 100 and the
  newest 30, "100 more commits · Load more" between. Load more is one request per click with
  JavaScript (focus moves to the first new commit) and a link to the same slice without it.
- Menu: `menu-open.*`: labels' Edit on a pull request, 134 labels: "100 of 134 labels. Type to find
  the rest." `menu-filtered.*`: after Filter "area-01": "10 labels matching "area-01". Clear".
  (Cropped to the Labels section; the list under it continues.)

Things I'd like your eye on: the MoreRow band (subtle ground, centered, ink "Load more"), the
selected page's fill (the header's selected button), and the dotted underline on a bounded count.
