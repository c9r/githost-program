# code: plan

*code-lead, 2026-12-09. Intent; changes of direction are recorded in notebooks/decisions.md.*

## Goal
On githost main, tests and the acceptance battery green throughout: browse trees and files (highlighted), raw and archives, history by path, blame, diff and compare between any refs, in the UI and a GitHub-shaped API; tags and releases with assets in R2; forks sharing objects; heavy work in the engine, every request bounded; the 283 MB push under 15 s (push-perf, reporting to lead).

## What exists at githost 0ebbaf2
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

## Decision: where the Worker/Container line falls (2026-12-10)

scale-line's recommended text, with code-lead's corrections for what has landed since its measurement (#96, #97, #101). The evidence is in notebooks/scale-line.md ("Summary: the break table", "Container sizing"); the fixes are LANDING #96–#104, #107 and #108.

> **Where the Worker/Container line falls (scale-line, measured 2026-12-10 at githost c80defc; notebooks/scale-line.md).**
>
> **The Worker does, at any size:**
> - Authorization, routing, the Repo DO's ref CAS, and the small, fixed set of calls each request makes (4–7 measured on every path at every shape; none grew).
> - Streams of stored objects with one R2 get each: full clones of ≤ 8 clean stored packs, stored archives, release assets, raw files, and the engine's temporary fetch packs. Every stream goes through 1 MiB BYOB slices (packstore `sliced`), never R2's own chunks.
> - Ref advertisement and ls-refs, streamed from the Repo DO in keyset pages of 2,000 over one RPC (#97, landed c980455): flat memory at any ref count (100k refs: +11 MB).
> - Code reads whose answers the engine has already capped: JSON ≤ 1 MiB of inline content, ≤ 1,000 directory entries (v3 contents), ≤ 100k tree entries truncated (never an error), ≤ 300 files and 250 commits listed for compare (walks capped at 300k commits, #101). Anything bigger is raw (streamed) or paged.
> - Never: anything whose memory grows with refs, entries, commits or bytes. No `state()` on reads (#99): resolve one ref and read the pack list.
>
> **The Container does:**
> - Every pack not served whole from stored packs: incremental fetches, shallow and filtered fetches, clones of repositories with > 8 packs or overlapping packs.
> - Receive (index, connectivity, protection walks bounded by commits pushed), repack, archives, blame, history, compare, diff, highlighting, search indexing, and CI's checkout (by path, not the whole tip, #107).
> - All of it within per-call budgets: walks are capped and resumable (history 20k, compare 100k, blame and `log?after` capped, #100/#101), and answers are capped as above.
>
> **What moves work, and when:**
> - **Pack count > 8, or any overlapping pack** → the geometric repack in the Container. A merge reads at most R_max bytes (#124: `GITHOST_REPACK_MAX_BYTES`, default 4 GiB for standard-4), and the engine refuses more. A pack over R_max/2 is frozen: never merged again. The geometric plan runs over the unfrozen packs wherever they sit, with at least 4 of the 8 streamed slots. Merges may be non-contiguous; that's safe because every stored pack is self-contained (receive is no-thin, and repack writes no thin packs), and a streamed clone after a non-suffix merge passes `fsck --full` (tests/api/repack-cap.mjs). Frozen packs count toward the 8, so full clones go to the engine from about 4 frozen packs, roughly 4 × R_max/2 ≈ 8 GB on standard-4. Measured at R_max = 64 MiB on 512 MiB: engine repack peak 1,521 MB → 233 MB RSS.
> - **Garbage in frozen packs**: frozen packs never merge, so objects made unreachable by force-pushes or branch deletions stay in them, and an overlapping frozen pack keeps its duplicates. A reachability scan in the Container measures each frozen pack's live fraction. It runs only after a force-push or deletion since the last scan. **Build the frozen-pack rewrite when a scan finds a frozen pack under 50% live, or a repository with more than R_max/2 wasted bytes in frozen packs (unreachable, or duplicated: an overlapping frozen pack is never deduplicated either).** The rewrite copies one pack's reachable objects, reusing their deltas, with no delta search, one pack per alarm step, and swaps only if no ref moved since its scan. Until then this is deferred, and the scan is the first increment (see the notebook's "Frozen-pack rewrite").
> - **Fetch needs a new pack** (haves, shallow, filter, include-tag past stored) → engine fetch (as now).
> - **Live packs > the instance's disk / 2** (standard-4: ~9.5 GB) → the engine caches recent packs and their indexes, and reads cold objects from R2 by range. Below that it caches all of them, and drops merged packs at the repack swap (#108).
> - **Refs**: no Worker threshold after #97 (streamed, one call). The cost that remains is the git client's own refspec matching (~100 s for a 1k-ref push into 100k refs), not ours. Past ~1M refs, revisit the DO's SQLite scan time per page.
> - **Refs per push**: at most 1 MiB of commands and at most 5,000 ref updates per push (#123), each refused with a report-status reason git prints. CPU sets the 5,000, not memory: the Repo DO applies a push in one transaction, and 9,000 updates took 9–18 s locally against a 30 s CPU limit, while 5,000 take 1.5 s into 1k refs and 7.0 s into 100k. Worker JS stays ≤ 14 MB at the cap. Source for the number: GitHub sets no per-push ref limit by default; repository admins may set an optional push policy (docs.github.com, "Managing the push policy for your repository"), and GitHub creates no webhook events when more than 5,000 branches are pushed at once ("Webhook events and payloads"). githost's 5,000 is its own, aligned with that threshold, and the refusal says so. Local workerd RSS (+65–117 MB) is mostly the DO's SQLite in the same process (scale-worker notebook, "#98 follow-up").
> - **Commits per push > 100k** → the DO records `commit_pushes` in bounded batches (an import does it in steps), and protection walks are budgeted per push.
> - **Directory > 1,000 entries** → v3 contents answers 1,000 and points at git/trees. **Tree > 100k entries** → v3 git/trees truncates at 100k, as GitHub does. Measured +53 MB by scale-line, but +34–99 MB by scale-search on repeat runs (notebooks/scale-search.md, Handover), so at the cap it's close to 128 MB. Re-measured by scale-trees (7 runs, 120k-file shape): **+131–136 MB cold, over the isolate's 128 MB**. Fixed by #129: the engine writes GitHub's body with its URLs, and the Worker streams it unparsed. +0.6–1.2 MB cold, identical 22,997,998-byte body, subrequests 5 → 5, engine +219 → +37 MB (notebooks/scale-trees.md). githost's own UI endpoint `/api/repos/…/tree?recursive=1` truncates at 10k instead (#103), because it measured +62 MB cold at 100k. That's a memory bound in the Worker, and the UI never needs more. Never an error.
> - **Blob > 1 MiB** → v3 contents sends no inline content (GitHub's rule). v3 git/blobs streams base64 JSON or raw through the Worker (#96, landed e614cdc: 64 MiB at +5 MB); > 100 MB is refused `too_large`, as GitHub does.
> - **History depth**: every walk is capped per call and resumable with a cursor; no call walks unbounded depth.
> - **Container size**: choose the instance per repository from its live pack bytes and object count (the sizing table). Repositories past standard-4's disk need the partial cache first.
>
> **Checks before relying on this in production:** the clone check is done (scale-line, notebooks/scale-line.md "Clone memory: Worker or runtime?", be085fe). With V8 capped at 128 MB, a 2.15 GB clone completed. The same growth appears when R2's body is returned natively with no JS in the path (+1,722 MB vs +1,819 MB through readPack), so it's local R2's, not the Worker's (which holds O(1 MiB)); confidence high. Still to do: a deploy-time run of the subrequest audits (#44 and the others) against real R2.

## Deferred: the partial engine cache (agreed with lead 2026-12-10)
**Designed, not built.** The engine caches every live pack of a repository on its Container disk, and while it repacks, the cache briefly holds 2× live. With #108 (merged packs dropped at the swap), the largest repository an instance can serve whole is about disk ÷ 2: **~9.5 GB live on standard-4** (20 GB disk). The other instance types are in notebooks/scale-line.md, "Container sizing".

Past that threshold the engine needs a partial cache:
- keep the most recent packs and every `.idx` on disk. An `.idx` is about 28 bytes per object, not a fixed share of the pack (see the note in notebooks/scale-line.md);
- read cold packs' objects from R2 with ranged gets, one per run of objects. These are made from the Container, so they're outside the Worker's subrequest budget.

**Why it isn't built now:**
- No repository here is near that size.
- It can't be tested on this machine. A realistic test needs a repository bigger than a simulated instance disk, plus a second copy in local R2. That's 20+ GB against this machine's 20 GB free-disk floor, and local R2 has no real latency to tune ranged reads against.
- It must be built and measured, ideally on a deployed Container (the owner's call), **before githost serves any repository over ~9.5 GB live**.

**Built first instead:** the merge cap. Each geometric merge's output is capped at R_max for the instance (standard-4: ~4 GB or ~15M objects), and packs at R_max are frozen, so no single repack ever needs the whole object set. code-lead sends lead a plan and cost after #108 lands.
