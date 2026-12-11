State: done — both fixes on githost main (15615f0, 8997874; README shots fb4b3bb). Shots: ui-review/89978748b4d1/.

# ui-polish status (ui-polish, 2026-12-09)

1. Merge banner: "Done. Merged into main as 6b1eca11." on the review page; from Needs you,
   "Done. Merged “Implement reverse geocoding” into main as 6b1eca11." The method appears only for
   a fast-forward (", a fast-forward"). githost 15615f0; tests/web asserts the exact text.
2. Seed times: events, ref log, reviews and comments now span ~4 days ago to ~45 min ago in story
   order, through a dev-only clock (PUT /api/dev/clock). githost 8997874.

Tests at 8997874: test:web all passed (29), test:api all passed (incl. the clock is a 404 without
GITHOST_DEV_CLOCK), battery 55/0.

Open: the merge banner itself isn't in the shot set (shooting it means merging mid-run, which changes
the state other shots show). Covered by tests/web instead.
