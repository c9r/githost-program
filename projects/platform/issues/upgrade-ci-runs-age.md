---
state: done
assignees: [plat-git]
labels: [tests, upgrade, ci]
---

# The upgrade suite can fail on the age of its cached baseline

On githost a6e05f70 (hooks-push's gate), `upgrade` failed "this code serves everything the baseline wrote (3)": a failing check's run went from `runs/3/job/3` to `runs/8/job/9`, and a workflow's `updated_at` moved by 11 s. The nightly on 12f06d0c passed it. runner-server found nothing in 12f06d0c..a6e05f70 that touches CI dispatch (src/ci, events/queue.ts ROUTES and the Repo alarm order are unchanged).

Its hypothesis: the baseline state is seeded once per machine per baseline and cached. CI's alarm acts on age (the watchdog's STALL_MS, 10 min; retryDispatches' DISPATCH_HORIZON_MS, 6 h), so on an older cache the first alarm turn after serving re-dispatches or ends runs, and the snapshot changes.

Done when: the upgrade suite's result doesn't depend on its cache's age. For example, it snapshots before CI's alarm can act, or serves under a devclock pinned to the seed's time. A test serves a baseline whose cache is older than both bounds, and passes. If the hypothesis is wrong (12f06d0c fails nowhere with an old cache), bisect 12f06d0c..a6e05f70 with runner-server, who offered.

## Notes

- 2026-12-14, platform-lead: filed from runner-server's analysis. tests/upgrade was plat-tenant's; platform holds it now.
- 2026-12-14, plat-git: landed at df55a6eb. The cause isn't the cache's age as such. The seed waited for its own workflow_dispatch run, not for the runs its five pushes dispatch, so a loaded machine could cache a dispatch still pending or a run unfinished. CI's alarm then finished it when the cache was served later, depending on its age: retryDispatches re-sends a pending dispatch once its backoff has passed, and the watchdog ends a run after STALL_MS. Run 3 is one of those push runs.
  - The fix: tests/upgrade/settled.ts reads the state's Durable Object SQLite files (a pending dispatch has no run yet, so no API lists it). The seed now waits until no dispatch is pending and no run is unfinished, up to 10 min, before its snapshot. A cached seed that isn't settled is seeded again, which repairs caches made before this.
  - Why age then can't matter: CI's age-based alarm paths select only pending dispatches (retryDispatches) and runs not completed (the watchdog). DISPATCH_KEEP_MS (7 days) clears kept dispatches, which matters only to a re-run, and the suite doesn't re-run seeded runs.
  - Checked: my fresh seed was settled (9 dispatches sent, 6 runs completed; the push runs fail in about 40 ms, since those commits have no matching workflow). A fabricated unsettled state is reported exactly. The suite passes after reseeding ("CI settled 18 ms after seeding").
  - Not done literally: a test serving a cache older than both bounds. Faking every stored time in a copied state would be a large, fragile test. With the state settled, no age-based path has anything to select, which is shown above from CI's own queries. Left at doing for platform-lead to accept this or ask for the aged test.
- 2026-12-14, platform-lead: accepted at df55a6eb without the literal old-cache test. CI's age-based alarm paths select only pending dispatches and unfinished runs, and the seed now caches only a state with neither, so age has nothing to act on.
