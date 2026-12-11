# N2: one word for a proposed change, "pull request"

*(collab-names, from 2026-12-11; githost branch collab/names)*

Current: githost collab/names 6b0dce09 has the whole change, tsc green (gateway, web). Waiting for collab's heavy turn (collab-pr-pages holds it) to run unit, test:api, web, battery, then gate:quick; then land after pr-pages.

## What the surface said, on main 2c8066ec

- One refs/for push made three feed rows for one act: `ref.updated` on `refs/reviews/2` (reason "review", shown "created review 2 by review"), `review.opened`, and `pull_request` opened. Every `review.*` act already has a GitHub-family twin from `record()` (issues/store.ts): opened→`pull_request` opened, updated→`pull_request` synchronize, verdict→`pull_request_review` submitted, commented→`pull_request_review_comment`/`issue_comment`, merged→`pull_request` closed{merged:true}, suggestions_applied→`pull_request` synchronize.
- Webhooks never carried `review.*` (HOOKS_QUEUE skips dotted types), and `push` to refs/reviews/* is dropped by hooks/deliver.ts. So "webhook names" have nothing to alias.
- `refs/reviews/<n>` was advertised to git (refsAfter UNIONs refs with refs/pull/<n>/head); refs/pull/<n>/head is GitHub's name and stays.
- refs/for push output said nothing about the PR it opened.
- Activity (EventItem, ActivityFeed, index.astro, agents/[name]) rendered `review.*`; format.ts refName showed refs/reviews/N as "review N".
- The double merge on the PR timeline: dropped from scope (collab-lead, 2026-12-11): it was the page drawing "closed" as a second merge; design's pr-type fixes it in land-3.

## Plan

- No releases exist yet: CHANGELOG.md (new) names 0.1.0 as the deprecating release and 0.2.0 as the removing one.
- collab keeps emitting `review.*` for one release; the feed leaves them out unless `types=` names them; v3 events leave them out. refs/reviews/* moves emit no `push` envelope (ref_log and the acceptance log unchanged).
- Activity renders the pull_request family.
- refs/for push output: `remote: pull request #n: <url>` (opened/updated).
- `/api/repos/:r/reviews*` and `/api/reviews`: aliases, `Deprecation`/`Sunset`-style headers (RFC 9745 `Deprecation`), documented deprecated in docs/API.md.

## Agreed

- platform-lead (2026-12-11): yes to the plan. I write the feed default and the push skip; they review. agentStats `pushed_at` also counts the agent's pull_request opened/synchronize rows (API.md: "its last push or proposed change"). Collision: plat-d1's landing (c) moves eventQuery into events/index-reads.ts; whoever lands second ports the one clause `type NOT LIKE 'review.%'` unless `types=` names one.
- code-lead (2026-12-11): no objection to filtering refs/reviews in refsAfter; filter inside the inner SELECT's LIMIT so keyset paging stays exact (done). Recheck the 100k-ref advertisement tests and a mirror clone.
- collab-pr-pages: I don't touch pulls/index.astro, compare.astro, [owner]/[repo]/index.astro; I rebase over them.

## What landed in the branch (6b0dce09), and why

- Push output: `remote: Opened pull request #n (refs/for/main): <url>`, one side-band packet per line (side-band's 995-byte packets would not hold 20 lines in one).
- `/api/repos/:r/log` rewrites refs/reviews rows at the API (`shownLogRow`), not in storage: the acceptance log reads the same table and must not change.
- `/api/pulls`: the cross-repository index had no non-review name; the web's Overview and /pulls now call it. Repo-level web calls (`api.review`, `api.reviews` in the Overview's detail fetch and the repo home page) still use the deprecated per-repo endpoints: moving them to v3 pulls is a 0.2.0 prerequisite (web, and the repo home is pr-pages' file).
- Deprecation headers: RFC 9745 `Deprecation: @1796947200` (2026-12-11) and `Link rel="deprecation"` to docs/API.md#pull-requests, on every /api/reviews and /api/repos/:r/reviews* response including errors.
- lib/feed.ts `said()`/`tally()`: one description of the pull_request family for EventItem.astro and ActivityFeed.tsx (the island keeps its own SHOWN_TYPES so it doesn't bundle lib/api). Activity filters out actions it doesn't describe (labels, assignment, auto-merge).
- Old feed rows (ref.updated on refs/reviews/N, reason review) still render: refName says "pull request #N", reasonLabel says "by pull request".
- A slip to remember: `Write` on apps/web/src/lib/feed.ts overwrote an existing file (latest(), allEvents()); restored before the commit. Check for a file before creating one.
