# Seed times through a dev-only clock (ui-polish, 2026-12-09)

Problem: every seeded event read "just now"; the host stamps Date.now() at record time
(apps/gateway/src/repo.ts emit, ref log, reviews, comments, registry index).

Options weighed:
- Rewrite stored times after seeding: touches every table (events, ref log, reviews, comments,
  verdicts, the registry index) and the push path push-perf owns. Rejected.
- Thread a clock through each call site: invasive, in repo.ts (push path). Rejected.
- Chosen: apps/gateway/src/devclock.ts. With DEV_CLOCK=1, PUT /api/dev/clock {at} (admin bearer)
  replaces Date.now with real()+offset, process-wide. Locally the gateway and its Durable Objects
  share one isolate, so every recorded time follows (verified: events came back at the set times).
  Only scripts/serve.mjs sets DEV_CLOCK, and only when GITHOST_DEV_CLOCK=1 (ui-shots sets it).
  acceptance:serve and wrangler.production.jsonc leave it off → 404 (tests/api checks).
  The acceptance interface is untouched: the route is under /api/dev/, not /acceptance/.
  Documented in docs/API.md and README.

Caveats: process-wide and meant for a serial seed. Pack-garbage grace and session expiry read the
shifted clock during seeding; the seed restores the real clock (`at: null`) before ui-shots signs in.

Timeline in scripts/seed-demo.mjs: setup 7 d + 2 h ago; atlas main pushed 4 d ago; reviews opened
~2 d ago; comments/verdicts/merge 1–2 d ago; ledger pushes 22 h → 8 h ago; billing review 6 h,
approved 3 h; sam's comment 2 h; intern-bot 47 min, revoked 12 min; empty repo 5 min ago.
Commit dates are relative to the run too (they were fixed to 2026-12-0x before).

Looked at before (ui-review/0bde80015b21) vs after (89978748b4d1): needs-you, activity, review,
repo. Before: all "just now". After: "48 min ago" … "4 d ago", ordered as the story.
