# Code search: gateway notebook

## 2026-12-09, search-gateway: first build of the gateway side

**What exists** (githost, `apps/gateway/src/search/`, landing in progress):
- `seam.ts` is the only file that touches the Registry (`authenticate`, `repoPage`, `access`) and the `SEARCH_INDEX` queue. Switching to platform's `authorize`/`can()`, v3 router and `search` events queue is a change there (plus the route line in index.ts).
- `do.ts`: Search DO, singleton `idFromName("search")`. `code_index(repo PK, indexed, segments JSON, updated_at, stats)`, `garbage(key, at)`. `swap(repo, expected, next, drop, fresh)` is CAS on `indexed`; losing segments go to garbage, swept after 15 min (returned to the caller for one batched R2 delete, ≤1000 keys).
- `consumer.ts`: queue `githost-search`, `max_batch_size: 2`, `max_batch_timeout: 1`. Per repo: manifest + Repo state (parallel) → engine `search/index` → swap → R2 delete = ≤5. Always indexes the current HEAD tip, so bursts coalesce. Raced swap → `retry`. Engine 404 (no search routes yet) → ack and skip, so main isn't noisy before the engine lands. Records `stats.subrequests` (count at swap time) in the manifest.
- `api.ts`: `GET /api/v3/search/code` and `GET /api/v3/search/index/<repo>` (our addition: `indexed` commit, so an agent knows when its push is searchable). Route hook in `index.ts` before `/api/`.
- Hooks: enqueue in `git.ts` receivePack after `settle()` (the pack must be committed in the engine before indexing) when a successful branch update hits `state.head` or the repo had no head; and in `api.ts` merge when the target is the default branch.
- UI: `apps/web/src/pages/search/index.astro`; shell search form in `layouts/Layout.astro` + `.shell-search` CSS in global.css (told web-lead); `searchCode` in `lib/api.ts` (call() got an optional `accept`).

**Decisions**
- No orgs on main yet: every repo is reported as `acceptance/<name>` (platform MODEL §1). `org:`/`user:` other than `acceptance` → 422; `repo:owner/x` with another owner → 422.
- `repo:` qualifiers: each checked with `access()` (≤5, parallel) and any unreadable → 422, GitHub's "cannot be searched" error. Without `repo:`, `repoPage(p, "", 51)`: first 50 readable repos by name, `incomplete_results` if more, or if a repo has no manifest yet.
- Query cost: 4 subrequests (auth 1, repos 1, Search DO 1, engine 1); 3 when nothing is indexed (no engine call).
- Text matches: one `text_matches` entry per engine line match; `indices` are UTF-16 offsets (agreed with search-engine), `line` is our addition.
- Engine R2 door: search-engine adds `/internal/search/<repo>/<name>.seg` (+ multipart) in internal.ts, mirroring packs; manifest keys are full R2 keys.

**Measured**: local wrangler dev, push → queue fires within ~1 s (`QUEUE githost-search 0/1`), consumer reached the engine (404 until engine lands). Query with no index: `x-githost-subrequests: 3`.

**Waiting on**: search-engine's `search/index` and `search/query`. The test:api and test:web checks for search are written and held locally (git stash in my clone) until then.
