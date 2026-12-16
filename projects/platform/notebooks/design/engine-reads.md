# Engine reads apart from the writer

plat-d1, 2026-12-16 evening. Reviewed: rev-eng (§3–§5) and rev-wire (§2, §6) passed, with their changes in.
**As built** (step 3, dark) is near the end.
platform-lead's brief: one EngineDomain and one Container per repository means every clone lands on the single
writer. Writes need one place; reads don't. Whole clones go to plat-pack's cover-base (cover-base.md). This is the
other half: **fetches that need a build run on read-only engine instances, pooled by something other than the
repository, reading stored `.idx` by range from R2** (eng-load's upload-pack work).

Line numbers are githost main as of this evening.

## Where it stands

- RepoService `/git/fetch` (apps/repo/src/git/git-service.ts `postFetch`): D1, RepoDomain's plan, then either
  EngineService concat (a stream of stored packs) or `engine.domain.uploadPack(plan.engine, rest)`.
- The client addresses EngineDomain by the grant's repository, `r<id>` (engine-client.ts `domain`, line 96), and
  EngineDomain refuses a grant for any other name (engine-domain.ts ~825). One DO, one Container
  (`this.ctx.container`), sized by the repository, 2-minute idle. No `max_instances` anywhere.
- That Container does everything for its repository: receive-pack, upload-pack, code reads, merges, archives,
  every job (repack, scan, rewrite, check, cover), search, import, logs zip. No admission: one thread per request
  in Rust, none counted in the DO.
- Upload-pack fills a disk cache with whole packs (`ensure_packs` → `fetch_and_index`, a whole GET and a gix
  re-index each) before its first byte. Receive already reads stored `.idx` by range (ranged.rs).

**The plan already holds everything the build needs.** `planFetch` (git-fetch.ts) gives the engine an
`UploadPackHead`: the grant, its scope (`read` prefixes, `keys`: every live pack, `forget`), the tags for
include-tag, deepen-not resolved to ids, the protocol, and `readable` for wants by id. The engine holds no refs
and no pack list: the list comes from the request, and a want outside the listed packs is `not our ref`.
Nothing in an upload-pack needs the writer's Container. The writer's local state is only a cache of what R2
already holds (and staged pushes, which a fetch can only see once listed, and listed means stored).

## The design

### 1. A reader is its own Durable Object class with its own Container: `EngineReader`

- Named `reader-<i>`, `i` in `0..N-1`. Its routes: `POST /upload-pack`, and later `POST /code/:action` for the
  read-only actions (step 5). Nothing else: no receive, no merge or make, no job, no import. A reader can't write
  by construction, not by a check someone can forget.
- It shares EngineDomain's start, forward and grant-verify code (StartOnce, `send`, `readFramed`, the seal's
  digest check), factored into a module both import, and the same image. The native engine runs in a read-only
  mode (`--reader`): only `/repos/<repo>/upload-pack` and the read-only code actions, `/data` a cache with an
  LRU bound, no staging.
- Why not EngineDomain with other names: EngineDomain is sized per repository, holds upload ids and job records,
  and its grant check is `claim.repo === ctx.id.name`. A reader is sized once, holds nothing durable, and serves
  any repository a valid read grant names. Two classes keep each one's invariants simple.
- Its own Container class, with `max_instances` = N, one fixed instance type (the largest the engine's bound
  needs; eng-load's number), and a long idle (30 min): a reader serves every repository, so it's rarely idle
  and a cold one is the exception, not every first fetch of a repository.

### 2. Routing: RepoService picks the reader; RepoDomain's plan gains one field

- RepoDomain keeps deciding *what* a fetch gets (authorize, stream or build, the grant). It needn't know where it
  runs. Its plan gains one field, `affinity`: the fork network's id when the repository is in one
  (`ForksSql.selectNetwork`), else its own storage key (rev-wire). A fork and its parent list mostly the same
  packs from the same `.idx` ranges, so they should meet on one reader's cache, and single-flight can meet
  across forks.
- RepoService, which already makes the engine call, picks the reader: **rendezvous hashing** of `affinity` over
  `0..N-1` (highest `hash(affinity, i)` first). The same network goes to the same reader, so its `.idx` ranges
  and blocks cached there are reused, and eng-load's single-flight works (identical builds meet on one reader).
  Changing N moves 1/N of networks. Correctness doesn't depend on any of it (eng-load): any reader is right.
- `engine-client.ts` gets `reader(access, head, preference)` beside `domain(access, head)`: `uploadPack` takes
  which one. Config: `ENGINE_READERS` (N). `0` means today's path, EngineDomain `r<id>`, so it lands dark and
  turns on by config, and back off the same way.
- **Spill, at most once.** A full reader's engine answers `503` with `x-githost-busy` before it reads the body
  (§5). RepoService then tries the second choice, once. No third try: the bound below is fixed.
  - **The body is read before the first try** (rev-wire): RepoService reads the client's request (`rest`) up to
    1 MiB + 1 byte first. At most 1 MiB, it holds a copy and can resend it. Larger, it can't (a stream
    half-read by a fetch that got a 503 can't be replayed), so it sends the request once, as the last choice.
  - **`x-githost-last-choice: 1`** marks a try with nothing after it: the second choice, or the only one for a
    body over 1 MiB. On a last choice the engine doesn't answer `503` at the queue's 20 s; it waits in the queue
    up to the grant's `exp` less a margin for the build, and only then refuses. The margin is at least a
    typical incremental build (start at 3 min; the reader's log gives the real distribution), and the reader
    logs the wait beside any cut (`reader: cut at exp after <wait> queued`), so a margin too short shows up
    (rev-wire).
  - **What git sees** (rev-wire): git doesn't retry a 503 on the upload-pack POST, and prints only "RPC failed;
    HTTP 503", losing the body. So a last refusal reaches the client as **200 with an `ERR` pkt-line**, which git
    prints as `remote error: busy: githost's readers are full; try again in a minute`. RepoService makes it
    from the reader's 503 through the plan's existing `error` line (the same path as deepen-not's ERR). A v2
    response may begin with ERR. Step 3 tests what a real git (v0 and v2) prints.
- **v2's negotiation rounds are separate POSTs,** each planned and routed afresh. A spill can put later rounds on
  the other reader. That's fine: upload-pack holds no state between rounds, and with single-flight it costs only
  a cold cache.
- **Capacity: N spreads many repositories; one reader's room serves one busy one** (rev-wire). With one spill, a
  network only ever reaches its first two readers, whatever N is. So a burst of one repository (program's ~30
  clones) needs two readers' gates to hold it, not N. What makes that hold:
  - single-flight: identical fetches (a clone wave of one tip, the usual burst) are one build, whatever their
    count;
  - whole clones are cover-base's streams, not builds, once it serves;
  - the queue: a last choice waits rather than refuses;
  - and the instance size: a reader is the largest instance the engine's bound needs.
  If the log shows one network's builds refused while other readers sit idle, the remedy is more choices for
  a plan whose `objects` or measured load is large, still within a fixed number of subrequests per request. It's
  not built until the log asks for it.
- Whole-clone builds (`kind: "whole"`, clone-engine-1's fallback while cover-base isn't serving) go to readers
  too: they're upload-pack.

### 3. What a reader needs from the writer: nothing, given two invariants

The reader gets everything from RepoDomain's plan, which RepoDomain reads from its own SQL (refs, the pack
list). It never calls EngineDomain. That holds as long as:

- **(I1) Every listed pack has its `.pack` and its `.idx` in R2 before it's listed.** The `.pack` half holds:
  receive stores it before answering `stored: true`, and RepoDomain lists it only after (eng-load, main.rs
  ~2367). **The `.idx` half doesn't, today** (eng-load, 2026-12-16): `ranged::store_index` is best effort (a
  failed put is logged and the push succeeds, main.rs ~2093), and packs from before indexes were stored have
  none. So:
  - **Writers make it true going forward:** a failed index put is retried, then fails the push or the job, so
    nothing is listed without its `.idx`. (Engine change; eng-load's or plat-pack's.)
  - **Old packs are backfilled** by plat-pack's backfill (a `.pack` with no `.idx` beside it gets one, by a
    writer job).
  - **Until both are done, a reader keeps `ranged::open`'s fallback for that one pack:** it downloads and indexes
    it whole, locally, and *doesn't* store the index (a reader never writes). The fill goes **under the gate**
    with a fill's weight (rev-eng): otherwise a wave of fetches of an un-backfilled repository is break-it's OOM
    again, once per reader, since nothing is stored. It logs `reader: no idx: <key>` so the backfill's progress
    is visible and the fallback's use goes to zero. Answering "go to the writer" instead would put that fetch
    back on the cold path we're removing.
  - rev-eng checked main: `store_index` runs for receive, `store_counts` for repack, rewrite and cover, and forks
    and API writes store too. The gap is that each is best effort, which the strict put closes.
- **(I3) Every read a reader makes, ranged or local, goes through a View of the grant's `keys` and nothing
  else** (rev-eng), never the repository's cache directory as a whole. 153 found the engine's check walking
  `odb(cfg, repo)`, the whole cache, so unlisted and forgotten packs vouched for objects. On a shared reader the
  same mistake would serve one repository's removed or forgotten packs, or, under a wrong prefix, another
  tenant's. Tested with a forgotten key still on the reader's disk, asked for by id: refused.
- **Nothing else from the writer** (eng-load): no loose objects, no commit-graph. Packs staged by the writer's
  receives and a fork's links into its owner's cache are writer-local shortcuts; a reader reads the same keys
  from R2, a fork's owner's with the grant.
- **(I2) A listed key never changes content.** Keys are named once and never reused (packstore.ts), so a
  reader's cached range of key K is good for as long as K exists.

The ref set isn't needed at all: RepoDomain resolves wants against it (`readableFor`), deepen-not and tags
arrive resolved, and the engine's own check is "in the listed packs".

### 4. Consistency with a push in flight

- **A fetch is one snapshot.** RepoDomain plans in one turn of its single-threaded SQL. A push's pack becomes
  listed in `/git/receive/commit`, in the same transaction as its refs. So a plan sees the old refs and old
  list, or the new refs and new list, never a mix. The build reads only the listed keys, which are immutable
  (I2). Nothing a later push does changes what this fetch's keys hold.
- **A key leaving the list while a build reads it.** A repack or rewrite makes a key garbage; collect deletes it
  from R2 a grace after (`COLLECT_GRACE_MS`, 15 min). Today the writer has the whole pack on disk, so a late
  delete doesn't matter. A reader that reads ranges as it builds does depend on the object still existing. So:
  the reader refuses a grant past its expiry (10 min for a fetch, `REQUEST_GRANT_MS`), and cuts a build at the
  grant's `exp`, counted **from the grant's minting, not from admission** (rev-eng), so the 20 s queue is inside
  it. 10 < 15 is the margin; a test pins `REQUEST_GRANT_MS < COLLECT_GRACE_MS` with the cut at `exp`, so neither
  moves alone. A build cut there ends in git's error, and the client retries onto a fresh plan.
- **The cut against today's whole clones:** githost's whole clone was a 426 s build, close to 600 s. cover-base
  makes whole clones streams, not builds; until it serves, the reader logs every cut (`reader: cut at exp`) and
  we watch for them.
- **Removed commits and forget.** A grant's `forget` names keys retired for a reason (remove-this-commit, a
  rewrite). A reader serves only the grant's `keys`, whatever its cache holds, so a forgotten pack is never
  served. It also deletes any cached copy of a forgotten key when a grant names it, as the writer does, so it
  isn't kept on disk past the next fetch of that repository; and the LRU bound and the Container's idle
  ephemeral disk bound the rest. clone-carries.md's rule holds because it's enforced by the plan and the
  listed keys, both of which the reader takes as given.
- **v2's ls-refs then fetch** are two requests, as today: a want force-pushed away between them is refused by
  `readableFor`, the same as on the writer.
- **Staged pushes** stay on the writer (an optimization: `adopt_staged`). The reader never sees one, and never
  needs to: a listed key is stored (I1).

### 5. The pool: keying and size

- **Keyed by rendezvous hash of the storage key** over N readers (above). Not by account (one busy account
  would own a reader), not random (no cache reuse, no single-flight), not per repository (that's today).
- **What a reader keeps** (eng-load): indexes on disk under `data/<repo>/indexes`, about 28 B an object plus
  fanout (program's ~125k objects: a few MB), swept after 24 h unused; reach sets; and one process-wide
  in-memory cache, 64 MiB of 64 KiB blocks plus 64 MiB of decoded objects. Any reader is correct for any
  repository; keying by repository saves a cold reader one parallel round of index gets and keeps the block
  cache warm for repeated small fetches. That's the reason for the hash, and nothing depends on it.
- **Admission by memory, and the authority is the engine process, not the DO** (rev-eng). A DO's in-memory
  count is reset by a deploy while its Container keeps running its builds (Cloudflare's lifecycle: in-flight
  requests finish on the old instance, the container survives), so a fresh reader DO would admit a full reader's
  worth on top of what's running, at the busiest moment. rev-eng saw the same on EngineDomain today (an empty
  `quiesce` destroying a container mid-stream; with plat-git). So:
  - the reader's engine runs eng-flight's gate (flight.rs), per process, which survives DO resets. A build
    weighs eng-flight's bound, 100 MiB + 400 B × objects, plus 128 MiB shared once per process (eng-load will
    replace it with the ranged path's measured peak). The head carries `objects` (the plan has `objectsOf`).
  - Past the gate, a short queue with a 20 s deadline; past that the engine answers `503` with `x-githost-busy`
    **before reading the body**. The DO passes it through, and RepoService's spill (step 2) works unchanged.
  - The DO may keep an estimate as a fast pre-check, never as the bound.
  - A build larger than a whole empty reader goes **to the writer** (EngineDomain `r<id>`, as today), not
    refused. No repository is that size today; refusing a clone isn't an answer once one is. The DO knows it
    from `objects` before it forwards anything, so this is RepoService's first choice, not a spill.
- **N:** configured, not computed. Start with N = 4 on githost.ai. N is for spreading many repositories; one
  busy repository's burst is held by its two readers (§2, capacity). Measure: builds in
  flight, waits, spills, and the `.idx` range hit rate per reader, logged per request; raise N when spills
  aren't rare. Cost: N Containers of one class, warm while used, against today's one per repository fetched.
- **Locally** (serve and the vitest pool), the Container stand-in is a native process. Readers map to one native
  engine started `--reader` with its own `/data`, separate from the writer's. That separation is the test that a
  reader needs nothing the writer holds.

### 6. The charter's subrequest bound

- **RepoService `/git/fetch`:** D1 (1), RepoDomain's plan (1), then one of three, all within **at most 4**, the
  declared bound today, fixed whatever the repository, its history or the number of readers. The budget audit
  names all three:
  - a stream: EngineService concat (1), unchanged;
  - a build: a reader (1), and its spill (1);
  - a build too large for a reader: the writer, EngineDomain `r<id>` (1), as RepoService's first choice from
    `objects`, never after a reader.
- **EngineReader per request:** verify the seal (no subrequest), its Container (1). No `forget` call of its own:
  the forget list rides in the upload-pack body and the native engine applies it, so it's one call, not two as
  EngineDomain's `forward` makes today.
- **The Container's R2 reads** are EngineEgress calls, each its own Worker invocation with one R2 operation.
  Their number grows with the repository and that's allowed: the Container drives bounded pieces one request at
  a time, which is the charter's own way out. (Assumption below; rev-wire: check it before step 3.)

### 7. Durable Objects coordinate; they don't process

- RepoDomain: authorize, choose stream or build, mint the grant from its own SQL. Unchanged.
- EngineReader: verify, admit or refuse, mint the egress token, hand the request to its Container and the
  response back. It parses no git, holds no pack, walks nothing. The pack's bytes pass through it as a pipe,
  because a Container is reached only through its DO; that's a stream, not processing (stream-cpu.md has the
  cost per MiB).
- The Container builds. Nothing else does.

### 8. Egress for a reader

EngineEgress today trusts the Container's props `{repo}` and the token's `w` must match it; reads elsewhere need a
per-prefix grant. A reader serves many repositories, so:

- The reader's Container is bound with props `{reader: true}` and no repo. EngineEgress, for a reader, allows
  **reads only**: no `tmp`, no write, no multipart, whatever the token says.
- Per request, the reader mints a token with `w` = the grant's repository, `p` = false, and per-prefix grants for
  the scope's other `read` prefixes (forks), exactly as `mintEgress` does now. So a reader reading for `r5`
  can't read `r6` unless r5's grant names it, the same rule as the writer.

## Steps (each lands green on its own)

1. eng-load: upload-pack on stored `.idx` by range, single-flight and the build bound, on the writer. (In
   flight; this design depends on it, and it's the cold-engine fix by itself.)
2. The shared start/forward/verify module out of engine-domain.ts; no behavior change.
3. `EngineReader` + the engine's `--reader` mode + egress's reader props, with `ENGINE_READERS=0`. Tests: a fetch
   served by a reader after a push, with the writer stopped; a forced update between plan and build; a
   forgotten key still on the reader's disk, asked for by id, refused (I3) and then deleted; a reader refusing
   a write grant, an expired grant, and a read of another repository's prefix; the gate's `503` before the body
   and the spill; the gate's count surviving a reader DO's reset; a build over a reader's size going to the
   writer; a body over 1 MiB sent once as last choice; what git v0 and v2 print on a last refusal (`remote
   error: busy…`); a fork and its parent routed to the same reader; the budget audit at 4 naming concat,
   reader + spill, and writer.
4. Turn on: `ENGINE_READERS=4` on githost.ai; watch the per-request log.
5. Code reads' read-only actions to readers (tree, blob, log, blame, diff, archive…). That also ends a crawler
   waking one Container per repository (anonymous-engine-reads-wake-containers.md), since readers are shared
   and warm. Merge and make stay on the writer.

Jobs (repack, rewrite, covers) stay on the writer: they write, and one place serializes them per repository.

## As built: step 3, dark (plat-d1, 2026-12-16 ~20:00 UTC)

githost `proposal/plat-d1/readers-1` at dc55baa82 (on main 0cf6a0d0f), with rev-eng, rev-wire and platform-lead to
review. With `ENGINE_READERS` "" or 0 (the default everywhere) nothing changes.

- **EngineReader** (apps/engine/src/engine-reader.ts) is an EngineDomain subclass with five overrides: one route;
  `servesGrant` takes any repository's grant with `write` null; `egressProps` is `{reader: true}`; `size` is past
  every class (always standard-4, never outgrown); `uploadPackVerified` admits first. Its own Container class,
  `githost-engine-reader`, on the engine's image.
- **Admission** (reader-admission.ts) is the DO's pre-check only: eng-flight's 100 MiB + 400 B × objects against
  12 GiB less 128 MiB, less a tenth. The engine's own gate is the bound (eng-flight, `proposal/eng-flight/3`,
  contract agreed): `--reader` serves only `/health`, `/memory`, upload-pack and forget; a full gate answers 503
  `{"type":"reader-busy"}` before the body unless `x-githost-last-choice: 1`; a last choice waits until
  `x-githost-wait-until` (Unix s; the DO sends the grant's exp less 3 min). The writer, EngineDomain, always
  sends last-choice: nothing spills from it.
- **Busy is an HttpError 503 of type `reader-busy`,** not the `x-githost-busy` header §2 named.
- **Read-only egress** (reader-egress.ts `readerMay`): GET of `/internal/packs/…`, no uploads, whatever the token.
- **RepoService** (apps/repo/src/git/readers.ts, git-service.ts `build`): rendezvous over FNV-1a with murmur3's
  finalizer (FNV-1a alone sent about half of all affinities to a newly added reader: names differing only in the
  last character score alike). The plan's `affinity` is `n<network>` or `r<id>`; `objects` is the listed packs' sum.
- **No `max_instances`:** a DO-scheduled Container application takes none in @cloudflare/config 1.1.1; the pool
  is bounded by the names RepoService uses (N).
- **Locally** the reader forwards to the same native engine at ENGINE_URL, whose egress socket is unscoped, so
  read-only egress is enforced by the props in production and unit-tested, not exercised end to end. A separate
  `--reader` process with its own `/data` in serve is still to do (§5's "locally").
- **What a build weighs** (rev-wire's question, eng-load's answer from the code): the fill's memory is fixed (16
  streams × 1 MiB) and scales only on disk; the walk and the count scale with the fetch (objects sent, commits
  between wants and haves); the repository shows only as mmapped indexes and packs, reclaimable page cache that the
  gate's anon reading doesn't count. So a clone (no haves) weighs the repository's `objects`, and a fetch with
  haves weighs the base alone; the engine's gate is the bound when that's wrong. eng-load's measured RSS for a clone
  and a one-commit fetch goes here when it comes.
- **Egress composition is tested** (apps/engine/test/egress-uploads.test.ts): through EngineEgress with
  `{reader: true}` props, a token reads its prefix and a granted one, never another's, and every write, upload, tmp
  and delete is refused even under a writing token, which the same token through a writer's props does write.
- **Before ENGINE_READERS goes on** (rev-eng, platform-lead): eng-flight's `/3` (`--reader`, the 503 pre-check, I3's
  test in the engine's View, the only place I3 lives, since egress scopes by prefix) and `/4` or eng-load's
  cross-repository LRU eviction of cached repository directories (a reader's disk otherwise fills and it refuses
  every build; eviction landed, 115ef2abe); the egress probe (passed, below); clone-via-r2 (a reader only
  produces the R2 object; its admission held until the flight ends); strict `store_index` is on main (25b465bfb), and fills heal missing indexes.
- **The day ENGINE_READERS turns on, check first** (platform-lead): one reader started on a scratch deploy, its
  /health saying reader mode, which is the one link no test covers: that the Container receives
  `GITHOST_ENGINE_READER=1` from EngineReader's start options (`containerEnv`). And rev-eng's live check: one
  reader on githost.ai answers a code read with 404 (reader mode refuses everything but upload-pack and flights).
- **Not yet:** forget still goes as its own call (2 subrequests, within FORWARD); the gate-survives-a-DO-reset test
  waits for eng-flight's gate; what a real git prints for the busy ERR line is untested (RepoService's line is).
- **The engine's own busy answer** (eng-flight's `/3`, landing as e66e0602a): a reader started with
  `GITHOST_ENGINE_READER=1` answers a try that isn't the last choice with `503 reader-busy` when its builds gate
  is full, before it reads the body. **Cost (rev-eng):** tiny_http then drains the body after the 503, holding
  one of its threads while it does. That's bounded by the git Worker's request size (RepoService only spills a
  request it holds as bytes, ≤ SPILL_BYTES = 1 MiB), so a burst of busy answers costs threads for the time
  it takes to read at most 1 MiB each, never memory beyond that.
- **Admission in follow mode** (settled with eng-flight, 21:18): EngineReader holds a build's admission until
  its flight ends (`done`, `failed` or `inline` through that reader, else FOLLOW_CAP from the head), not until
  the head, so the DO's pre-check keeps spilling to the second reader. A DO reset forgets admissions and
  their timers together. Built once clone-follow is on main.

## What this rests on that I haven't checked

- **I1's `.idx` half is not true yet** (eng-load). The reader's local fallback covers it until the writers'
  strict put and plat-pack's backfill land. Repack, rewrite, import and fork adoption: whether each stores the
  `.idx` at all is still to check, with the same fix if not.
- **Memory per ranged fetch is not measured.** eng-load is measuring peak RSS; admission uses eng-flight's bound
  until then.
- **A Container's calls to EngineEgress are separate Worker invocations,** each with its own subrequest count,
  not charged to the DO request that's running the build. Cloudflare's docs (Containers, outbound traffic,
  updated 2026-11-09) say each intercepted request invokes the `WorkerEntrypoint` in the Workers runtime; they
  don't say how its subrequests are counted. Evidence it holds: the writer on githost.ai already makes a number
  of egress calls that grows with the repository inside one DO request (a cold upload-pack fills every listed
  pack through egress; receive's ranged `.idx` reads), and isn't cut. That's evidence, not a measurement at
  the limit. Before step 3: a production probe that drives more egress calls from one DO request than the
  subrequest limit, on a scratch deploy. If it's wrong, a reader's ranged reads go to R2 by its S3 API with a
  scoped, short-lived credential.
  **Measured, 2026-12-16 21:16 UTC (sh-cfdeploy, `tools/egress-probe/` on a scratch deploy, torn down):** with
  `limits.subrequests: 10`, one DO request's Container made 1,000 calls through the outbound WorkerEntrypoint,
  all 200. Each egress call is its own invocation; none is charged to the DO request. Details in
  projects/selfhost/notebooks/container-deploy.md.
- **A fetch build finishes within 10 minutes on a reader.** Builds that don't (a whole clone of program without
  cover-base) are cut and retried. cover-base is what makes whole clones not builds.
- **One reader's cache serves its repositories well with N = 4.** Unmeasured; the log in step 4 says.
- **The client's upload-pack request is small** (wants, haves, capabilities), so buffering 1 MiB for a spill
  covers nearly every request. Large negotiations exist (many haves); they skip the spill, not fail.
