# Series facts: one answer per point the cold viewing raised

*explain-lead's sheet, 2026-12-13. Checked against githost main c9ce8e8c (pulled the same day) and the
program's notebooks (platform `engine-ceiling.md`, code `scale-engine.md` and `scale-line.md` on
origin/project/code 6633dbde, program `PLAN.md` on main). Paths are githost's unless they start
with `projects/` or `PLAN.md`. Where the code and a notebook or ARCHITECTURE.md disagree, the code
wins, and the point says so. Story numbers: 1 Why git is hard, 2 Packs, 3 Push, 4 Clone and fetch,
5 Deltas and repacking, 6 Where the line falls, 7 The engine's other work. Story 1's notes are in
STATUS.md; the others are in stories/.*

Each point gives the answer, its sources, and **Stories:** what has to change.

---

## 1. The engine's lifecycle

**One container per repository.** `engineFetch` sends every engine call to the Engine Durable Object
named by the repository's storage key (`r<id>`, from `/repos/<key>/…` or the `x-githost-repo`
header). That DO starts its own container if it isn't running, then forwards the call over TCP
port 8080 (apps/gateway/src/budget.ts:95-109; container.ts:1-5, 113-139). Calls come from the
Worker, from the Repo DO's alarm (repack, record, tree mirror) and from queue consumers. All of
them reach the engine through `engineFetch`, never through another Worker request. A fork is a
repository of its own, so it has its own Engine DO and its own container.

**How it sleeps.** At each start the Engine DO sets the container's inactivity timeout to
`ENGINE_IDLE_MS`: 2 minutes by default, and no less than 10 s if set (container.ts:98;
plans/plans-config.ts:173-176). The Engine DO also stops the container itself, between calls, in
three cases (container.ts:118-120, 144-156, 199-203; engine-size.ts:262-264):
- a push refused because it would take the repository past the class's object limit;
- the repository has outgrown the class (its bytes or objects are past the class's limits);
- the container has taken in push bytes amounting to half its class's memory.

A stop waits for calls in flight for at most 60 s, then cuts them (container.ts:40, 205-235).

**What survives on disk: nothing.** Everything the engine keeps is under `/data`, which the
Dockerfile calls "disposable" (crates/engine/Dockerfile:15-16). deploy.md says the disk "refills
from R2 after the container sleeps … or moves" (docs/selfhost/deploy.md:23). So a sleep, a
restart or a move to another class loses all of it:
- staged pushes (`<repo>/staging/`, main.rs:380);
- packs, their `.idx` files and the `keys/` markers (main.rs:448);
- the blame cache and highlighting tokens (`cache/`, code.rs:301, 857);
- archive markers (code.rs:1065);
- downloaded search segments (search.rs:787-790).

What does survive is the Engine DO's own storage: the largest size it has been told, the class it
started, and the bytes it has taken in (container.ts:58-67, 90-91). That storage belongs to the
DO, not to the container.

**A staged pack is never lost, though its staged copy can be.** The engine answers a push only after
the pack is in R2: it joins the streamed put, or uploads the staged file (main.rs:1150-1179). If the
container then stops before a later list adopts the staged copy, that copy is gone, but the pack is
not. The next call's list names the key, the key has no marker, and `ensure_packs` fetches the pack
from R2 and indexes it (main.rs:596-614).

**Refills happen on the first call, all at once.** `ensure_packs` brings in every listed pack that
lacks a marker before it serves the call (main.rs:599-612). So the first call after a wake pays for
refilling all the live packs.

**Moving to a larger instance type.** The move is a stop between calls followed by a start
(container.ts:118-128):
1. The DO stops the old container once no call is using it.
2. The next call starts the class that holds the repository (engine-size.ts:158-180).
3. That class begins with an empty disk and refills from R2, as above.

A push refused for objects gets git's "push again", and the retry starts the larger class
(ARCHITECTURE.md:308).

**Stories:**
- **3 (`adopt`)** says "every request reaches the same engine, one container with its own disk".
  Add that this disk is emptied whenever the engine sleeps (2 idle minutes), restarts or moves. A
  staged copy can vanish, but the pack can't, because it is in R2 before the engine answers.
- **7 (`call`, `blame`, `archive`, the promise "kept")** draws blame's cache and the archive marker
  as "kept". They are kept only while the container stays awake, and lost on its next sleep.
  - Say "kept on the engine's disk until it sleeps".
  - The archive's "12 hours" is at most 12 hours, and only while the engine is awake. After a sleep
    the archive is rebuilt and put again.
  - The only cache that outlives a sleep is the Worker's Cache API for anonymous reads of fixed
    ids: a day, and an hour for archives (code/engine.ts; ARCHITECTURE.md:314).
- **6 (`disk-classes`)**: the move "stop between calls, start the type that holds it" should add
  "with an empty disk, refilled from R2".
- **2 (`disk`)**: "the disk can be lost" stays. If a word is added, use "every sleep".

## 2. The pack-list invariant

Every writer that adds a row to the Repo DO's `packs` table:

| Writer | How the row is added | If the ref move fails |
|---|---|---|
| Push (receive-pack) | In the same transaction as the CAS, only if at least one update applied (repo.ts:3211-3223) | No row; the Worker deletes the R2 object (git.ts:515-521) |
| Push to `refs/for/…` (reviews) | `addPack` before the reviews open, even if no branch moved (git.ts:680-694) | Row kept: a review needs it |
| Import | `update(…, atomic, pack)`, as a push (imports.ts:249-254) | No row; the R2 object is deleted |
| Server commit (`commitFiles`) | `push()` with the pack, in the same transaction (repo.ts:3460-3491) | No row; the Repo DO deletes the object and builds again (repo.ts:3505-3507) |
| Merge and auto-merge (`mergePullNow`) | `addPack(…, duplicates 1)` in its own call, **before** the Repo DO's `merge` CAS (pulls/merge.ts:213-237) | 409 "Base branch was modified"; **the row stays** (merge.ts:238-243) |
| Applied review suggestions | `addPack(…, 1)` before the write (pulls/routes.ts:833-850) | Row stays |
| Merge-queue build | `insertPack(…, 1)` in the transaction that creates the group's ref (repo.ts:4608-4632) | Stale step: no row |
| Fork creation | `initFork` copies the parent's rows (repo.ts:5598-5615) | 409; the borrowed packs are released (forks/routes.ts:167-178) |
| Fork pull request opened or re-synced | `addPack` first, "kept even if the open is refused" (repo.ts:5171-5191, 5262-5271) | Row stays |
| Fork merge-upstream | `update(…, pack)`; on failure `addPack` anyway, "to keep the engine's cache and the pack list in step" (forks/routes.ts:298-317) | Row stays |
| Repack | The swap transaction: merged rows out, new row in with 0 duplicates; skipped if a merged pack left the list (repo.ts:2404-2425) | Not a ref move: on a skip, the new pack goes to `pack_garbage` |

**What happens on a merge.** `addPack` comes before the ref move. If the move then fails with 409,
the pack stays listed with `duplicates = 1`:
- clones go to the engine until a repack folds the pack in;
- the objects it alone holds (the merge commit and its new trees) are unreachable garbage;
- a merge copies them along, because a repack drops only duplicates (packstore.ts:151-153). Only
  platform's designed garbage scan and rewrite (story 5) would collect them.

The engine has already indexed the pack into its own cache within the call (api.rs:551-571).

**Is "a pack joins the list only when a ref moves" true?** Only for a plain push (and for imports
and server commits, which go through the same CAS). It is not true for merges, suggestions, fork
pull requests or merge-upstream. Pushes to `refs/for/` are another exception: a review opening also
keeps the pack.

**The invariant that holds for every writer:**

> A ref never points at an object that no listed pack holds. Every writer lists its pack before the
> ref move that needs it, or in the same transaction. A push lists its pack only together with a
> ref it moved (or a review it opened). A merge lists its pack first, marked "may overlap". If the
> move then fails, the pack stays listed, harmlessly, until a repack folds it in.

Also worth knowing: ARCHITECTURE.md:215 lists only "a push, a merge, a merge-queue build or a fork"
as adding a pack. The table above is complete.

**Stories:**
- **3 (`cas`, `race`, `atomic`, `end`)** is right for a push. Make each statement of the rule say
  "a push's pack", not "a pack".
- **2 (`list`)**: if it says a pack is live "once a ref moves", change that to "once the list names
  it".
- **7 (`merge`)**: add one line after step 5. "If the move loses the race (409), the listed pack
  stays, marked may-overlap, and a repack folds it in." This states the merge's order against
  story 3's rule instead of leaving it to look like a contradiction.
- **5 (`map`, `pile`)**: "every push adds a pack" stays. Where it lists who adds packs, use "pushes,
  merges and other server writes, and forks".

## 3. Overlap

**It is both, held in one column.** The Repo DO's `packs.duplicates` column is the single mark, and
three things write it:
1. The engine's count at receive: the new pack's objects already in live indexes (main.rs:1058-1068).
2. The Repo DO's own mark: `insertPack` raises `duplicates` to at least 1 when any pack was listed
   after the snapshot the engine checked against (`known`) (repo.ts:2879-2886). A push whose engine
   answer has no count is marked too (`checked.duplicates ?? 1`, git.ts:509).
3. Writers that set 1 outright: merge (merge.ts:218), merge-queue build (repo.ts:4626) and
   suggestions (pulls/routes.ts:838).

The repack writes 0 (repo.ts:2417). "May overlap" therefore means `duplicates > 0`, whoever set it.

**What sends a clone to the engine** (git.ts:188-218). The Worker streams only a plain full clone:
`done`, with no `have`, no `shallow`, no `deepen` and no `filter`. It also needs a list that meets
all of these:
- at least 1 pack;
- at most 8 packs (`MAX_STREAM_PACKS`, packstore.ts:8);
- every pack with `duplicates === 0`;
- fewer than 2³² objects in total.

Anything else goes to the engine: incremental fetches, shallow and filtered clones, an empty
repository, more than 8 packs, and any pack that may overlap. v2 `fetch` takes the same test.

**Stories:**
- **4 (`overlap`)** is right ("who marks it"). Make sure it names the engine's count and the DO's
  mark as one column.
- **5 (`map`)** defines overlap as "the duplicates count every push records". Add "or the Repo DO
  marks, as for a merge's pack", so that story 7's "may overlap" refers back to it.
- **7 (`merge`)**: "addPack: may overlap" is right. Call it the same duplicates mark.

## 4. Compare's cap

**Two caps, and they do different things** (code.rs:26-31, 494-527):
- **The counts stop at 100,000 a side** (`MAX_COUNT`). Past that, `aheadBy` and `behindBy` are lower
  bounds and `countsCapped: true`. This is not an error.
- **All of compare's walks together stop at 10 s or 300,000 commits read** (`COMPARE_TIME`,
  `COMPARE_COMMITS`). Those walks are the merge base and both counts. Past either cap the answer is
  a 422 "Timeout" with advice.

Compare also lists at most 250 commits a page, and diffs at most 300 files with patches of at most
1 MB.

**Other paths have their own caps:**
- A pull request's diff, hunks, raw diff and changed paths, and mergeability and merge, find their
  merge base under the same 10 s / 300,000 (code.rs:476-492; merge.rs:86-112). These paths count
  no ahead/behind.
- The branch list counts ahead/behind to 1,000 a side per branch (`MAX_BRANCH_COUNT`,
  code.rs:120-122).
- The record summary counts ahead/behind to 1,000 a side (record.rs:38-39).
- History by path reads 20,000 commits per call and returns a cursor (code.rs:22).
- Blame stops at 10 s or 50,000 commits (code.rs:940-941).

**Stories:**
- **6 (`engine-memory`'s caps line)** says "compare counts ≤ 100,000 per side". That is true, but it
  is not the cap that ends a walk. Use "compare: counts to 100,000 a side; walks to 300,000 commits
  or 10 s".
- **7 (`diff`)**: "10 s / 300,000" is right. Add that the counts stop at 100,000 a side and
  become lower bounds, so the two stories show one picture.

## 5. Capped blame memory

**Both numbers are measured or derived, and only one is a measured peak.**
- **The measurement:** at 1M commits, capped blame answered 422 in 441 ms. The engine grew by
  **+76 MB** to a process **peak of 366 MB** (projects/code/notebooks/scale-engine.md:91). Uncapped,
  the same blame took 42.8–95 s and +4.6 GB.
- **230 MB is an estimate,** not a measurement: 50,000 × the uncapped average of 4.6 KB a commit
  (code.rs:937-941 comment). It is an upper estimate of what the cap allows. The capped run actually
  added 76 MB.

**What story 6 should say:** the peak, "under 400 MB, 366 measured", is right. It is the whole
process, baseline included.

**What story 7 should say:** its meter "engine memory ≈ 230 MB" should become the measurement:
"+76 MB, the engine's peak 366 MB". If the 230 stays, label it "at most ≈ 230 MB at 4.6 KB a
commit". The notebook's figures are MB as written there, so don't relabel them MiB.

**Stories:**
- **7 (`blame`)**: change the meter as above.
- **6**: no change, except its notes, which say "peak 366 MiB" where the notebook says MB.

## 6. The repack measurement

**One quantity, two names.** The merge was nine packs of one 48 MiB blob each: 9 × 48 MiB =
452,984,832 bytes. That is **432 MiB**, which is the same as 453 MB. The notebook writes "453 MB
merged" and measures the memory as +63 MiB at one entry per chunk (617 → 680 MiB)
(projects/platform/notebooks/engine-ceiling.md:68, 81-82). packstore.ts:116-118 quotes the same
figures.

**Settled: say "432 MiB".** The blob size and the +63 beside it are MiB, so one unit keeps the
arithmetic visible (9 × 48 = 432). The notebook's 453 MB is the same bytes.

**Stories:**
- **5 (`cap`)** already says "+63 MiB for a 432 MiB merge of 48 MiB blobs". No change.
- **6 (`engine-memory`)**: "repack +63 for a 453 MB merge" becomes "+63 MiB for a 432 MiB merge".
  Label the bar's unit MiB.

## 7. The clone's Repo DO calls

**A push and a clone each make two Repo DO calls.** What differs is what the second call is for
(ARCHITECTURE.md:246-248):
- **Push:** authorize, then the ref update (CAS).
- **Clone:** authorize, then the pack list.

The push folds its pack list into the authorizing call; the clone can't.

**Why the push can fold and the clone can't.** The authorizing call can carry the next step's read
(`also`) only when the Worker knows that step before it reads the body (index.ts:204-215;
auth/authorize.ts:442-468; repo.ts:735-754):
- **receive-pack** always needs the live packs and the default tip (`pushStart`), so it asks for
  them up front. info/refs asks for the v0 advertisement the same way.
- **upload-pack** asks for nothing extra. Whether the POST is an `ls-refs`, a streamed clone
  (`packList`) or an engine fetch (`fetchState`) is in the request body, and `uploadPack` reads the
  body only after authorizing (git.ts:150-221).

This reason is inferred from the code. No note records it.

**Story 6's count for the streamed clone.** The 5-pack clone costs 3 fixed calls + 5 R2 gets = 8 of
16. That count is right, but story 6 names the 3 fixed calls as "credential, Repo DO pack list",
which is two. They are:
1. the credential (the caller's Account DO `verify`);
2. the Repo DO's authorize;
3. the Repo DO's pack list.

**Stories:**
- **6 (`flat`)**: name the three calls.
- **3** and **4** are consistent; no change needed. Story 3 should say "the authorizing call also
  returns the live packs", which it does.

## 8. Merge's subrequests

**"At most six" doesn't include the credential.** Six is `mergePullNow`'s own count
(pulls/merge.ts:1-5, 121-237):
1. `prepareMerge`;
2. (only when strict checks or code owners aren't yet known) an engine dry run;
3. (same condition) `prepareMerge` again;
4. the engine's merge;
5. `addPack`;
6. the Repo DO's `merge` CAS.

**The full count for `PUT …/pulls/:n/merge`** comes before those six:
- authorize: the credential (Account DO `verify`) 1 and the Repo DO's `access` 1, plus 1 re-ask
  when the cached view refuses (auth/authorize.ts:426-468);
- the pull read (`pullOr404`, pulls/routes.ts:172-174, 1363-1372) 1.

That makes **≤ 9, or 10 with the re-ask**. test:api's audit holds the route to 10 on githost's own
API and 8 on v3 (tests/api/audit.ts:265, 270). The engine's PUT of the merge pack to R2 is its own
`EngineEgress` invocation with its own budget, so it isn't in any of these counts.

Auto-merge from the queue is a different total: job 1 + the enabler's grants 3 + ≤ 6, then
≤ 1 to say it didn't merge (pulls/consumer.ts:471).

**Stories:**
- **7 (`merge`)**: keep the numbered six, but say "six after the caller is checked". Or draw 0 as
  "credential + authorize + the pull: three more, nine in all".

## 9. The staged-push reserve

**What `reserveFor` is.** `reserveFor(c) = 300 MB + 30 bytes × the class's object limit`
(engine-size.ts:104-110):
- The 30 bytes an object is the pack indexes: a v2 `.idx` is 28 bytes an object, rounded up.
- The 300 MB is "pushes staged before their pack list adopts them (100 MB each, a few)". That is
  room for about three staged pushes.

**Where "100 MB each" comes from.** It is `MAX_REQUEST_BODY` = 100,000,000 bytes: the incoming
request body Cloudflare allows on Free and Pro zone plans, which production enforces at the edge
(limits.ts:1-7). Locally, strict mode enforces it (git.ts:318-336). engine-size.ts:16-17 relies on
it ("a push is at most MAX_REQUEST_BODY (100 MB), inside each class's reserve").

**Where the 100 MB figure doesn't hold:**
- Units: the cap is 100 MB (decimal), not MiB.
- A zone on a larger plan admits larger bodies, and the reserve assumes Free/Pro.
- An **import** runs the same staged receive with no body cap and no object limit, so an import's
  staged pack can be far larger than 100 MB (main.rs:1648-1691; imports.ts). The reserve doesn't
  cover that.
- A staged pack nobody names lives until a later receive sweeps it after an hour (main.rs:417-445).

standard-4 has no object limit, so its reserve is just the 300 MB.

**Stories:**
- **6 (`disk`, `disk-classes`)**: "300 MB for staged pushes, at most 100 MB each, + 30 B an object
  for indexes" is right. Say "100 MB, the most one request may carry" so it isn't read as a githost
  choice. Imports can be left out.

## 10. Streamed clones past eight packs

**No design reason for eight rather than thirteen is recorded.**
- **The plan:** program PLAN.md:167 sets "at most K = 8 live packs" with no derivation.
- **The scale-line notebook** says "MAX_STREAM_PACKS can't grow: 4 fixed calls + 12 R2 gets = 16,
  the whole budget" (projects/code/notebooks/scale-line.md:130). That was measured when a streamed
  clone's fixed calls read 4.
- **Today** they are 3, so 13 gets would just fit.

Eight therefore leaves headroom it doesn't strictly need. Other numbers depend on it:
- repackPlan's floor of 4 unfrozen packs (`ceil(max / 2)`, packstore.ts:170);
- the frozen-pack threshold (point 12).

**Stories:**
- **4 (`budget`)** says "three fixed calls plus thirteen gets would spend all sixteen", which implies
  eight is a choice with room, not a limit. Keep it, but don't say eight is derived from the budget.
  "Eight leaves room" is the honest line.

## 11. Who deletes what

**From R2, by owner:**

| Owner | What it deletes | When | Source |
|---|---|---|---|
| Engine | A pushed or imported pack it streamed to R2 | It fails indexing or the check, holds only duplicates, or its upload fails | main.rs:1175-1178, 1193-1208, 1212-1226 (`DELETE /internal/packs/<key>`, internal.ts:105-107) |
| Engine | An unfinished multipart upload | A part fails | main.rs:568-571 |
| Worker (push) | A stored pack no ref or review kept (`settle`) | Also on an invalid session option or a pack over the plan's storage | git.ts:469, 488, 515-521 |
| Worker (import) | A refused import's pack, and always the uploaded object `tmp/imports/…` | | imports.ts:187, 253-255 |
| Worker (fetch) | The engine's temporary fetch pack `tmp/<repo>/fetch-<id>.pack` | At the end of the stream, or on cancel | git.ts:784-811 |
| Worker (search queue consumer) | Search segments the manifest swap dropped | | search/consumer.ts:88-94 |
| Repo DO | A server commit's pack that lost its CAS | | repo.ts:3505-3507 |
| Repo DO alarm (`collectPacks`) | `pack_garbage`: packs a repack merged, and a repack's output whose swap was skipped | 15 minutes after (`PACK_GRACE_MS`), ≤ 1000 keys in one batched delete; packs a live export snapshot pins wait for it | repo.ts:449-450, 2404-2425, 2433-2454 |
| Repo DO alarm (`sweep`) | Everything under a deleted repository's prefixes | A page of ≤ 1000 per turn | repo.ts:2298-2354 |
| Fork ledger (`@network/<id>`) | In a fork network, the Repo DO hands its garbage (and a deleted repository's packs) to the ledger. `releasePacks` deletes only keys no other repository holds | | repo.ts:2444-2451, 2305-2331, 5730-5750; on a failed fork creation, forks/routes.ts:176-177 |
| R2 lifecycle | `tmp/` after 1 day (`expire-fetch-tmp`): fetch packs a failed response left, archives, import uploads. `ci/live/` after 7 days. Unfinished multipart uploads after 7 days | | docs/selfhost/deploy.md:196-199; packstore.ts:13-19 |

**On the engine's disk only:**
- a later receive sweeps staged packs after an hour (main.rs:417-445);
- `drop_merged` removes merged packs after a repack (main.rs:1787-1800);
- everything is lost on a sleep (point 1).

**Fetch packs are deleted both ways.** The Worker deletes a fetch pack as soon as the stream ends
or is cancelled. The one-day `tmp/` rule catches only those a Worker that died mid-stream left
behind. Archives are never deleted by request: they live until the day's rule, and the engine's
marker reuses one for at most 12 h (code.rs:37-39).

**Gaps found: orphans no path deletes, until a repository deletion's sweep.**
- A push whose engine call fails after the pack reached R2 (a container cut mid-call) gets a 502.
  The key isn't deleted (git.ts:408-413).
- A merge whose Worker fails between the engine's upload and `addPack` leaves the same kind of
  orphan.

These belong to platform, not the stories.

**Stories:**
- **5 (`rewrite`)** says "tmp/ fetch packs and archives up to a day". Make it "archives up to a
  day; fetch packs go when their stream ends, and only a failed one waits for the day".
- **4 (`copy`)**: "deleted after streaming" is right. It may add "or by R2's one-day rule if the
  Worker dies".
- **3 (`drop`, `race`)** is complete for a push.
- **7 (`archive`)**: "expires in a day" is right.

## 12. The rule of eight

**Where the stories state it:**
- **Story 1** states the rule ("repacks to keep a repository at eight live packs or fewer",
  STATUS.md:37, 52-53).
- **Story 4** states the streaming limit and why: ≤ 8 packs, none overlapping
  (stories/4-fetch.md, `route` and `budget`).
- **Story 2's notes don't mention eight anywhere** (stories/2-packs.md).

So story 5's "the packs story's rule of eight" points at the wrong story.

**How story 5 refines it** (packstore.ts:160-172). The refinement is right in the code:
- the unfrozen packs' share is max(8 − frozen, 4);
- the count can pass eight only from **five** frozen packs, each over R_max/2 = 2 GiB, so past
  10 GiB.

packstore.ts:148-150 and ARCHITECTURE.md:222 say "about 4 frozen packs … 8 GiB". That is off by one
pack; the code wins.

**Stories:**
- **5 (`cap`)**: "Refines the packs story's rule of eight" becomes "Refines the rule of eight from
  the first story and Clone and fetch".

## 13. Ref advertisement (info/refs and ls-refs)

**How it pages.** One Repo DO RPC returns a stream. The DO reads refs in keyset pages of 2,000
(`ADVERTISE_PAGE`, about 80 bytes a ref on the wire) and reads HEAD with the first page. Neither the
DO nor the Worker ever holds the whole list, so memory stays flat in the number of refs
(repo.ts:194-195, 2792-2836). Under v2, `ls-refs`' prefixes are filtered page by page in the DO. A
push landing mid-stream may show only on later pages.

**What it costs, per request:**
- **v0 `GET info/refs`:** the credential 1 + the Repo DO 1. The advertisement comes back in the
  authorizing call (`also`, git.ts:82-94; index.ts:204-215).
  - For `git-receive-pack`, add one engine prewarm at most once a minute per repository per
    isolate (index.ts:261-264; prewarm.ts), and one owner Account DO `pushCheck` when plans are
    on (git.ts:113-125).
  - An anonymous reader of a public repository makes no Account call.
- **v2 `GET info/refs`:** only the capability list, with no refs: credential 1 + Repo DO 1
  (authorize).
- **v2 `POST ls-refs`:** credential 1 + Repo DO 2 (authorize; the advertisement) (git.ts:169-176;
  ARCHITECTURE.md:244-245).

ARCHITECTURE.md:244 adds "the owner's Account 1 when its facts aren't cached". In the code, that
call is the Repo DO's own, made inside `access` (repo.ts:729-734, 757-762). It is charged to the
Repo DO's invocation, not the request.

**Measured:** at 100k refs (a 6.5 MB advertisement), +11 MB cold, Worker and DO together
(story 6's source, projects/code/notebooks/scale-worker.md:63, 68).

**A clone makes these requests in order:** info/refs, then (under v2) ls-refs, then fetch. Each is
its own Worker request with its own sixteen.

**Stories:**
- **4 (`map` or `route`)**: add one line before the routing. "First git asks for the refs: one
  Repo DO call streams them 2,000 at a time, so neither side holds the list. That is two or three
  calls, whatever the number of refs. Then it sends its wants."

## 14. Forks

**What a viewer needs before story 5's "a fork that still lists it keeps it":**
- **A fork copies no bytes.** Its own Repo DO lists the parent's packs as its own rows. The keys
  keep the parent's storage-key prefix, so both lists name the same R2 objects (repo.ts:5587-5615;
  crates/engine/src/forks.rs:1-2).
- **A network ledger tracks who lists each shared pack.** It is a Repo DO named `@network/<id>`,
  and its `pack_holders` table records which repositories list each shared pack. Forking writes
  both the parent and the fork as holders (`borrowPacks`, forks/routes.ts:158-165; repo.ts:5709-5728;
  forks/store.ts:1-14).
- **Dropping a pack goes through the ledger.** When a networked repository drops a pack (repack
  garbage after the 15 minutes, or a deletion), its Repo DO tells the ledger. The ledger deletes it
  from R2 only once no repository holds it (repo.ts:2444-2451, 5730-5750).
- **Objects move between a fork and its parent** only as new packs the engine writes under the
  target's key (`adopt`: a fork's pull request into its base, merge-upstream into a fork;
  forks.rs:7-16).
- **Each repository has its own engine**, which downloads the borrowed packs into its own cache.
  Locally it hard-links them from the owner's cache (`link_from_owner`, forks.rs:24-40;
  main.rs:608).

**Stories:**
- **5 (`rewrite`)**: before "a fork that still lists it keeps it", add one line. "A fork lists its
  parent's packs instead of copying them; a ledger for the fork network counts who lists each, and
  R2 loses a pack only when nobody does."
- No other story needs forks.

## 15. The Account DO and the events outbox

- **Account DO.** There is one per person, agent or organization. It holds profiles, tokens and
  sessions, and `verify` is the credential check that every authenticated request makes, one call
  (ARCHITECTURE.md:163; auth/authorize.ts:438-468). It is the "1" in every path's "1 + Repo 2".
  - **Not on the shared picture.** Draw it, as story 3 does, as a small gray "credential check" box
    where a count is first ticked, then drop it.
  - Story 6's `flat` beat should name it as one of the three calls (point 7).
- **Events outbox.** The Repo DO writes events (`repo_events`) in the same transaction as the change
  they describe. Afterwards its outbox sends the unsent ones to the `githost-events` queue in one
  `sendBatch`, on the Repo DO's own budget, and an alarm retries. The router fans them out to the
  index, CI, collab, notify, hooks and search queues (repo.ts:440-448, 1393-1403;
  ARCHITECTURE.md:140, 173-185).
  - **Not on the shared picture.** It appears where a story needs it: story 3's `cas` (one line)
    and story 7's `search` (push → search queue → consumer).

**Stories:**
- **3** already does both. **6** names the Account DO (point 7). **7 (`search`)** draws the queue.
  No other change.

---

## Drift in githost's docs and comments (for platform, not the stories)

- ARCHITECTURE.md:222 and packstore.ts:148-150: "about 4 frozen packs, 8 GiB" should be 5 and
  10 GiB (point 12).
- ARCHITECTURE.md:215: the list of writers that add a pack is incomplete (point 2).
- ARCHITECTURE.md:244: the owner's Account call is the Repo DO's, not the request's (point 13).
- Pushed or merged packs orphaned in `packs/` when a call fails after the upload (point 11).
- docs/selfhost/deploy.md:25 lists standard-2 and the empty-repository start in a garbled
  sentence ("…standard-2 … for up to 18M objects and 3.5 GB, and for an empty repository or one
  whose size isn't known yet, standard-3 …"). engine-size.ts:112-113 starts an unknown repository
  at standard-2.
