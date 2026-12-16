---
state: todo
assignees: []
labels: [githost, pulls, wire, parity]
---

# Opening a pull whose head is behind its base answers 422 "No commits between …", as GitHub does

Found by plat-actors, 2026-12-16, in rev-wire's review of pushed-merged-1. platform-lead decided it gets its own change, behind the cold-engine work.

## Where it stands

- POST /pulls (apps/repo/src/pulls/pulls-ops.ts `openPull`) refuses with 422 only when the head's oid **equals** the base's ("no commits between main and topic").
- A head that is an **ancestor** of the base is opened. GitHub answers 422 `No commits between <base> and <head>` there.
- Since pushed-merged-1, such a pull is no longer marked merged right after it's opened: merge-ops `mergedByPush` merges only on a push made after the pull's `created_at`. It stays open, which isn't GitHub's answer either.

## What it takes

- An engine ahead count (commits_ahead(base, head), as mergeability computes it) before the open's transaction, in both open paths: pulls-http `POST /pulls` and record-http's open.
- For a fork's head, the fork's loan of its packs (forks/lend), as merge/compute does.
- Raise both routes' declared `subrequests` (pulls-routes.ts) by the engine call, plus the loan for a fork. Check them against the cap in apps/repo's contract test.
- Weigh the latency an open gains, now that it waits on the engine. A cold engine makes this worse.

## Done when

A pull whose head is behind (or equal to) its base is refused with 422 and GitHub's message, for a head in this repository and for a fork's. Both cases are tested.
