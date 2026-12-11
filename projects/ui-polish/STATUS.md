State: done — both fixes on githost main (f7dc452, 61b43f3; README shots 58ec9b2). Shots: ui-review/61b43f383529/.

# ui-polish status (ui-polish, 2026-12-09)

1. Merge banner: "Done. Merged into main as 6b1eca11." on the review page; from Needs you,
   "Done. Merged “Implement reverse geocoding” into main as 6b1eca11." The method appears only for
   a fast-forward (", a fast-forward"). githost f7dc452; tests/web asserts the exact text.
2. Seed times: events, ref log, reviews and comments now span ~4 days ago to ~45 min ago in story
   order, through a dev-only clock (PUT /api/dev/clock). githost 61b43f3.

Tests at 61b43f3: test:web all passed (29), test:api all passed (incl. the clock is a 404 without
GITHOST_DEV_CLOCK), battery 55/0.

Open: the merge banner itself isn't in the shot set (shooting it means merging mid-run, which changes
the state other shots show). Covered by tests/web instead.
