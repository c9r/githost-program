# The scale line: which served paths break first as repositories grow

*scale-line (worker under code-lead), started 2026-12-10. githost main 48821d3.*

The question (code-lead's brief): as repositories grow, which served paths break first in the
Worker, what moves to the Container, and when. A path **breaks** when it exceeds 128 MB of
memory or 16 subrequests, or gets slow enough to matter. Locally the native engine
(crates/engine) stands in for the Container, and the gateway Worker and its DOs run in workerd.

## Method

**Tools** (program repo `projects/code/tools/scale/`):
- `gen.mjs <shape> <dir>`: a deterministic shape via `git fast-import`, one axis per shape.
  `refs/heads/main` is the base and `refs/heads/next` = main + one small commit (the incremental
  push and fetch). `meta.json` lists the push steps along main: each step's new pack is at most
  ~88 MiB, so the load follows production's 100 MB body cap (serve runs with `STRICT=1`).
- `measure.mjs <githost> <dir>`: starts `scripts/serve.mjs` on a free port with the shape's own
  `GITHOST_STATE_DIR` and `SUBREQUEST_BUDGET=count` (so a count past 16 is seen, not a 500).
  It loads the shape step by step with real `git push`, waits for the search index, then runs
  every path twice (cold, warm). It calls `tests/load.mjs` `waitForLoad` before each case.
- `pidrss.c`: `ps` and `top` are setuid and the sandbox refuses them, so a 20-line libproc tool
  lists the RSS of the command's own descendants. The harness samples workerd and the engine
  every ~25 ms (each sample is a spawn, so in practice every 30–60 ms) during the request.

**Per request:**
- **Subrequests:** the `x-githost-subrequests` header. Git pushes are real git; the header is read
  from `GIT_TRACE_CURL`. A streamed clone's R2 gets come after the header (≤ 8 by construction).
- **Worker memory:** workerd's peak RSS during the request minus its RSS 1.5 s before, on an
  otherwise idle serve (the search queue has finished). workerd holds the gateway Worker, every
  DO and the queue consumers, so the delta is the Worker plus the DOs it calls. Noise: the
  `control/healthz` case and repeat runs; V8 heap growth is not returned at once, so a warm
  run's delta can be lower than the cold one for the same work.
- **Engine:** wall time of the request (the engine dominates on engine paths) and the engine's
  peak RSS and delta.
- **Storage:** R2 object keys (miniflare's object sqlite), live packs and garbage (the Repo DO's
  sqlite), read as immutable snapshots.

**What local workerd can't show:** production's 128 MB is per isolate, and a DO has its own
isolate; here they share one process, so a delta above ~128 MB is a break wherever it lands,
but a delta below it can still hide a DO-side break if the Worker and DO split it. The code
read below covers that.

## Code read: what the Worker holds in proportion to input

Read on githost 48821d3 (a subagent's sweep, then spot-checked by me at the lines marked ✓).

- **`Repo.state()` returns every ref, every review head and every pack key** (repo.ts:779 ✓),
  with no limit. Every code read, info/refs, ls-refs, the engine fetch, push and the search
  consumer call it, and the whole result crosses DO RPC into the Worker. `resolveRef` then scans
  it linearly. Only the streamed clone avoids it (`packList`).
- **Inside a push, every applied ref update calls `state()` again** (`emitRefUpdate`, repo.ts:903
  and :915 for creates ✓), once for `default_branch`, again for `master_branch`: a push of N new
  refs into a repo of R refs reads ~2·N·R rows inside one DO transaction.
- **Ref advertisement** (git.ts:48–55, 80–81): all refs → `JSON.stringify` → copied into wasm →
  the advertisement copied out: about four copies of the ref list at once. ls-refs `ref-prefix`
  filters inside the wasm, after all refs are materialized. wasm memory never shrinks.
- **Push response:** the engine's receive answer carries `commits` (every commit in the pack);
  the Worker `res.json()`s it (git.ts:183 ✓) and sends it over RPC to `update()`, which inserts
  one row per commit. Grows with commits per push.
- **Engine fetch:** `x-githost-tags` is one header built from every annotated tag.
- **Code reads** (`codeJson`, code/engine.ts:27 ✓): `res.json()` of the whole engine answer, no
  cap. A one-directory tree lists every entry (≤ 100,000, then the engine errors: api.rs ✓ "tree
  too large"; `recursive=1` on a tree over 100k entries is a 502). v3 `git/blobs` base64s up to
  64 MiB into JSON, and with `Accept: raw` decodes it with `atob` and a byte loop (v3.ts:268 ✓).
  Compare: ≤ 300 files × ≤ 1 MiB patches, so up to ~300 MiB of JSON in the worst case.
- **`/api/…/commits?after=`** (api.rs `log` ✓): no scan cap; it walks from the tip to `after`,
  so a deep page costs the whole depth. The search commit walk pages with it (LOG_PAGE 500), so
  indexing N commits walks O(N²/500).
- **Branches and tags pages:** `state()`, then every tip goes to the engine in the request body;
  the engine reads up to 100,000 tips and sorts them.
- **Streamed clone:** constant (1 MiB slices). Archive: constant (one R2 get).
- **No Worker path's subrequest count grows with input** (the 16-budget audits hold); the growth
  is in memory, time and DO rows.

## Results

(Filled per shape below.)

---
Handover (scale-line, 2026-12-10 16:35 PT): harness built and smoke-tested on a 200 MiB shape; the 100k-refs shape is being measured, the 1M-commit shape generating. Next: refs numbers to code-lead.
