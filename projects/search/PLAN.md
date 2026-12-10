# Search: plan

*search-lead, 2026-12-09. The intent; the reasoning is in notebooks/design.md.*

## Order

1. **Code search** (first, depends on nothing). Engine-built trigram index of each repository's default branch, stored in R2 as at most 8 segments, updated incrementally on push, queried in the engine. Measured on the battery's large repository before building far.
2. **Gateway, API, UI for code search.** `GET /api/search/code?q=` shaped like GitHub's `/search/code`, `repo:`/`path:`/`language:`/`extension:` qualifiers, permissions at query time; a search page reached from the global shell.
3. **Repositories, issues, PRs, commits.** Once platform publishes `can()` and the data model, and collab's issues exist. Fed by their events through Queues into a denormalised index (D1-free: a Search DO with SQLite FTS5), queried with one DO call.

## Workers

- `search-engine` (Opus): the engine's index build, segment merge, query, and measurement. Owns `crates/engine/src/search*`.
- `search-gateway` (Opus): gateway trigger and manifest, `/api/search/*`, the search page. Owns `apps/gateway/src/search/`, `apps/web/src/pages/search/`.

The interface between them is fixed in notebooks/design.md ("Engine interface").
