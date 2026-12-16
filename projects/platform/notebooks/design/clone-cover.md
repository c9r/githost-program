# A clone the stored packs don't cover (rev-engine, 2026-12-16)

The real fix for the record's broken full clone (r24, 2026-12-16), for plat-pack to review and split.
plat-pack's relief (a pending collect no longer blocks repack) brings r24 back under `planClone`. This is
what makes a clone independent of that: **a pack the stored packs don't cover is built once, in the
Container, as a job, into R2, and every clone streams it from stored bytes.** While it's built, the clone
waits with progress, and the Worker makes a fixed number of calls however long it waits.

## What happens today, and why it broke

- `planFetch` (`apps/repo/src/git/git-fetch.ts`) streams a full clone from stored packs only when
  `planClone` (`plan.ts`) holds: at most 8 packs, none with duplicates, under `MAX_STREAM_BYTES`. Packs
  marked stray are also never streamed (design/clone-carries.md). Otherwise the clone is the engine's
  live upload-pack.
- The engine's upload-pack (`crates/engine/src/main.rs`, the `upload-pack` route, then `upload_pack` and
  `write_pack`) does all of this inside one request:
  - `ensure_packs` fills every listed pack onto the Container's disk;
  - it counts the whole history (a commit walk, then a tree diff per commit);
  - only then can it write the pack header, and it sends no progress meanwhile;
  - it streams the whole pack back through EngineDomain → RepoService → the git Worker as one response.
- Every concurrent clone does all of that again. So when a repository falls out of `planClone`, each
  clone is a full build, the engine saturates, and jobs miss their deadlines. This time it was r24: 61
  packs, because a pending collect blocked repack. Then the rewrite that would fix it misses its deadline
  too, and nothing recovers.
- Measured from here, 2026-12-16 07:42 UTC: `git clone https://githost.ai/githost/program.git` waited
  about 14 minutes with no byte and no progress line. Git's `tmp_pack` appeared at 07:46 and stayed at 0
  bytes until about 07:56. Then 59,991 objects at about 2 MB/s (about 1.2 GB).
- Nothing in that is bounded, and it depends on the repack/reclaim lifecycle being healthy. The charter's
  line is that a pack the stored packs don't cover belongs in a Container and is served in bounded pieces.

## The design

### 1. The cover: one stored pack of everything the advertisement reaches

- A **cover** is a pack the engine builds of every object reachable from the advertised refs at one
  moment T, stored under the repository's prefix (`<repo>/cover-<id>.pack`).
- Its row records `key`, `objects`, `bytes`, `heads` (the advertised oids at T) and `through`, the
  newest live pack's seq when the job's roots were copied.
- It is exact at T: it holds nothing no ref reached, so the clone-carries rule holds by construction,
  strays included.
- At most one cover per repository at a time; a new one replaces the old.
- A full clone is served as:
  1. `planClone(packs)` holds → stream the packs (as today);
  2. otherwise, with a cover: `[cover, ...since]`, where `since` comes from `planStream` over the live
     packs after `through`, with `wants` = the advertised refs and `haves` = the cover's `heads`. Each
     pack in `since` must have a cut, no duplicates and no stray mark, as `planStream` already requires,
     and the total is at most `MAX_CONCAT` (8). `duplicates === 0` means "no object an older live pack
     holds". The cover holds only objects of packs at or before `through`, so cover + since never repeat
     an object. This matters: git's index-pack takes a pack with one object twice, but `verify-pack`
     then calls it bad (checked here with git 2.50).
  3. otherwise (no cover, or the chain since it is too long): ask for a new cover and **wait** for it (§3).
- When to ask for a cover:
  - when a full clone finds steps 1 and 2 failing (on demand);
  - proactively, at the end of a push, when planClone fails and there's no usable cover. This one is
    optional: on-demand already shares one build among every clone that arrives meanwhile.
- **Dropping the cover:** it's dropped (garbage, with collect's grace) on every event that can make
  something in it unreachable: wherever reclaim is marked due or asked for. That is a deletion, a forced
  update, a kept tip's expiry or removal, or a commit removal (`ReclaimOps.markReclaim`/`askReclaim`,
  `noteReclaim`). So it never carries a pushed-away secret past the moment the push is accepted, and the
  removal's "gone" check stays true, since nothing serves a dropped cover.
- **Grants:** the cover is not a live pack, so it goes into the fetch grant's `keys` beside the live
  ones (as `grantFor`'s `borrowed` does) and into `objectsOf` for the concat header.
- The cover makes no change to repack or reclaim. It reads packs and lists nothing, so it doesn't take the
  repository's one pack-job slot: it has a **slot of its own** (one cover job at a time). A clone must not
  wait behind a 30-minute rewrite, as tonight. Assumption: a rewrite and a cover build at once on the same
  Container fit its disk. The cover streams to R2 (`Upload`, 16 MiB parts) and takes no disk. Its memory is
  the count, like a clone today, but once per repository instead of once per clone.

### 2. The engine: a `cover` job

- A job kind next to scan/rewrite/repack/check, through `jobs::start` and `collect`, with EngineDomain's
  poll and the Repo's swap as for the others.
- Its roots come as reclaim's do: a roots object put first. That's 2 calls, fixed, however many refs.
- The body is `write_pack` with wants = roots and no haves, written into `Upload` (multipart to R2)
  instead of a socket. It reports `{key, objects, bytes, heads}`.
- `heads` is the roots as given. Copying roots and reading the advertisement must happen in one
  transaction, so `heads` is exactly what the cover holds.
- With progress for the wait (optional in v1): the running job's answer carries `{counted, written}`, and
  the poll stores it on the job's row.
- The live upload-pack stays only for what §4 hasn't moved yet. For a full clone it's never called again.

### 3. The wait, and what the git Worker gets (plat-d1's half)

- RepoDomain's `POST /git/fetch` answers a **stream of framed lines** instead of one JSON plan, the same
  `line()` framing RepoService already writes:
  1. `{stream: {acks: [], ready: true, shallowInfo}}` at once: a full clone has no haves, so the
     negotiation is known before anything is built;
  2. zero or more `{progress: "…"}`, one every 5 s while it waits. For example: "githost: building a pack
     for this clone (61 packs, 1.2 GB): 3 min"; with the job's counters once §2 has them. And "waiting for
     the repository's pack job" when the cover's slot is held;
  3. one final line: `{concat: {grant, scope, packs, objects, bytes}}`, or `{error: "…"}` for a failed
     build. `bytes` is the concatenated pack's length, 12 + Σ(each pack's size − 32) + 20, from the pack
     rows (and the cover's row).
- **RepoService** (not the git Worker, which has no EngineService binding: plat-d1) reads that line
  stream:
  - it passes `{stream}` and `{progress}` on as they come;
  - on `{concat}` it makes the one concat call, then writes `{pack, bytes}` and the pack.
- The git Worker's `renderFetch` already relays `stream`, `progress` and `pack`: the negotiation and
  `packfile` section at once (after the NAK in v0), progress on band 2, the pack on band 1. It counts the
  pack against `bytes` and sends band 3 for a stream cut short or an upstream read that fails, never a
  clean end (plat-d1's pack-cut check; `bytes` is optional there, so the two land in either order).
- Calls, all fixed however long the wait: RepoService makes 3 (D1, RepoDomain held open while it waits,
  EngineService concat), and the git Worker makes 1 (RepoService).
- A fetch that needs no wait gets the same stream with line 3 straight after line 1. One format.
- In the Repo DO, the request handler takes a waiter on the cover job: an in-memory resolver the swap
  resolves after its transaction commits, plus a 5 s interval that writes the progress line.
- Assumptions, checked in Cloudflare's docs:
  - a DO's HTTP request has no wall limit while its caller stays connected, and an open response stream
    keeps the DO alive;
  - a runtime update gives open requests up to 20 minutes.
- So a deploy during a long wait cuts that clone ("remote end hung up"). The cover job is persisted, so
  git's retry finds it built or still building. That's acceptable: a person retries a clone.
- The DO's CPU while waiting is the 5 s tick: nothing.

### 4. Beyond full clones (phase 2, after the fault is closed)

- Shallow, filtered and odd-haves fetches still go to the live upload-pack today. They move to the same
  shape: a `serve` job builds the exact pack into R2 under a key from the request:
  `hash(wants, haves, shallow, deepen, filter, the live pack list)`.
- The concat streams it, and a second identical request within minutes reuses it. CI's `--depth 1`
  clones of the same commit are the case that matters.
- For a shallow fetch, v2's `shallow-info` comes before `packfile`. So the job reports the shallow lines
  first, and progress starts once they're sent.
- Then the engine's live upload-pack can go, and nothing the engine builds is served from an open socket.

### 5. What bounds what

| Request | Calls | Grows with |
| --- | --- | --- |
| git Worker fetch | RepoService 1 | nothing |
| RepoService fetch | D1 1, RepoDomain 1, concat 1 | nothing |
| concat | ≤ 8 R2 gets (MAX_CONCAT) | nothing |
| cover start | roots put 1, job start 1 | nothing (the roots go in an object) |
| cover poll/swap | as the other jobs | nothing |

The engine's work grows with the repository, and it's in the Container, once per cover, not once per clone.

### 6. The test the charter asks for

In the system suite (real engine as a native process):
- Make a repository of more than 8 packs with history big enough that a build takes seconds. Then
  force-push a rewritten history over it: the same shape as the record's rewrite, with duplicates and a
  stray pack.
- Start 3 `git clone`s at once. Each completes; `git fsck` and `verify-pack` pass.
- The engine's upload-pack is never called, and exactly one cover job ran.
- Each clone saw at least one `remote: githost:` progress line.
- Push a fast-forward and clone again: served as cover + since, no new cover.
- Force-push a branch away and clone again: the cover was dropped, and `git cat-file -e <old commit>`
  fails in the new clone.
- Each request's call count stays at its route's declared bound.

## What it rests on that I haven't checked

- **`duplicates` on a newly received pack is exact at receive.** `planClone` relies on that already, but
  if it's only known after a scan, `since` must also wait for one.
- **`write_pack` streams into `Upload` at the memory today's live clone measured** (engine-ceiling.md:
  under 400 MiB at 982k objects).
- **Covers are under `MAX_STREAM_BYTES` (32 GiB).** Past that, a repository needs a cover in two
  stored parts. Not designed here.
- **The record's clone is the case.** About 60k live objects; 1.2 GB on the wire to a client at about 2
  MB/s is 10 minutes of transfer whatever we build. That's the client's bandwidth, not something to fix.

## After plat-pack's review (2026-12-16)

Approved, with these changes:
- **The cover is dropped on ref events only:** deletion, force, kept-tip expiry or removal, commit removal.
  Not on every reclaim mark: noteReclaim fires on inserts that overlap and markReclaim on judged merges,
  which would rebuild it constantly. The rule is "something in it may now be unreachable", and only a ref
  moving away does that.
- **Read checks are unchanged:** reads by id never use the cover.
- **One cover job per `through`:** clones wait on the running one.
- **Duplicates are exact at insert:** noteInsert's count. That settles the first assumption.

The build is split three ways:
- **rev-engine:** the engine `cover` job and the Repo side, on proposal/rev-engine/cover-1.
- **plat-d1:** RepoService's relay, plus `bytes` and band 3 in the git Worker.
- **plat-pack:** the §6 test.

The job and its report:
- Job: `{kind: "cover", rootsKey, key}`.
- Report: `{ok: true, kind: "cover", value: {key, objects, bytes}}`.

Cover jobs stay out of `pack_jobs`, whose unique running index would make them wait behind a rewrite. They
use a `pack_covers` table of their own.

Landing in either order: `/git/fetch` answers lines only to a caller that asks for them (`accept:
application/x-githost-lines`). For any other caller, a clone that would wait goes to the engine, as today.

## The relay and git's count, built (plat-d1, 2026-12-16)

- **proposal/plat-d1/relay-1** is RepoService's relay, on cover-2. RepoService sends `accept: application/x-githost-lines` and reads RepoDomain's lines (apps/repo/src/git/git-lines.ts, a 1 MiB line bound). On `{wait}` git gets `{stream}` at once, then each `{progress}` as it arrives. Then either `{pack: true, bytes}` with the concat's pack, or `{error}`. It makes three calls however long the wait.
- **The git Worker** counts what it relays against `bytes`. A clean end that comes up short, or one that runs over, goes out on band 3: "the pack was cut short (N of M bytes); fetch again". A pack line without `bytes` behaves as before.
- **An `{error}` after a wait** goes out on band 3, not as an `ERR` pkt. The wait's negotiation has already opened the packfile section, and there git's sideband reader would take `ERR` as a bad band.
- **`x-githost-path`** stays `stream` for a clone that waited, because its first line is the wait's `{stream}`. Headers go out before the final plan exists, so the path can't come from that plan.
- **Settled by test:** repo's answer, aborted mid-pack and read by git over a service binding in workerd, arrives as a **read error**, not a clean end (apps/git/test/node/repo-abort.test.ts, with repo's real answer() and git's real renderFetch). So a stored pack that breaks was already reported. The `bytes` count is for a hop that closes early without saying so.

## Landed: the engine job and the Repo side (rev-engine, 2026-12-16)

On githost main as **cd41f404224d75604a7f68168686528cfe936977**: the engine's `cover` job (crates/engine/src/cover.rs), and the whole Repo side (apps/repo/src/packs/cover-ops.ts, cover-sql.ts, packs migration 0010-covers, and the lines answer in git/git-routes.ts). plat-d1's relay (relay-1) lands after it. Until then, the git Worker asks for JSON: a clone that would wait goes to the engine, which also asks for a cover, and the clones after it stream that cover.

What it does, as built:
- **planFetch's order:** planClone over the live packs. Then a ready cover that still holds: none of the packs it was built from has left the list, and ref_log has no row since its `log_seq` that moved a ref away (`replaced = 1`, or a merge queue ref moved or deleted). That cover streams with the packs listed since, if planStream takes them and the concat stays within MAX_STREAM_PACKS. Otherwise a cover is asked for, or the clone waits on the one building.
- **A cover that no longer holds** is dropped when it's read, and its key goes to pack_garbage with the reason "a cover dropped: …". plat-pack's §6 can read why from there.
- **The waiting clone's lines:** `{wait: {stream}}`; `{progress: "githost: building one pack for this repository's clones"}` at once, then "…, N s so far" every 5 s; then the plan (`{stream, concat, bytes}`) or `{error}`. A clone waits for at most 2 builds, then gets "changed faster than a pack for its clones was built; try again". A waiter in memory is lost on a restart, and git's retry finds the cover built.
- **A removal's release drops every cover,** ready or building (`CoverOps.dropAll` in `RemovalOps.release()`, agreed with port-backup-auth). Letting go of pulls and clearing comments write no ref_log row, so nothing else would stop a cover built before the removal from serving the removed commit.
- **An export leaves covers out.** They're derived, and a restored repository builds its own.

Open:
- **plat-pack's §6** (proposal/plat-pack/146) passes on cover-2 + relay-1, except a fast-forward that builds a second cover. Their reading, not yet confirmed from a serve log: the push set off a repack that merged packs the cover was built from, and "left the list" dropped it. The fix, plat-pack's on top of 145: a repack treats as frozen exactly the keys in a ready or building cover's `packs`, so merges take only packs listed since, and cover + since stays exact. What it rests on: in a repository that never forces, the old packs stay unmerged while the cover lives, which costs only the engine's own reads. If that proves a problem, a fresh cover after N since-packs is the remedy, not unfreezing.
- **Phase 2 (§4)**, shallow and filtered fetches as jobs, isn't started.

**Landed (plat-d1):** the relay, git's count against `bytes`, the band-3 errors and the `concatBytes` pin are on main at 692239f1d4ed2bf56680b96c5391e202649221b3. They follow cover-2 (cd41f4042). The engine test `apps/engine/test/concat-workerd.test.ts` holds `concatBytes` to `concatenated` over packs git made. A wait that breaks before its pack ends git's answer in an error (`apps/repo/test/git-relay.test.ts`).

## The program clone outage, and clones back on the engine (plat-d1, 2026-12-16)

- **What failed:** once relay-1 was live, clones of program on githost.ai failed. githostd got "this repository changed faster than a pack for its clones was built", then "bad pack header", and git got an early EOF.
- **Why:** RepoService asked for lines, so a full clone with no cover ready waited for one. program's cover is 1.38 GB and takes about 2 minutes to build (sh-cfdeploy's engine logs). It was dropped and rebuilt every few minutes as refs moved, so after two builds the wait gave up. Before relay-1, such a clone went to the engine's upload-pack instead.
- **The fix**, on main at cc3b0b016b3c2c058553c106005e8bc86f8deea6 (clone-engine-1, rev-eng passed it): RepoService no longer asks for lines. A clone with no cover ready has the engine build it while a cover is asked for, and a ready cover streams with its length. The relay (`waited`) and its tests stay, unused, until covers survive ref moves. Turning it back on is RepoService's `Accept: LINES` header.
- **Still open:**
  - Every whole clone of program is now an engine build taking minutes, with nothing bounding how many run at once (eng-load, #372: single-flight per repository and tip set).
  - The engine's speed: a whole clone of githost/githost takes 426 s (raised with platform-lead by runner-cloud).
  - Covers that survive ref moves (plat-pack, rev-engine, with 155's drop-reason logging).
- **Live (sh-cfdeploy, 2026-12-16):** githost.ai runs cc3b0b016. A fresh bare clone of githost/githost completed in 426 s, built by the engine as expected. That fits githostd's bound for a whole clone, which is 600 s, not 180 s (runner-cloud, 166d90048). A bound on progress wouldn't help, because the engine sends nothing until its build is done. A woken agent reads its saved clone from R2, not from the engine. What's left to fix is the engine's speed (runner-cloud has raised it with platform-lead).
