# code: plan

*code-lead, 2026-12-09. Intent; changes of direction are recorded in notebooks/decisions.md.*

## Goal
On githost main, tests and the owner's battery green throughout: browse trees and files (highlighted), raw and archives, history by path, blame, diff and compare between any refs, in the UI and a GitHub-shaped API; tags and releases with assets in R2; forks sharing objects; heavy work in the engine, every request bounded; the 283 MB push under 15 s (push-perf, reporting to lead).

## What exists at githost 7c17170
Engine reads (`crates/engine/src/api.rs`): log, commits, tree, blob, diff, merge. Gateway `/api/repos/:repo/{commits,compare,tree,blob,raw}` (apps/gateway/src/api.ts). UI pages r/[repo]/{tree,blob,commits,commit}. Missing: blame, history by path, archives, highlighting, GitHub shapes, tags/releases, forks.

## Shape
- **Engine interface:** `POST /engine/code/<action>` with `{repo, packs, ...}` in the body (repo names may gain an owner/ prefix). Actions: tree, blob, log (with path), blame, compare, archive, highlight. Existing `/repos/<repo>/<action>` stays until callers move.
- **Gateway:** `apps/gateway/src/code/` holds the code stream's API; GitHub v3 shapes (`/repos/{o}/{r}/contents`, `git/trees`, `git/blobs`, `commits?path=`, `compare/{base}...{head}`, `tarball`, `zipball`, `tags`, `releases`, `forks`) mounted wherever platform-lead's router puts v3 (asked 2026-12-09), plus the existing `/api/repos/:repo/...` shapes for the UI.
- **Bounded:** each gateway request = registry 1 + repo 1 + engine 1 (+ R2 get/delete for archives and assets). Archives and anything large: engine writes to R2 (temp key, multipart ≤64 MiB parts), Worker streams with one get. Blame/highlight cached in the engine by (oid, path).
- **Compare** is shared with collab: per-file object shape identical to compare's `files[]`; collab calls `/engine/code/compare` directly.
- **Forks:** design must answer collab-lead's question: how a fork's objects reach the base repo's engine (shared pool per network vs fetch at PR open).

## Staffing (lead allows 2 workers at once)
- code-browse (opus): engine + gateway API for blame, path history, archives, compare, GitHub shapes.
- code-releases (opus): tags, releases with R2 assets, then forks.
- code-lead: UI pages (highlighted file view, blame, history, compare), review, landing, record.

## Next: where the Worker/Container line falls (approved by lead 2026-12-10, +$10)
The charter's central decision. **Question:** as repositories grow, which served paths break the Worker's limits first (128 MB, 16 subrequests, or time that matters), and what moves to the Container, and when?

**Paths:** clone, incremental fetch, push, ref advertisement, tree/blob/contents, history, blame, compare/diff, archive, and search indexing (measured here; search's fixes are search-lead's).

**Shapes,** one axis at a time:
- 1 GB and 5 GB of blobs;
- 1M commits;
- 100k refs;
- a 1M-file tree with 50k files in one directory.

20 GB is extrapolated from the slopes.

**Measures:**
- subrequests, from the counter header;
- the Worker per-request RSS delta, with its confidence stated, plus a code read for input-proportional buffering;
- engine time and RSS;
- R2 object and pack counts.

**Lead's conditions:**
1. Free disk never drops below 20 GB. Delete each shape's copies by path once it's measured, and record their sizes.
2. Report per-request deltas, not raw RSS, and say how confident each one is.
3. File each break that exists today as a LANDING row naming the path's owner.

**Staff:** scale-line (opus, $32), recording in notebooks/scale-line.md. The decision text lands here when measured.
