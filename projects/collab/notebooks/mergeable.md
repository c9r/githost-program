# Mergeability kept current on write

collab-mergeable, 2026-12-13.

**Where it stands:** landed on githost main at 292ec766 (with 01c7b9e9). Passed before landing:
tsc, oxlint, oxfmt, gateway unit (505, plus test/mergeable-failed.test.ts), the engine's mergeability
test, tests/web (the Overview measures 6, its new ceiling), the battery (56/56), and the tests/api collab
shard with the new checks. On the rebased tree that shard's only failure was the audit's "conversations
routes never measured", which came in with the conversations landing (56fa5dac) and isn't touched here.
Owed: a frame of the Overview with a Checking card for design-director.

## Why

The Overview (apps/web/src/pages/index.astro) groups waiting pull requests by mergeability and
shows their size, both read from the cross-repository review index (`GET /api/pulls`). Nothing
kept those current on write: the collab consumer's head-check engine call asked for code owners
and paths only (`methods: []`) and stored `mergeable: "unknown"`, `size: null`. So the page checked
up to two unknown ones per view (`CHECK`, through `api.pull`); the rest said "unchecked", and one
that really conflicted sat under Open questions instead of Has conflicts. lead called it silent
truncation. Now it's complete by construction: computed on write, never on read.

## What changed

- **Engine** (`crates/engine/src/api.rs` mergeability): `size: true` adds `size: {files,
  additions, deletions}`, merge-base(ours, theirs)..theirs, the same sums `diff` with `base` and
  `stats` gives the pull request's own page. One more tree diff in the call that already did the
  merge dry runs; no new endpoint. Test: review.rs `mergeability_per_method`.
- **Head moves** (pulls/consumer.ts `headCheck`, was `codeOwners`): the same one engine call now
  asks for every method (default), `owners`, `paths` and `size`, and notes the full check
  (mergeable, conflicts, size, methods, owners). Still state 1 + engine 1 + note 1 = 3.
  Every method, not just merge, because the gate and the pull's stored view (shape.ts `stored`,
  gate.ts) read `methods.rebase` from the note; a merge-only note would have left rebaseable null.
- **Base moves** (new pulls/mergeable.ts): `Repo.apply` calls `baseMoved` for every ref update; if
  any open pull request targets the branch, the DO emits one `collab.mergeable` `page` event
  (`{base, tip, after: 0}`) through its outbox. The collab consumer applies it: `mergeablePage`
  (Repo DO 1) emits one `pull` event for each of the next 25 (`MERGEABLE_PAGE`) open pull requests
  above `after`, and a continuation `page` if there are more. A page whose base has since moved
  stops (the newer move started its own chain). A `pull` step: `mergeableJob` (Repo DO 1; nothing
  if closed, base gone, or already checked for this head and tip), engine 1, `noteCheck` 1 = 3.
- **Retarget** (store.ts `updatePull`): emits one `pull` step. Before, a retargeted pull request
  stayed unknown until its page was opened.
- `collab.mergeable` is in `NOT_IN_FEED` (events/feed.ts): bookkeeping, not activity.
- `noteCheck` keeps a page-computed `commits` count for the same head when a write-time check
  (which doesn't count commits) replaces the note.
- **Overview:** `CHECK` and the read-time `api.pull` calls are gone; rows are the index's as they
  are. "Ready to merge" requires `clean` or `fast-forward` (before: anything not `conflict`, so an
  unchecked one could be offered a Merge button). Pending says "Checking" (design-director agreed
  wording and placement: stays in whoever's-move group, never under Ready). design-director's
  answer: agreed, with the badge in sentence case, "Checking"; if the pull request's page ever
  shows the state in words, use GitHub's "Checking for ability to merge automatically…" (it
  doesn't: it computes live). They asked for a frame of the Overview with a Checking card once it lands.

## Subrequests (audited, tests/api/audit.ts QUEUE_CEILINGS)

| job | calls | ceiling |
|---|---|---|
| pull_request opened/reopened/synchronize | state, engine, note | 3 |
| collab.mergeable.page | Repo DO (emits ≤ 26 events; the DO's outbox sends them) | 1 |
| collab.mergeable.pull | job, engine, note | 3 |

## Tests

tests/api/mergeable.ts (collab shard): a head push (opened, then synchronize) gets mergeability
and size into the index with no page opened; a base push that conflicts makes the row `conflict`
with its paths (the Overview's Has conflicts) and the pull's own GET agrees (`dirty`); a base with
30 open pull requests is rechecked across a continuation page, every invocation within its
ceiling, read from serve's audit log.

## Failed checks (collab-lead's change)

On the collab queue's last delivery (`LAST_ATTEMPT` 11: max_retries 10), a check whose engine call
fails is noted as `mergeable: "error"` with `failedAt`, and the index row gets `checkFailedAt`. The
Overview says "Couldn't check: open it to retry" (opening the page notes a fresh check) and never
places it under Ready. shape.ts `stored` treats it as unknown. Unit seam:
apps/gateway/test/mergeable-failed.test.ts (a fake ENGINE answering 503, attempts 11 notes "error",
attempts 10 throws and notes nothing). LAST_ATTEMPT is tied to wrangler's max_retries by a comment
only; if max_retries changes, change it too.

## Left / caveats

- A pull request whose base branch doesn't exist (tip null) is never checked on write (headCheck
  returns early), so it says "Checking" until its page is opened. Rare. Same as before for owners.
- docs/contributing/ui.md says ui-same opens every open pull request because lists show
  mergeability as last computed; that's no longer needed, but harmless. Not changed.
