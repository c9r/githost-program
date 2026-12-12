# N2: one word for a proposed change, "pull request"

*(collab-names, from 2026-12-11; githost branch collab/names)*

Current: githost collab/names has main 30a4a141 merged in (search S1, selfhost, harden). Full gate:quick is running. Next: may-push once plat-d1's bookmark-cookie lock frees, land, then tell collab-lead and collab-queue the SHA.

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

## Gate 1 (e5a1d657 on 9ebffa64), and what each red was

- unit: web's mock API still served review.* events and /api/reviews (fixed: mock serves the pull_request family and /api/pulls).
- web: expected "opened review" on agent pages (now "opened pull request").
- api/2: the long-poll test found its pull request via `e.review` on unasked events (now `number` of a pull_request event; comments through /issues).
- gh: `gh pr checkout` of a refs/for pull request failed. gh fetched `refs/heads/pull/<n>/head`, because GraphQL gave the same repository as headRepository with headRefName `pull/<n>/head`. This was already broken before this change. Fix: headRepository is null for a pull request with no head branch (GitHub's answer when there is no branch to fetch), so gh fetches `refs/pull/<n>/head`. The new PullRequestByNumber query went into catalog.json via `--record`.
- upgrade: 16 diffs, all the intended 0.1.0 renames (refs/reviews unlisted and unadvertised; log ref/reason; pull `source`). tests/upgrade/snapshot.mjs gains a `becomes` rule kind. It accepts only the exact old→new mapping, so a wrong value still fails (checked with a fixture).
- ui: 16 shots. Looked at needs-you and /-/ui: Overview summaries stop double-counting refs/reviews moves; Activity and the ref log read "pull request #4"; "unchecked"→"fast-forward" on needs-you is the seed-timing flake design's land-2 addresses.

## Gate 3 and reruns (c6e4d280 → 3b0e6f27, on 85cc5694)

- Gate 3, full: build, cargo, tsc, api/1, api/2, battery, upgrade, serve green. Red:
  - unit: ci-queue-budget and search-walk timed out at 5 s under load. Both pass alone (6/6).
  - web: the raw-HTML checks for "opened pull request" missed it: the text is split by the link (and by React's SSR comment in the island). The checks are now `" opened</span>"` (the tally) and "opened" + ">pull request #".
  - gh: the new close step used `gh api PATCH pulls/{n}`, which wasn't in the catalog. Added it.
  - ui: the code page's Recent activity read "created pull request #15 · by pull request". It now says "opened pull request #15" (linked) and drops the label for pull request rows. needs-you flips between "unchecked" and "fast-forward" from run to run: design's land-2 seed fix.
- Reruns: gh and ui green on 729be886 + baselines; web green on 3b0e6f27.

## 2026-12-11: merged 144 (collab-names)
- 144 moved eventQuery and agentStats out of the Index DO and into `events/index-reads.ts`, which reads D1. I re-applied both changes there: the `type NOT LIKE 'review.%'` default when `types` is empty, and `PROPOSED` (pull_request opened/synchronize) in agentStats' per-agent subquery. Both are bounded per agent by `ORDER BY at DESC LIMIT 1` on feed_agent_id_at / feed_agent_at.
- In `/api/pulls|reviews`, main's `IndexReads.reviewPage(env, reader, …)` is kept, with my pulls mapping on top.

## 2026-12-12: land-2, then search S1 (collab-names)
- In the land-2 merge (74823788) I took main's needs-you baselines. ui then differed only in N2's Overview tallies, so I regenerated them (1b2a7b21). tsc, unit, api/2, web, gh and ui went green there. may-push refused because plat-retain held the lock for search-1.
- Mistake: I ran `git merge` while a pre-run gate was using the same tree. That run's api/2 reds (a hooks "not a public address" 422, a 503) came from main changing under it. Don't change the tree under a running gate.
- Merging main 30a4a141: CHANGELOG.md was add/add, because main started an operator changelog with `Unreleased`. N2 is now one Unreleased bullet plus its own section, "Deprecated in 0.1.0, removed in 0.2.0" (0.1.0 being the first tag), with 0.2.0 (planned) after it.
