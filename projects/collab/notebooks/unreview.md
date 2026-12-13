# Unreview: removing the old review names (v0.3.0)

*(collab-unreview, from 2026-12-12; githost branch collab/unreview, on main e31b4302)*

Current: landed on githost main b7fee31e (a6e82ff2..b7fee31e). Full gate:quick, all 15 suites including the battery, passed on 2a459af3 (on e31b4302) in 899 s. The rebase over 2d9ae6d0..a6e82ff2 (access ceilings, 4c-people) was clean, added no uses of the old routes, and passes tsc for gateway and web, so I didn't rerun the gate. One leftover, not mine: 4c-people's collaborators line (590611b6) sits under the released v0.2.0 section of CHANGELOG, not under Unreleased.

## What was there, on main e31b4302

- `review.*` events were already gone in practice: pulls/store.ts emits only the pull_request family, a Tenant drops `review.*` at ingest (tenant.ts isReviewAlias), recentEvents filters old Repo DO rows, and HOOKS_QUEUE never took dotted types. So "no longer recorded, types=review.* matches nothing" held already; tests in apps/gateway/test/api.test.ts check it. What remained was comments calling them a "deprecated alias", and docs saying the feed serves them on request (it didn't).
- The live aliases were the API routes: `/api/reviews` (same Tenant reviewPage as /api/pulls, old key) and the whole `/api/repos/:repo/reviews…` tree in api.ts (list, create, detail with engine log/diff/mergeability, patch, comments, verdicts, its own merge), plus RFC 9745 `Deprecation` headers.
- The web app still called the old detail route on the Overview (index.astro, up to 3 per render, to fill mergeability and size), and lib/api.ts carried unused review/comment/verdict/merge clients.

## Decided

- Keep the guards that read old rows (`NOT LIKE 'review.%'` in recentEvents, isReviewAlias at Tenant ingest, HOOKS_QUEUE's dotted-type rule): Repo DOs still hold pre-0.2 `review.*` rows, and a backfill could resend them. Only their comments change.
- Remove the Repo DO RPCs only the old routes used (listReviews, getReview, patchReview, comment, verdict, approvedBy; pulls/store approvedBy). No schema change, so no migration (docs/UPGRADING.md not touched). Repo.merge keeps its `requireApproval` option: the pull routes pass false, the store still takes it.
- The web app's old-URL redirect pages (`/reviews`, `/:owner/:repo/reviews[/:id]` → pull pages) stay: they are web URLs, not the API, and keep bookmarks working.
- Overview: `api.pull` (GET …/pulls/:n, same one call per checked row, which settles mergeability like the old detail did) mapped to the index row's terms: conflicts or mergeable=false → "conflict", true → "clean", else "unknown"; size from changed_files/additions/deletions.
- docs/API.md: "The review API" section removed; the event-name table replaced by one sentence pointing at CHANGELOG. The full route and event mapping moved into CHANGELOG's Unreleased (the v0.2.0 rows pointed at the deleted API.md section; their pointer now says "under Unreleased").
- Semantics to watch in tests: the old merge route required the merger's own approval; PUT …/pulls/:n/merge applies the branch's protection rule instead.

## Mistake to avoid

- `pnpm install` runs a postinstall prebuild (cargo) into `./target` unless GITHOST_SKIP_PREBUILD=1 and CARGO_TARGET_DIR are set. I ran it bare once: 586 MB in the clone's target, deleted after.

## Tests moved (three helpers in parallel, by file)

- tests/api/run.mjs: each flow uses pulls list/reviews/PUT merge; the old alias test now sends all 10 old requests (as rita and alice) and expects 404 with no Deprecation header. Status codes moved to the pull routes': the author approving gets 422, not 403; an unknown merge method gets 422, not 400; a conflicting or blocked merge gets 405, not 409. The approve-then-merge test first tries an unapproved merge and expects 405 required_pull_request_reviews (main's default rule), which keeps the old route's "approval needed" coverage.
- apps/gateway/test: api.test.ts expects a blocked merge to answer 405 + merge_blockers. events.test.ts's 130k-char comment goes through stub.collab({op: "comment"}), because the HTTP route caps a body at 64 KB. harden-finegrained asserts 404 on the old paths: a pull read is pulls:read, not contents:read, so that test's contents:read coverage of a review read has no equivalent.
- tests/api/audit.mjs: the old routes' ceilings are gone, and routeOf no longer maps them. collab.mjs, collab-audit.mjs, protection.mjs and code-budget.mjs use the pull routes (code-budget asks for per_page=100, because the list defaults to 30).
- seed-demo.mjs merges the readme with merge_method rebase, which fast-forwards like the old merge, so ui-pages' banner and the baselines are unchanged. seed.json keeps its shape. Its mergeability warm-up loop used to iterate nothing (it read `.reviews` off an array); now it does.
