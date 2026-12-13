# Story 3 · Push

*explain-lead, 2026-12-13. Session 20261213-182401-6918d6f3, https://vizmode.ai/s/20261213-182401-6918d6f3.
Checked against githost main 6e96192b (v0.7.10).*

Beats: request, pipe, tee, check, cas, race, adopt.

## Claims and sources

- A push is one POST with a command list (old, new, ref), a flush, then one pack: git's protocol;
  read_commands in crates/engine/src/main.rs.
- The Worker checks the credential (Account DO), then one Repo DO call authorizes and returns the
  live pack list (`auth.also.push`, else `pushStart`): apps/gateway/src/git.ts receivePack;
  ARCHITECTURE.md "Push" step 1.
- The body goes to the engine untouched, pack list in `x-githost-packs`; the engine parses the
  commands with crates/wire (`x-githost-parse: 1`): git.ts receivePack, main.rs handle().
- The engine indexes into staging (`<repo>/staging/<key>`), which no fetch reads, straight from the
  request, and tees the bytes to R2 in one put when the length is declared and ≤ 64 MiB (PART);
  otherwise uploads the staged file during the check: main.rs receive(), Tee, ChannelReader.
- The engine reaches R2 through the gateway's /internal/packs routes, one R2 call per request, its
  own invocations (EngineEgress in production): ARCHITECTURE.md routes and "Engine interface".
- Check: decode every object once via delta trees (references(), DeltaTreeLookup); every
  referenced id must be in the new pack or a live pack, looked up by binary search in the .idx
  files (live_indexes, `lookup`); never walks older history because every accepted pack passed the
  same check (receive() doc comment); counts duplicates against the live store; resolves tips and
  kinds. All-duplicate packs aren't kept; failures delete the R2 object (delete_object).
- Worker checks ref names and that branches point to commits; then the Repo DO's update(): CAS of
  every ref in one transactionSync, pack row in the same transaction only if a ref moved; stale
  `old` gives `stale info (fetch first)`; atomic: all or none: git.ts, repo.ts update (~l.3005).
- Subrequests: Account 1 + Repo 2 + engine 1 = 4 (+1 R2 delete if refused). ARCHITECTURE.md's
  per-path table adds "+1 search queue send if the default branch moved", but nothing in the
  push path calls `enqueueIndex` (search/seam.ts) any more: a push's events, search's included,
  leave from the Repo DO's outbox (repo.ts ~439, events/emit.ts), not the Worker request. The cas
  beat said "or five"; corrected 2026-12-13 (explain-lead). The table's line is item 13 of
  projects/platform/issues/architecture-docs-drift.md.
- Refused pushes: the Worker deletes the R2 object (git.ts `settle`, deletePacks).
- The engine isn't told the outcome; a later request's live list naming the key adopts the staged
  pack (ensure_packs → adopt_staged); unnamed stages swept after 1 h (STAGING_MAX_AGE);
  the cache rebuilds from R2 (fetch_and_index): main.rs.

## Left out on purpose

Branch protection checks (protect.rs), overlap paths, provenance trailers, plans/storage admission,
imports over 100 MB, the DO marking `duplicates >= 1` for packs recorded after the engine's
snapshot (`known`): true, but each is a detour from the one idea. The last belongs in story 5.
