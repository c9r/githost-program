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
