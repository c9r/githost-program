# code-browse notebook

Engine and gateway reads for the code stream: history by path, blame, compare, archives, GitHub v3 shapes.

## 2026-12-09 code-browse

**Built** (githost branch `code/browse`, e64983b, WIP: typechecks, engine compiles, unit tests pass; not yet run end to end):

- Engine `crates/engine/src/code.rs`, `POST /engine/code/<action>`, body `{repo, packs, ...}`. Repo names accept `name` or `owner/name`. Actions:
  - `tree`, `blob`, `log`, `commits`, `diff` (the old api.rs functions, now reachable here too); the gateway's reads all moved to this route. `/repos/<repo>/merge` stays where it is (collab's).
  - `history`: `{start, path?, limit, skip?, cursor?}` → `{commits, next, scanned, skipped}`. Git's default simplification: a commit is listed if the path's entry differs from every parent's; if it matches a parent (TREESAME), only that parent is followed. The walk is a commit-time priority queue. **Bounded:** at most 20,000 commits walked per request; `next` is the frontier (comma-separated oids), passed back as `cursor`.
  - `blame`: gix `blame_file` with rename tracking; `{commit, path, ranges?}` → hunks `{start, lines, commit, origStart, origPath}` (1-based) and each commit once in `commits`. Cached on engine disk at `<repo>/cache/blame/<commit>/<fnv(path, ranges)>.json`, with the key checked on read.
  - `compare`: `{base, head, page, perPage≤250}` → mergeBase, status (identical/ahead/behind/diverged), aheadBy/behindBy (counts capped at 100k, flagged `countsCapped`), commits oldest first, and `files` on page 1 only: ≤300 files sorted by path, patch ≤1 MiB each, plus `sha`, `changes`, `filesTruncated`, `totalFiles`. Shared file shape: `{path, oldPath, status (added|deleted|modified|renamed|copied), additions, deletions, changes, binary, patch, sha}`.
  - `commit`: the commit plus files and stats in one call (the UI's commit page needed two before).
  - `contents` (dir or file, base64 ≤1 MiB) and `object` (git trees, recursive, truncated at 100k entries; blobs ≤64 MiB base64), for the v3 shapes in one engine call each.
  - `archive`: gix `worktree_stream` + `worktree_archive` (tar.gz, zip), prefix `<repo>-<shortref>/`, mtime = commit time. Written to R2 through `/internal/packs` (single put, or multipart for >64 MiB) under `<repo>/archive-<tree>-<fnv(prefix)>.<ext>`, which packstore maps to `tmp/` (the 1-day lifecycle rule). **Decision: cache by tree, don't delete**: the engine keeps a marker for 12 h and returns the key without rebuilding; the gateway does one R2 get, and if the object has gone it asks again with `force`.
  - `highlight`: slot returning 501 for code-lead.
- Gateway `apps/gateway/src/code/`: `engine.ts` (client, ref resolution), `routes.ts` (`/api/repos/:repo/{commits[?path=&cursor=],commits/:oid,compare,tree,blob,raw,blame,archive/<ref>.tar.gz|.zip}`, moved out of api.ts), `archive.ts`, `v3.ts` (route table: contents, git/trees, git/blobs, commits with Link pagination, commits/:ref, compare/:basehead, tarball, zipball, plus our blame).
- `apps/gateway/src/v3mount.ts`: temporary `/api/v3` mount over route tables `{method, pattern, action, handler(ctx)}` shaped like platform's MODEL.md §4, so the switch to platform's router moves tables unchanged. `ctx.can(action, ref?)` maps onto today's grants. code-releases adds its table to `TABLES` there (agreed by message).
- `engineFetch` routes `/engine/...` calls to the repo's Container instance through an `x-githost-repo` header, since the repo isn't in the path any more.

**Subrequests (by construction, not yet measured):** Registry 1 (access) + Repo 1 (state) + engine 1, + Repo 1 (pushedBy) where commits are listed, + R2 1 for archives (2 engine + 2 R2 when an archive expired under a fresh marker). At most 6.

**Environment notes:** `$TMPDIR` is shared between agents, so `$TMPDIR/serve.log` got another agent's log. Ports 8811 and 18931 were already taken by other agents' servers; their `/healthz` answered. Use a log and `GITHOST_STATE_DIR` under your own agent folder, and probe the port first. Disk at 100%: `cargo clean --profile dev` freed 930 MiB.

**Next:** run it end to end; tests in tests/api; docs/API.md and docs/AGENTS.md; measure blame, compare and archive latency on a sizable repo; tell collab-lead the compare file shape.
