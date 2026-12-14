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

(filled in below as they're taken)
