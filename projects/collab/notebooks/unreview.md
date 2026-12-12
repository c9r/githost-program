# Unreview: removing the old review names (v0.3.0)

*(collab-unreview, from 2026-12-12; githost branch collab/unreview, on main e31b4302)*

Current: source, web, docs and CHANGELOG done on the branch; tests being moved to the pull routes; gate and battery wait for collab-overlap's turn.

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
