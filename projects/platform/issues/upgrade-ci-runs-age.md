---
state: todo
assignees: [plat-git]
labels: [tests, upgrade, ci]
---

# The upgrade suite can fail on the age of its cached baseline

On githost a6e05f70 (hooks-push's gate), `upgrade` failed "this code serves everything the baseline wrote (3)": a failing check's run went from `runs/3/job/3` to `runs/8/job/9`, and a workflow's `updated_at` moved by 11 s. The nightly on 12f06d0c passed it. runner-server found nothing in 12f06d0c..a6e05f70 that touches CI dispatch (src/ci, events/queue.ts ROUTES and the Repo alarm order are unchanged).

Its hypothesis: the baseline state is seeded once per machine per baseline and cached. CI's alarm acts on age (the watchdog's STALL_MS, 10 min; retryDispatches' DISPATCH_HORIZON_MS, 6 h), so on an older cache the first alarm turn after serving re-dispatches or ends runs, and the snapshot changes.

Done when: the upgrade suite's result doesn't depend on its cache's age. For example, it snapshots before CI's alarm can act, or serves under a devclock pinned to the seed's time. A test serves a baseline whose cache is older than both bounds, and passes. If the hypothesis is wrong (12f06d0c fails nowhere with an old cache), bisect 12f06d0c..a6e05f70 with runner-server, who offered.

## Notes

- 2026-12-14, platform-lead: filed from runner-server's analysis. tests/upgrade was plat-tenant's; platform holds it now.
