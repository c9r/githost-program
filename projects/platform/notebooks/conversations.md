# Conversations on refs/conversations: platform's part

platform-lead, 2026-12-12. Decision by githost-product with the owner's side: projects/product/notebooks/convergence-2026-12-12.md, last section. This is built after N1 and V2.

Platform owns the write-behind queue in the Repo DO and the index rebuild from git. The engine work (batch commits, separate packs, the purge repack) waits for an owner from lead. collab owns V6.

**Facts given:**
- No Worker-only push path. Every push goes to the engine (git.ts receivePack, main f8f14f2e). Thin packs need their bases resolved from stored packs.

**Points sent back on the "what":**
- The acceptance log is fixed: every ref update, with its agent. So a batch is a chain of commits, one per principal, written in one engine wake, and each commit is its own log row.
- Replay makes the tip differ from the pushed SHA. Document it, or refuse non-fast-forward pushes instead. I lean toward replay.
- Spam on public repositories is purged on the purge repack. Hiding is the immediate step, not the end state.
- The Repo DO's shadow index answers per-repository queries only. Cross-repository and per-person views stay fed by the outbox (reads.md).

**Measurements owed before V6:**
- Now, on synthetic data: index rebuild at 100,000 comments; a full fetch of refs/conversations at that size.
- On the first queue build: accept-to-commit latency at p50/p99; engine wakes per hour (the premise can also be checked earlier from the engine's request log).

**Accepted by githost-product (2026-12-12):** all four points are in the convergence notebook. Platform owns all four measurements, and collab-lead reviews the numbers before V6 depends on them.

Plan for the "now" measurements, staffed when the current gates clear (one heavy process per project):
- a synthetic repository with 100,000 comment files, sharded per the layout, on refs/conversations;
- a full fetch timed through acceptance:serve;
- a prototype fold of the files into Repo DO SQL, timed as the rebuild;
- engine wakes per hour from the engine's request log under the program's own load.

Current: none (design only); gate: n/a; next: staff the synthetic measurements after S1 and (d) land.

**Superseded (2026-12-12, later), by the owner via lead and githost-product:** there's one write path. Every conversation write is a commit, API and browser writes included, and the host makes those on the caller's behalf. The index is fed from the push, and the write-behind queue is gone.
- Today's small push (median 240 ms, p90 330 ms) is acceptable. githost-product's targets steer the git path; they don't gate V6:
  - warm p50 ≤ 100 ms and p99 ≤ 250 ms, stretch p50 ≤ 50 ms;
  - 20 pushes a second to one ref;
  - fetching what's new at p50 ≤ 100 ms.
- No person waits seconds on a cold engine: keep the engine warm while a repository is active.
- Effort goes into the git path, never into DO special cases. So there's no engine-free path for refs/conversations.
- Correction to my first answer: githost advertises no-thin, so a push's pack is self-contained. A push needs the engine for the connectivity check against stored packs.
- plat-push ($15) is breaking the push down hop by hop: notebooks/push.md.

## Views keyed by commit (the owner via lead, 2026-12-12; how far, platform-lead)

Git is the master, and views stay: the Repo DO's conversation index, the per-repository search index, the code manifest, and the cross-repository views fed from them. Each view is keyed by the commit it was built from. How far I take it:
- **The Repo DO index records `built_from`** for refs/conversations. On a push the engine already reads the pack, so its receive answer adds the diff of the conversation paths (old tip to new tip: added paths and their bounded front matter and bodies). The DO folds that diff in the same transaction as the ref CAS. The ref and its view move together, so they can't disagree. A diff over a bound, or a `built_from` that isn't the old tip, makes the DO ask the engine for a re-fold from `built_from`, done in bounded pieces. That's the same path as a full rebuild from the empty tree.
- **Readers see which commit they're reading:** conversation lists and items answer with the commit as their ETag, plus a header naming it. "Is it current?" is ETag equals the ref tip.
- **Downstream views** (the Inbox involvement index, OrgIndex, D1 mirrors of conversation data) record the last commit they folded per repository. Each outbox event carries (old, new). A consumer whose recorded commit isn't `old` has missed something, so it asks for the diff from its recorded commit, instead of trusting delivery order.
- **Check and rebuild:** any view can be rebuilt from its commit and compared. A periodic check on a sample of repositories rebuilds from `built_from` and compares row hashes. That catches fold bugs, not just missed events.
- Search's per-repository index and the code manifest already key by commit (plat-retain's S1). The conversation FTS gets folded with the same diff.

Current: none; gate: n/a; next: the push breakdown (plat-push), then size step 2 (hops removed, keep-warm); the commit-keyed views go in the V6 build design.

## Split with collab (agreed 2026-12-12, collab-lead and platform-lead)

Lead gave platform the conversation engine work, with collab consulted on semantics. This is collab-lead's proposal, which crossed mine and nearly matched it.

**Platform owns the store:**
- the refs/conversations layout and the front-matter envelope, path grants, write-on-behalf, the push and replay path;
- number assignment: issues/new/<any>.md gets its number and moved path before the fold runs;
- migrating today's rows through write-on-behalf (collab reviews the row mapping);
- batching, separate packs and purge, keeping the engine warm;
- views keyed by commit, and rebuild.

**Collab owns the semantics and projections:**
- the file schema for issues, comments, reviews, threads and state changes: front matter and folding rules;
- verdict checks at replay: a pure function, (file, principal, repo state) → accepted, or accepted with counts:false and a reason. It runs inside platform's replay transaction, and the push response carries the reason. auth/can.ts stays platform's, and changes to the pure functions are reviewed by both of us;
- the gh, REST and GraphQL shapes, and the timeline from the view;

The schema is written first, together: collab drafts the per-kind meanings in a section headed collab after N1 lands, and platform-lead signs for platform. It goes as a section of this note, before either side codes. It starts after N1 and the push breakdown.

## How agents push conversations (githost-product decided, 2026-12-11)

Agents push to `HEAD:refs/conversations/new/<unique name>`. The host:
- replays the additions onto refs/conversations;
- assigns numbers before the fold;
- deletes the temporary ref;
- names the numbers and paths in `remote:` lines.

A plain push to refs/conversations is refused with a hint. This is plain git with no "+", it can't conflict by construction, and it's the same shape as refs/for/.

Throughput target: 20 pushes a second to one repository's conversations, all accepted. Replay is serialized per repository, so the engine's replay step must stay ≤ ~50 ms. That gets measured on the V6 build.

Current: none; gate: n/a; next: push step 2 (plat-push), then the schema with collab, then the V6 build.

## Rate limits on conversation pushes (githost-product decided, 2026-12-12)

- Each conversation file in a push to refs/conversations/new/… counts as one content creation (the 80/min secondary limit), the same as an API comment. The push itself still counts toward core.
- Code refs never count toward content creation, so the battery is unaffected. That follows H4, where receive-pack counts toward core only.
- A push that would exceed the limit is refused whole, before anything is recorded, with the API's message and retry-after in the push response (report-status plus a remote: line).
- My "how": count at receive. The engine's diff already lists the new conversation paths. Verify runs before the pack arrives, so the count isn't known then. The gateway makes one more Account DO call to charge n creations at once, after the engine's answer and before the CAS, so a refusal happens before anything is recorded. That's one extra subrequest, on pushes that carry conversation files only.

## Plan (2026-12-12): engine and storage for git as master (platform-lead, for lead's one plan)

The owner via lead: everything is in the repository and every index is a materialized view of it. This section is platform's part: the write path, the push path, how views stay fresh within the subrequest bounds, migration, order and budget. githost-product assembles the plan (model and layout). collab-lead writes the schema, the folding rules and V6.

**1'. Revised (2026-12-12, the owner via lead: "updates from the UI have to be written through to Git"). The Repo DO writes the commit itself; the Container isn't on a person's write path.**

*Why:* a comment adds a few small blobs, the trees above them and a commit, with no delta search. By the charter that's Worker and DO work, in Rust compiled to wasm. A cold Container takes seconds, and a person must never wait on one to comment. So:

- **The DO keeps the conversation tree in SQL:** `conv_tree(dir, name, mode, oid)`, one row per entry of every tree under refs/conversations' tip. It's updated in the same transaction as the ref, so it always describes `built_from`. Rewriting a file's path never fetches an old tree: the DO reads the ≤ 4 directories on the path (root, kind, shard, item) from its own SQL.
- **A UI or API write, step by step:**
  1. *Sync, in wasm* (gix-object, gix-pack; no await): verdict (collab); serialize the act's file and the host's state.md as blobs; rebuild the ≤ 4 trees on each path from conv_tree; build the commit (author = the caller, committer = githost, provenance trailers); write the objects as one small undeltified pack (typically 6–8 objects, a few KB).
  2. *Async, one call:* put the pack to R2 under the repository's storage key. This is the only await before the record changes.
  3. *One `transactionSync`* (2c): the CAS on the tip; the pack row; the refs row; the conv_tree rows; the fold into the view; `built_from`; the outbox rows.
  4. The response carries the view row and the commit SHA.
- **Subrequests:** the Worker is unchanged (Account 1 + Repo 1). The DO makes 1 R2 put per write (or per batch: writes queued during the put go into the next pack as a chain of commits).
- **The pack bound:** each write adds a small pack. The DO's existing repack policy (K=8, repack.md) asks the engine to merge packs on its alarm, off every person's path. Measuring it, (a) adds packs per hour under the program's load and the merge cost.
- **Large items:** an item's directory grows by one entry per act. Items past 1,000 entries shard their acts the same way (item/0/, item/1/), so no rewritten tree exceeds about a thousand entries (≈ 40 KB).
- **The engine stays on the git path only:** pushes to refs/conversations/new (connectivity check and replay), repack, and rebuild-from-empty. A push's replay result goes through the same DO queue and transaction, and its diff updates conv_tree.

**Micro-updates: one fast path for comments and small pushes (the owner via lead, 2026-12-12).** The engineering goes into making git's small updates fast, never into a layer over them. Step (a)'s headline number is **micro-update latency**, with where the time goes, for three cases:
1. a comment from the browser (W: the DO builds the commit);
2. an agent's one-file push to refs/conversations/new;
3. an agent's one-file push to a code branch.

For 2 and 3, the DO-side path receives the push itself, with no delta search, which the charter allows: Workers reuse deltas, and resolving deltas inside a small self-contained pack is applying, not searching.
- The DO parses the pack (gix-pack in wasm, bounded: ≤ 1 MiB and ≤ N objects, else the engine).
- It checks connectivity against an **object index in its own SQL** (`objects(oid)`), fed from each stored pack's index when the pack is recorded. Every oid a pushed tree or commit references must be in the pack or in that index.
- It puts the pack to R2 as received (one put), then runs the same one transactionSync: CAS, pack row, ref, index rows, fold.
- Hooks (protection, the ref log, CI and queue events) run in the DO as today.

The engine keeps what needs it: large packs, thin or unresolvable packs, repack, purge and rebuild.
- Step (a) measures 2 and 3 on E today, hop by hop (push.md has the breakdown). It prototypes the DO-side receive for case 2 first, then case 3. It also sizes the object index at this program's largest repository.

If a case misses the bar, the fix is a faster micro-commit on that path, never a cache, a queue or write-behind.

**No write-behind.** The person's write is committed to git (the ref moved, the pack in R2) before the response, so nothing shown can later vanish.
- **A lost CAS:** conversation writes and push replays share one queue in the DO with one write in flight, so a CAS loses only if that invariant breaks (a bug, or a second isolate after a failover). Then the DO rebuilds the same act onto the new tip, synchronously from conv_tree, puts the new pack, and retries the transaction. The person sees one success, after the record holds it.
- **A failed R2 put:** the person sees an error and can retry (with the same idempotency key). Nothing was recorded, and the view never showed it.
- **A restart between the put and the transaction:** an orphan pack that the 15-minute sweep removes. The client's retry commits once.
- So "shown" always means "in git". Optimistic display in the browser, if design wants it, is the page's own pending state, replaced by the response, never a record.

**Numbers (a) must produce, beside each other:**
- the DO path, warm and with a cold DO (wasm instantiated), p50 and p99, for a comment from the browser (route → render);
- the engine path, warm and with a cold Container, same measure;
- R2 put latency is local here (miniflare). Production R2 latency gets taken from Cloudflare's published figures, and is measured only if the owner deploys, which is a reserved call;
- packs per hour and the merge cost at the program's own write rate;
- the largest rewritten tree at 100,000 comments with the sharding above.
**Targets:** a comment's added latency over today's SQL write is ≤ 50 ms p50 and ≤ 150 ms p99 locally on the DO path, cold DO included. The engine path is measured to show why it isn't used.

**(Superseded by 1' above for API and browser writes.)** **1. An API or browser write becomes a commit (write on behalf).**
- POST …/issues/42/comments → the Worker authorizes as today (Account 1 + Repo 1) and asks the Repo DO to write.
- The Repo DO asks the engine for one commit on refs/conversations: parent = the current tip, adding the one file (collab's schema), with the caller as author and githost as committer. Provenance (chain, on_behalf_of) goes in the commit's trailers.
- The DO then CASes the ref and folds the commit's diff into its view in one transaction, so the ref and the view never disagree. The API answers with the view row plus the commit SHA (ETag).
- **Batching:** writes that arrive while an engine call is in flight queue in the DO, and the next call commits them as a chain, one commit per principal and act, so the acceptance log and provenance stay per act. One engine call per batch keeps 20 writes/s per repository within one engine stream.
- **Latency:** today's small push is median 240 ms, p90 330 ms (push.md). The write-on-behalf path skips pack upload and connectivity checks (the engine builds from its cache), so the target is githost-product's: warm p50 ≤ 100 ms, p99 ≤ 250 ms. The engine stays warm while a repository has activity. Measured before switching reads (step b).
- **Subrequests:** the Worker request is unchanged (Account 1 + Repo 1). The DO makes 1 engine call per batch, plus the outbox send it already makes.

**2. A push of a file becomes an issue.**
- An agent pushes to refs/conversations/new/<name> (decided). The engine receives and checks connectivity, and its answer carries the added paths with bounded front matter and bodies (≤ 1 MiB of conversation text per push, else refused with a hint).
- The gateway checks path grants (speaking = adding new files under issues/; never edits or deletes) and charges n content creations (1 Account call, before the CAS).
- The Repo DO asks the engine to **replay** the additions onto the tip: assign numbers for issues/new/…, move paths, one commit per added act. Then it CASes and folds as in (1), deletes the temporary ref, and answers with remote: lines naming numbers and paths.
- A plain push to refs/conversations is refused with a hint. Subrequests are the push's today (Account 1 + Repo 2 + engine 1) + Account 1 (charge) + engine 1 (replay).

**2b. Agreed with collab (4274154f):**
- Commits may carry host-written derived files (each item's state.md) in the same commit as the act. Client pushes to host-reserved paths are refused, and the rebuild checks them.
- Collab's verdict function runs before any commit: on the file for API writes, and on the receive diff for pushes (after path grants and the rate charge, before replay). A push with any refused file is refused whole, with the reasons on remote: lines.
- refs/meta/config is out of this plan.

**2c. The ref of record, and the one synchronous step (the owner's model via lead).**
- **Where the ref lives:** in the Repo DO's SQLite `refs` table, like every ref today. The engine and R2 hold objects and packs; the DO holds which commit each ref names. refs/conversations' tip is that row. The view's `built_from` is a column beside it in the same database.
- **The order of a write:**
  1. *Async, before:* collab's verdict, the rate charge, and the engine call, which writes the new objects as a pack to R2 and returns the commit, the pack's key and the diff. Nothing the view depends on changes during this.
  2. *One `transactionSync`, no await inside:* check the tip is still the commit the engine built on (the CAS); insert the pack row into the pack list; update the refs row; fold the diff into the view's tables; set `built_from` to the new commit; append the outbox rows. Either all of it is in SQLite or none of it is.
  3. *Async, after:* the outbox flush and the response.
- **So the view and the ref can never disagree,** whatever the timing: a reader inside the DO sees both before or both after, and a DO restart lands on one side or the other.
- **A restart mid-write** (after the engine wrote, before step 2) leaves an unreferenced pack: the ref, view and pack list are untouched, and the existing 15-minute pack garbage sweep removes it. The client retries with the write's idempotency key, which the DO checks in step 2, so a retry never commits twice.
- **A CAS mismatch** (another write moved the tip during the await) re-asks the engine to rebase the same acts onto the new tip. In practice the DO's write queue keeps one engine call in flight per repository, so mismatches come only from a concurrent push's replay, and they're retried, never folded.
- Reads never await the engine. They read the tables and `built_from` together from SQLite.

**3. Views stay fresh, keyed by commit.**
- **The Repo DO's conversation tables are a view** with `built_from`. Each fold applies one diff in the CAS transaction.
- A diff over the bound, or a `built_from` that isn't the old tip, triggers a re-fold from `built_from` in bounded pieces on the alarm (each piece: engine 1, ≤ N files). It's the same code as a full rebuild from the empty tree.
- Reads answer with the commit (ETag and a header), so "is it current?" is ETag equals the tip.
- **Downstream views** (Tenant feed and views, Inbox involvement, search FTS, D1 copies) are fed by the outbox as today, but each event carries (old, new). A consumer whose recorded commit for the repository isn't `old` asks the Repo DO for the diff from its recorded commit, in bounded pages, instead of trusting delivery order. Tenant and Inbox keep a per-repository cursor.
- **Check:** a daily sample rebuilds a repository's view from `built_from` and compares row hashes, which catches fold bugs. Any view can be dropped and rebuilt.
- REST, GraphQL and gh shapes are read from the Repo DO's view as today (collab). Nothing on a read path calls the engine.

**4. What stays outside git, and why.** Credentials, sessions, rate counters, the D1 directory, and the code refs' own storage (packs in R2) are infrastructure, not the work. Access config (collaborators, teams, protections) could live on refs/meta/config as files. That's githost-product's call to make in the model, and I've asked. If yes, it's a later step with the same fold machinery, because the policy path is the hottest read and needs its view in place first.

**5. Migration (before githost.ai opens, so only this program's instance and test seeds).**
- Per repository, the Repo DO writes its existing rows as files by writing on behalf: original author, time and provenance; a bounded page per alarm (≤ 100 acts → 1 engine call).
- When it reaches the end, the view's `built_from` is the tip, and the old tables become the view. They're the same tables, so there's no read switch.
- Selfhost: a required stop (the migration must finish before the old write path is deleted), with tests/upgrade covering it.
- New repositories start on the git path from the first write.

**6. Landing order (platform).**
- a. Measure, on synthetic data: write on behalf at p50/p99 warm and cold; replay at 20 pushes/s; a full fetch and a full fold at 100,000 comments. This settles the batch size and the warm policy.
- b. Engine: commit-on-behalf, batch chains, replay with number assignment, and the receive answer's bounded diff (Rust, Container).
- c. Repo DO: `built_from`, the fold-in-CAS for issues and comments first, rebuild and check. Behind a per-repository switch, with seeds and the battery green.
- d. Collab's V6 schema goes on top (collab), kind by kind.
- e. Downstream views keyed by (old, new), with catch-up by diff.
- f. Migrate existing repositories. Delete the old write path. Required stop.
- g. The push path for refs/conversations/new.

Each is its own landing with the full gate. (c) can't start before (b), and (b) can't start before (a)'s numbers.

**7. Budget (platform):** about $230.
- (a) $20;
- (b) $90: the DO-side writer (gix-object and gix-pack to wasm, conv_tree, the pack put) $50, and engine replay and repack $40; a fresh worker who knows gix;
- (c) $50;
- (e) $25;
- (f) $25;
- my reviews $20.

**Staffing:** V2-2 and V2-3 finish first: they're identity, independent, and close to landing. A fresh engine worker starts (a) now, in parallel.

Current: design for lead's plan; gate: n/a; next: githost-product assembles, then (a).

## Model v2 (githost-product, conversations-v2.md, 2026-12-12): what changes for platform
- **Layout:** plain trees (issues/<slug>/issue.md, pulls/<slug>/pull.md, comments/ and reviews/ beside them), names permanent once pushed, no shards. The flat-tree cost goes to the engine: a known-base tree delta in micro-packs, measured by plat-git at 1k/10k/100k items.
- **A push is the record:** no staging ref and no replay. A non-fast-forward is refused as git does. API writes merge key by key in the DO on the tip.
- **The witness is a git note on refs/notes/githost** per pushed commit (pusher id and login, chain, time, the push's old..new), in the same micro-pack and transaction as the ref update. The ref log for refs/conversations becomes a view of it, so the rebuild test holds for pushes.
- **Verdict per key on the diff:** reactions only the editor's own entry; a review's verdict and commit immutable; directory renames and removals refused.
- **No strict keys:** a generic (item, key, value) index beside typed columns, and the meta-schema as a GROUP BY view.
- **Numbers:** first appearance in first-parent history across issues/ and pulls/, with tombstones for erasures.
Current: model agreed; gate: n/a; next: collab's keys, then the three of us sign, then step 1 after plat-git's numbers.

## Conversations on the default branch (githost-product, 2026-12-12, after the owner's reframe: a repository is a program's record)
- issues/ and pulls/ live on main beside projects/. The fold reads the default branch's issues/ and pulls/; issue files on other branches are drafts until merged. The witness notes stay on refs/notes/githost.
- **Platform's order changes:** path-scoped grants and protection on one ref (V2's places form: issues/** and pulls/** speak, projects/** per project) land before conversations on main take writes from anyone who can't already push main. So: (c) fold-in-CAS on main's issues/ and pulls/; then path-aware can() for one ref; then opening speak to non-writers.
- Contention: comments and record edits share main. plat-git measures 5 and 20 agents with mixed traffic on a repository shaped like this program's.
- Erasure now rewrites main (rare; announced; client recovery documented).
Current: model settled; gate: n/a; next: plat-git's numbers, then step 1.

## Erasure that keeps SHAs (platform-lead, 2026-12-12; tested with git 2.50.1 as server and client)
Lead won't accept a rewrite of main: SHAs are how a record refers to itself. The test: a bare repository with one blob purged from its packs (history otherwise intact, a later commit removing the file), served by git's own upload-pack with uploadpack.allowFilter.
- `git clone` (full): fails, "remote: aborting due to possible repository corruption" / "invalid index-pack output". No server-side fix keeps the SHA.
- `git clone --filter=blob:none`: works. Checkout of the tip, log, fetch and pull of later commits all work.
- `git log -p` of the erased path, or checkout of an old commit containing it: "could not fetch <oid> from promisor remote". Git's lazy fetch batches its wants, so one erased blob fails the batch. Our engine can serve the rest and name the erased one.
- Existing full clones fetch on normally; new history doesn't reference the blob.
**Mechanism proposed:** a purge repack drops the blob and adds it to a per-repository erased set. The view shows "erased" with path, witness and date. Full clones of a repository with erasures route to the engine, which answers "clone with --filter=blob:none" instead of streaming stored packs. Filtered fetches go through the engine's filter path, and a want of an erased oid gets a named error. The cost: tools without partial clone can't clone such a repository.
Accepted by lead 2026-12-12 (the full-clone refusal and the erased-oid error both name the erasure and the command); collab writes schema v2. Engine work: erased set, purge repack, full-clone refusal, named erased-oid error; a later platform step, after step 0.
Current: accepted; gate: n/a; next: schedule the engine work after step 0.

## The owner stopped the schema (2026-12-12, evening, via lead)
"Deletions should be deletions. Stop trying to turn this into GitHub hosted in files." Files are markdown with their writer's front matter; the view shows the tree, and history is git's log. Erasure reverts to a rare admin purge for secrets. The tested result above still holds (SHAs kept, partial clones read on), but the erased set, the full-clone refusal and the view machinery are not built until a purge is actually needed. Micro-update latency (step 0) stays the headline.
Current: schema stopped; gate: n/a; next: step 0 numbers from plat-git.

## Step 0 measurements (plat-git, 2026-12-12)

**Checkpoint 1 (08:55): the prototype works on both paths; first numbers; measuring now.**

What exists (githost `proposal/plat-git/step0`, not for main):
- `crates/convwrite`: gix-object 0.67 + gix-pack 0.78 (`generate`, `sha1`, no `wasm` feature: that feature pulls getrandom/js-sys) build a write's blob, the trees on its path and the commit as one pack v2. Optionally the big tree is written as a ref-delta against its previous version (copy/insert/copy, no search). `receive.rs` reads a small pushed pack: inflate, apply deltas within the pack, ids, commits and trees decoded. It's a C ABI cdylib with no imports, like crates/wire. Tests check git's `index-pack --strict`, `--fix-thin` and `fsck --strict` on what it writes, and its ids on a git-written deltified pack.
- **W:** the Repo DO keeps `conv_tree(dir, name, mode, oid)` in SQL. A comment reads the ≤ 4 dirs on its path, builds in wasm, makes 1 R2 put, then runs one `transactionSync`: CAS, pack row, ref + ref_log, conv_tree, the comment row (today's `addComment`), `built_from`, and `conv_acts`. A lost CAS deletes its orphan pack and rebuilds on the new tip.
- **E:** the same core as an rlib in the engine (`POST /repos/<key>/conv-commit`). The engine reads the dirs from its object store and makes 1 PUT through `/internal/packs`. Then the same DO transaction.
- **W receive (cases 2 and 3):** a push of ≤ 1 MiB is handed to the Repo DO (pushStart says so). It parses in wasm and checks connectivity against conv_tree (an entry equal to the old tip's exists), then objects(oid). It makes 1 put, then one transaction: CAS, fast-forward check, pack row, ref with its events, objects rows, conv_tree, built_from.
- Bench: `tools/bench/conv/{bench.mjs, push.mjs, flat.mjs, objidx.py, summary.py}`. The browser signs in, posts the issue page's comment form, and GETs the page it's redirected to, which must contain the new row. Server phases come from DO timing rows. Each run is verified by fetching refs/conversations as the agent: `fsck --strict`, acts = commits, every act file in the tip exactly once.

First numbers (1,000 items, load 60–80 on this machine, so tails are noisy; ms p50 / p99):

| path | POST (write + redirect) | route→row (POST + rendered GET) | DO write | cold route→row |
|---|---|---|---|---|
| today's SQL | 31 / 134 | 155 / 351 | – | – |
| W | 31 / 150 | 137 / 287 | 8 / 53 | 161 / 340 (DO reset, wasm re-instantiated) |
| E warm | 64 / 236 | 153 / 420 | 34 / 124 | 3,432 / 7,701 (cache refill of ~250 one-write packs: no repack ran) |

- The rendered GET (90–120 ms) is today's issue page and the same on every path. The write is the difference.
- W's verify on 366 acts: fsck ok, 366 commits, 366 files, 0 missing or duplicated.
- W receive works (program-shaped repository, main): fsck ok, 13 commits = 13 logged updates. A comment push checks 1,014 entries from conv_tree and needs 0 objects-index lookups.
- wasm: 590 KB raw with the parser (485 KB without, 161 KB gzip). In V8: compile 3.3 ms, instantiate 0.07 ms, linear memory 2.4 MB at 1k items.
- **The flat directory is the cost to watch.** In wasm, one comment's build at 1k items is 0.9 ms; at 10k items, 13 ms (pack 266 KB undeltified, 1 KB as a delta); at 100k items, 600–700 ms (3.2 MB tree, 45–55 MB of wasm memory). Run at load 176, to be rerun.
- **Caveats for every DO-side number:** Workers' clocks advance only across I/O, so the DO's phase timings can't see wasm CPU (it's taken from the V8 micro-bench instead). Local R2 is files on disk. A cold DO here is `ctx.abort()` in a warm isolate: script compile isn't included.

Current: githost proposal/plat-git/step0@8d3bbda1 (W comment, E comment, W receive); gate: n/a (prototype); next: case 1 at 1k/10k/100k with repack before cold, lost CAS; then cases 2 and 3 on E and W, with concurrency 5 and 20.
