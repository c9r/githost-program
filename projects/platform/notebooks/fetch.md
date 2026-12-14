# Fetch: filters, deepen-not, incremental fetches in the Worker (plat-fetch, 2026-12-13)

Issues: `issues/fetch-filters-and-deepen-not.md`, `issues/incremental-fetch-in-worker.md`.
Code: githost `crates/engine/src/filter.rs`, `crates/engine/src/cut.rs`, `apps/gateway/src/fetch/`,
`tests/api/fetch.ts`. Tool: `tools/fetch-measure.ts`.

## Filters: what git's own server does

Measured against `git upload-pack` 2.50 over `file://` with `uploadpack.allowFilter`, on a small
history with nested directories, a side branch, annotated and light tags. Clones with
`--no-checkout`, objects compared with `cat-file --batch-all-objects`.

- `tree:<d>`: trees and blobs fewer than d levels below a root (the root is 0), at the shallowest
  place each appears. `tree:1` is root trees only; a blob in the root needs `tree:2`.
- `object:type=<t>` is the one filter that leaves out commits and tags too: only objects of type
  t, plus whatever was wanted explicitly. A clone with `object:type=blob` gets every blob, the ref
  tips (wanted) and no other commit; git's client is content with that (promisor remote).
  My first version kept every commit and tag, as the other filters do, and the comparison caught
  it: git sent 6 objects where githost sent 7.
- Wanted objects always pass (list-objects' `filter_provided_objects` is off in upload-pack).
- `combine:` is AND of its parts, each url-encoded (`%XX`).
- `sparse:oid`: refused, as git's own server refuses a disabled filter:
  `ERR filter 'sparse:oid' not supported`, which git prints as `fatal: remote error: …`. Serving it
  means matching git's sparse-pattern semantics (cone and non-cone) exactly, for a filter no
  forge we know of serves (GitHub doesn't). Decided: refuse.
- deepen-not: the client sends ref names (`--shallow-exclude=v1`), which the server DWIMs
  (`expand_ref`: `x`, `refs/x`, `refs/tags/x`, `refs/heads/x`, `refs/remotes/x`,
  `refs/remotes/x/HEAD`). No match: `deepen-not is not a ref: deepen-not <x>`; more than one:
  `ambiguous deepen-not`. With `--depth`: `deepen and deepen-since (or deepen-not) cannot be used
  together`. The Repo DO resolves them (`fetch/deepen-not.ts`), the engine walks
  `rev-list --not <oids> <wants>` with gix's hiding traversal; the boundary is every commit with a
  parent left out. Combined with `--shallow-since`, git 2.50 itself answered "no commits selected"
  on my fixture where githost sends the commits in both sets; not chased.
- v0 needs `deepen-not` advertised (now in UPLOAD_CAPS); v2's `fetch=shallow` covers it.

Every case is in `tests/api/fetch.ts`, v0 and v2: the same objects and the same `.git/shallow` as
git's own server.

## Incremental fetches in the Worker: why the per-pack proof

The brief's sketch: record the tips at each pack, stream a suffix when the client's haves include
the tips from before it. That isn't enough, because a pack can point at objects the tips of its
time don't reach:

- a ref deleted, then the same commit reached again by an API ref create or a branch restore,
  with no new pack;
- a push built against a ref deleted while it was in flight;
- git's push excludes everything reachable from any advertised ref the client has, so a commit
  on main can reuse a blob only `feature` holds: main's next pack points at it, and a client that
  fetched only main lacks it.

A client given such a pack fails "did not send all necessary objects", or worse with
`transfer.fsckObjects`. So the engine proves, per pack, at receive (`cut.rs`): parents outside the
pack are its `bottom`; every tree or blob outside the pack must be the same object at the same path
in a parent's tree, parents first, so by induction each commit's trees reach only the pack and the
bottom's history. Anything else (copied file, rename, tag of a tree) means no cut. The DO keeps
`bottom` and `heads` (the push's tips the pack holds).

The plan (`fetch/plan.ts`) then picks packs, not a suffix: the packs whose heads are the wants,
plus the packs whose heads are their bottoms, down to bottoms that are haves. A pack with no cut
elsewhere (a merge on another branch) no longer blocks. All chosen packs have no duplicates, so
the stream never carries an object twice.

First version was the suffix; the real-git loop found what it costs: every ~8 pushes the repack
merges the newest pack into one with older ones, and that output's heads include ones the client
has, so a fetch right after the repack streamed the whole merge. Now packs holding heads the client
has may be streamed only up to 4 MiB (`MAX_REDUNDANT_BYTES`); bigger goes to the engine. The same
loop found a race: a repack landing between a push's check and its CAS marked the push as possibly
overlapping (`known` lacked the repack's key). A repack output whose merged packs were all in
`known` holds only their objects, so it's no risk; packs now record `merged`.

Negotiation is the engine's own: v0 acks the haves the server is known to hold
(`ACK x common`), then `ACK x ready` and `NAK` before `done` (multi_ack_detailed only, which git
always asks for); `ACK x` and the pack after `done`. v2: `acknowledgments`, `ready`, `packfile` in
one answer.

## Measurements

2026-12-13, plat-fetch. Measured with `tools/fetch-measure.ts` on the many-objects repository (2,000 commits, 981,516 objects, 91 MB pack, a tag `mid` at main~1000). Before is main at cd7e9748; after is the change rebased onto it. The machine was running about 30 sessions on 10 cores, so times vary 2-3x between identical runs; I ran the questionable ones back to back on both builds. Memory is the engine's own `/memory` sample: anon during the operation, then process peaks over the whole run.

**Incremental fetch (the point of the change).** Ten rounds: push one small commit, then `git fetch`, path read from `x-githost-path`.

| | engine answers | fetch p50 | max |
|---|---|---|---|
| before | 10 of 10 | 536 ms | 587 ms |
| after, run 1 | 0 of 10 (all `stream`) | 701 ms | 900 ms |
| after, run 2 | 0 of 10 (all `stream`) | 635 ms | 1,251 ms |

The latency is about the same, inside this machine's noise. On a loaded machine the engine answers a small fetch about as fast as the Worker streams one. The gain is that no engine wakes: in production, a Container that's asleep stays asleep, and a cold start is seconds. Subrequests are Account 1 + Repo 2 + one R2 get per pack (tests/api/budget.ts).

**The cut at receive.** The first version walked every tree in the pack. On the 982k push that was 200,000 trees and about 100 s; the push took 111 s against 7.6 s on main. The fix sorts the pack's outside references first. Commits join the bottom; trees and blobs need proving, and only then does the walk run. It stops once everything is proved and is capped at 10,000 trees, about 0.5 ms each with the parents' trees, so a few seconds at worst. After the fix, the same push's cut is 0.63-0.79 s over three runs. Pushes back to back: main 12.1 s and 19.5 s, the change 16.2 s and 22.5 s, with traversal alone varying 3.1-7.3 s. The loop's small pushes walk only their changed trees, and every one proved a cut (all fetches streamed).

**Filters and deepen-not.** Before, main refused all of these with HTTP 400. Only blob:none, blob:limit and tree:0 were served.

| clone | objects | after (two runs) | engine anon during |
|---|---|---|---|
| tree:0 | 2,001 | 1.7 / 1.9 s | ≤ 120 MiB |
| tree:1 | 4,001 | 23 / 18 s | ≤ 121 MiB |
| tree:2 | 58,460 | 14 / 12 s | ≤ 160 MiB |
| tree:3 (everything) | 981,516 | 62 / 99 s | ≤ 148 MiB |
| object:type=commit | 2,001 | 0.8 / 3.0 s | ≤ 149 MiB |
| object:type=tree | 56,462 | 31 / 24 s | 214 / 246 MiB |
| combine:tree:3+blob:limit=1k | 981,516 | 79 / 78 s (18 / 32 s back to back) | ≤ 329 MiB |
| --shallow-exclude=mid | 493,119 | 27 / 40 s | ≤ 329 MiB |
| --shallow-exclude=mid --filter=blob:none | 29,248 | 14 / 17 s | ≤ 253 MiB |

Every count matches what git's own upload-pack sends for the same request (tests/api/fetch.ts compares them exactly on a fixture). Over the whole run, the engine's process peaks were 471-501 MiB RSS and 338-379 MiB anon after the change, against 568 / 447 on main. Full clones and the 982k push dominate both. Filters keep the engine's memory where clones already put it: the tree:<n> walk holds one (kind, depth) per object, the same order of size as counting, and delta compression is unchanged.

blob:limit=1k at first looked slower (120-129 s after, against 53 s before), but it's the same per-object filter loop as main's. Back to back, it was 30 / 31 s on the change and 16 / 38 s on main, so that was noise.

