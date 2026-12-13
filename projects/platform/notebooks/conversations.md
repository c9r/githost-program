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

**Checkpoint 2 (09:40): step 0 measured; the write path is W, on a bounded tree.**

All runs: `acceptance:serve` on this machine, githost `proposal/plat-git/step0` at 2aa66989. Raw results: `projects/platform/notebooks/step0/*.json`. Load on this shared machine ran 40–180 during the runs and is recorded per row. Tails move with it, so compare rows with similar load. "Server" means the Worker's request time from wrangler's log, or the DO's timing rows. "POST" is the comment form's request, write and redirect, timed at the client over loopback. "route→row" adds the GET of the rendered issue page, which costs 90–350 ms with load and is the same page on every path.

*Case 1, a browser comment (ms, p50 / p99):*

| items in issues/ | path | load | POST | DO write | cold POST | cold DO write |
|---|---|---|---|---|---|---|
| 1,000 | today's SQL | 72 | 31 / 195 | – | – | – |
| 1,000 | **W** | 70 | 52 / 219 | 10 / 49 | 56 / 118 | 13 / 57 |
| 1,000 | W, big tree as delta (b) | 43 | 32 / 167 | 9 / 69 | 31 / 105 | 10 / 51 |
| 1,000 | E warm | 94 | 76 / 265 | 36 / 187 | 345 / 648 | 316 / 607 |
| 1,000 | E + prewarm as built | 102 | 60 / 275 | 30 / 185 | 387 / 569 | 329 / 533 |
| 1,000 | E + prewarm that refills | 130 | 181 / 553 | 74 / 369 | 58 / 187 | 26 / 151 |
| 10,000 | **W** | 91 | 138 / 277 | 80 / 255 | 156 / 224 | 77 / 164 |
| 10,000 | W (b) | 42 | 94 / 274 | 66 / 262 | 77 / 169 | 56 / 149 |
| 10,000 | E warm | 90 | 124 / 334 | 64 / 296 | 1,650 / 2,399 | 1,602 / 2,322 |
| 10,000 | E + prewarm that refills | 182 | 145 / 366 | 58 / 347 | 74 / 117 | 43 / 58 |
| 100,000 | today's SQL | 78 | 15 / 51 | – | – | – |
| 100,000 | **W** | 72 | 250 / 276 | 239 / 262 | 276 / 301 | 261 / 285 |
| 100,000 | W (b) | 34 | 661 / 1,192 | 637 / 1,167 | 487 / 642 | 473 / 622 |
| 100,000 | E warm | 58 | 181 / 341 | 159 / 298 | 4,018 / 15,794 | 3,977 / 15,763 |

- **Cold** means: for W, the Repo DO reset with `ctx.abort()` (the next request constructs it and instantiates the wasm); for E, the engine's cache of the repository deleted before each comment (the local stand-in for a new container: it refills from R2). E's cold rows ran after a repack to one pack, as the alarm would leave it.
- **Prewarm as built** (prewarm.ts) only starts the container on a page view. Locally the engine never sleeps, so the refill is still on the write. **Prewarm that refills** also sends the live pack list, so the engine refills during the person's 2 s of typing. That's a proposed change, and it's what makes cold E fast locally.
- **Every W and E run verified:** refs/conversations fetched as the agent, `fsck --strict` clean, acts = commits, each act's file in the tip exactly once (366/366 at 1k and 10k, 126/126 at 100k).
- **The wasm build itself** (V8, as in workerd; the DO clock can't see CPU): 0.9 ms at 1k items, 13–61 ms at 10k, 600–830 ms at 100k in one flat directory. **Sharded at 100,000** (issues/<n/1000>/<n>/, the item at its 1,000-act bound): 2.0 ms p50, 4 trees, 2,101 conv_tree rows read, **largest rewritten tree 65 KB**, pack 60 KB.

*Lost CAS, demonstrated* (`lostcas.json`). The one-in-flight queue was off and a 300 ms hold opened between the put and the transaction. Two people commented at once. Both got the 303 and saw their row (POST 348 and 676 ms). One write committed first try; the other lost the CAS once, deleted its orphan pack, rebuilt on the new tip and committed. The fetched record: fsck clean, 2 acts, 2 commits, each file once.

*Limits:*
- **wasm:** 590 KB raw with the receive parser (485 KB without, 161 KB gzip), against Workers' 64 MiB uncompressed. V8 compile 1.9–3.3 ms (at isolate start in workerd, inside the 1 s startup limit), instantiate 0.07–0.1 ms. It has no imports.
- **Peak wasm memory:** 2.4 MB at 1k items, 6.5 MB at 10k, 45–55 MB at 100k flat, against 128 MB per isolate, which a DO shares with the other objects in its isolate. Flat 100k is a memory risk as well as a latency one; sharded it's about 2.4 MB.
- **Subrequests per write, fixed by construction:**
  - W comment: the Worker is unchanged (Account 1 + Repo 1, plus the web UI's hop to the API it already makes). The DO makes R2 put 1 + the existing outbox send 1. A lost CAS adds a delete and a put per retry, at most 5 tries, so 10 at worst.
  - E: the DO makes engine 1, and the engine's put is its own `/internal` request (1 R2 call).
  - W receive: Account 1 + Repo 2 (authorize, which also answers pushStart, then convReceive). The DO makes R2 put 1 + outbox 1. No engine call.
- **objects(oid)** (`objidx-*.json`, built in SQLite as the DO would, oid BLOB PK WITHOUT ROWID): 26–28 bytes a row. githost's history is 34,324 objects, 0.9 MB (trees+commits only: 25,135 rows, 0.7 MB). The program repository is 18,403 objects, 0.5 MB. The 100k fixture is 200,003 objects, 5.2 MB. Insert costs 4–9 µs a row natively. A one-file push adds 5–6 rows; recording githost's largest pack takes 28 ms; the 100k fixture's one pack 1.7 s. At the owner's large-repository scale, about 10 M objects (a Linux-sized history) is about 280 MB, against the DO's 10 GB, which fits about 350 M objects. **Proposed bound:** keep every object, but feed the index in bounded pages on the alarm, never one transaction per big import. Rebuild it from each repack's output, which also drops what's unreachable. A trees-and-commits-only index halves it but can't check a blob a push reuses from elsewhere, so I wouldn't take it.
- **Packs per hour and the merge:** this program's repository took 950 commits in the last 24 h (median 38 an hour, peak 69); githost took about 43 an hour. Each W or E write adds one pack, so 40–70 packs an hour per busy repository. With K=8 that's a merge every ~8 writes, off the person's path on the alarm. Measured merges:
  - 1k items: 103 one-write packs (2.9 MB) in 3.1 s, and 123 packs (6.3 MB) in 0.5 s.
  - 10k items: 123 packs (61–93 MB) in 4.5–8.8 s, because a flat 10k-item tree is 300 KB in every pack.
  - The geometric merge copies without deltifying, so flat trees cost storage until a full repack.

*Cases 2 and 3, an agent's one-file push to main* (program-shaped repository: the program's tree without files over 64 KB, plus issues/1..1000; `push-*.json`):

| path | load | case | git push wall | server POST |
|---|---|---|---|---|
| E | 153 | 2: comment under issues/ | 323 / 571 | 51 / 145 |
| E | 153 | 3: notebook edit | 292 / 560 | 56 / 239 |
| W receive | 55 | 2: comment | 119 / 251 | 47 / 90 |
| W receive | 55 | 3: notebook edit | 80 / 189 | 10 / 23 |

- W's comment push takes longer than its notebook push because git sends the 1,000-entry issues/ tree whole (24 KB), and the DO checks its 1,014 entries against conv_tree. That's the flat-directory cost again; it made 0 objects-index lookups. Both pushes fetched clean (fsck) with commits = logged updates. E's row ran at nearly three times the load, so compare the server columns with care.

*N agents on one ref (main), half comments and half notebook edits, a refused push fetches, rebases and pushes again (30 s windows):*

| path | agents | accepted/s | retries per accepted push | accepted push wall p50 / p99 |
|---|---|---|---|---|
| E | 5 | 1.4 | 1.9 | 578 / 1,765 |
| E | 20 | 1.4 | 9.0 | 621 / 3,680 |
| W | 5 | 2.9 | 2.0 | 185 / 1,134 |
| W | 20 | 1.2 | 8.9 | 835 / 4,817 |

- Plain fast-forward pushes cap at 1–3 accepted pushes a second on one ref here, whatever the server path. The contention window is the client's own fetch, rebase and push (hundreds of ms of git process time), not the server's ~10–50 ms. Writers also aren't served fairly: at 5 agents, 84 comment pushes landed against 2 notebook pushes.
- **20 accepted pushes a second to one ref is out of reach for plain git clients on a busy ref**, on E or W. Getting there needs the host to accept a non-fast-forward push whose changes don't overlap the tip (a rebase in the DO: tree splice, no merge of file contents). That's a decision for the owner's "a push is the record" rule, not something I'd build quietly.

*(b) The big tree as a delta against its previous version:*
- It cuts R2 bytes per write from 27 KB / 266 KB / 2.66 MB (1k / 10k / 100k) to about 1 KB.
- It doesn't cut CPU: the tree's id still needs its full bytes hashed, and building it dominates. At 100k it ran slower than undeltified.
- **Today's engine can't serve such a pack.** The demonstrated failure: repack refuses it ("The ref-delta base object … could not be found"), and so does a cache refill.
- Before any thin pack is stored, all of these have to change:
  - The engine indexes packs in list order with a base lookup into the packs before them (gix's thin-pack base lookup), so its cached copy differs from R2's.
  - Repack resolves against the whole store and writes a self-contained pack.
  - A pack holding a base is never dropped while a later thin pack still needs it.
  - The stream-clone path streams only whole pack lists. Concatenated, every REF_DELTA base is somewhere in the stream, which git's index-pack accepts. It can never stream a suffix of the list.
- Not worth it while trees are bounded. Sharding gives the same bytes back without touching serving.

*Production estimate* (nothing here is measured in production; deploying is the owner's call):
- **R2:** Cloudflare publishes no PUT latency for small or same-region objects (developers.cloudflare.com/r2/how-r2-works/ gives none). The one published figure is cross-region 5 MB uploads, with p50 time to last byte about 2 s, or about 500 ms with Local Uploads (blog.cloudflare.com/r2-local-uploads/). Locally, the put was 2–3 ms p50 and 22–50 ms p99. **My assumption, to be replaced by a deploy measurement:** a few-KB put from a DO in the bucket's region is 20–60 ms p50 and 100–250 ms p99.
- **W in production, sharded or ≤ 1k entries per directory:** Worker + Account + Repo RTTs (≈ 10–20 ms) + DO SQL and wasm (≈ 5–10 ms) + R2 put. That puts p50 at about 40–90 ms, meeting the bar of 100 ms and the stretch of 50 only if R2 is fast. p99 is about 150–300 ms, with R2's tail deciding it. A cold DO adds wasm instantiation (< 1 ms) and a constructor; a new isolate adds compile (2–3 ms) plus script start. W never waits on a container.
- **E in production:** W's costs, plus a Worker → Engine DO → container round trip, plus the engine's own put through its egress Worker. That's about 60–130 ms warm. Cold, the published 1–3 s container start (developers.cloudflare.com/containers/faq/) plus a refill from R2. Prewarm as built hides the start only when a page view comes seconds before the write; an API or `gh` comment with no page view first pays it. Prewarm that refills also hides the refill. Either way E needs a warm container per active repository.

**Choice: W.**
- W meets the bar (p50 ≤ 100 ms, p99 ≤ 300 ms, cold included) within the limits wherever no rewritten tree exceeds about 1,000 entries. Measured: 1k items, POST 52 / 219 and cold 56 / 118; DO write 10 / 49 and cold 13 / 57. Sharded at 100,000, the write rewrites ≤ 4 trees of ≤ 65 KB and builds in 2 ms. Subrequests stay fixed, and the wasm is 0.6 MB and 2–6 MB of memory.
- E meets the bar warm, but cold it fails by seconds in production unless a prewarm that refills comes first.
- **W misses the bar on one thing: a flat issues/ directory, the owner's newest layout.** At 10k items p50 is 80–138 ms; at 100k it's 250 / 276 ms with 45–55 MB of wasm memory. E misses it there too (100k: 181 / 341 warm). That's the tree, not the path. The fix is on the micro-commit, never a cache or a queue:
  - (1) bound directories, e.g. issues/<n/1000>/<n>/, which needs the owner's OK since it changes their layout; or
  - (2) keep each large directory's serialized tree in DO SQL, so a write splices one entry and hashes about 3 MB. That's an estimate, to be measured, of 10–20 ms in wasm at 100k, plus a 3 MB put, or 1 KB with (b) and the serving changes above.
  - I recommend (1).

Current: githost proposal/plat-git/step0@2aa66989 (prototype); gate: n/a (prototype); next: platform-lead's call on the layout bound (1) vs (2), and on non-fast-forward acceptance for many agents on one ref.

### Option (2) measured: splicing cached tree bytes in the DO (plat-git, 2026-12-12, checkpoint 3)

What it measures: each directory's encoded tree is cached in DO SQL (`conv_blob`). A write splices in only the changed entry, then hashes and packs the result. It ran at 100,000 items in one flat issues/ directory, through acceptance:serve, with 30 warm writes and 10 cold, at load 36–45. Raw results are in step0/splice-W*-100000.json. The code is in githost proposal/plat-git/step0@612ecf9c.

| 100k flat | route→row p50 / p99 | POST p50 / p99 | DO write p50 / p99 | cold DO write p50 / p99 | R2 put p50 / p99 | pack bytes | wasm memory |
|---|---|---|---|---|---|---|---|
| W (undeltified) | 515 / 946 | 366 / 699 | 318 / 666 | 262 / 483 | 98 / 230 | 2.66 MB | 19.9 MB |
| Wd (the big tree as a delta) | 127 / 182 | 52 / 101 | **26 / 74** | **26 / 47** | 2 / 4 | 1.1 KB | 16.1 MB |

- With no other load, the splice micro-bench (splice.mjs) took 49 ms at its minimum undeltified and 15 ms with the delta. Hashing isn't the cost: SHA-1 over 4.3 MB takes 8.9 ms with sha1dc and 7.4 ms with plain SHA-1. The cost is compressing 4.3 MB and putting 2.66 MB to R2.
- W verified: fetch and `fsck --strict` are clean, with acts = commits = files = 42. Wd isn't fetched by the bench, because today's engine can't serve thin packs (checkpoint 2).
- Limit: a BLOB row holds at most 8 MB, which is about 190k entries per directory. Past that, the cached bytes go in chunks over several rows. That's a few lines of code.
- **Against lead's rule** ("if splicing gets 100k under 50 ms p50 within the memory limits, we keep flat"):
  - Wd meets it: 26 ms p50 in the DO, warm and cold, with 16 MB of wasm memory.
  - Undeltified W doesn't: 318 ms, and 2.66 MB to R2 for every comment.
  - **So flat holds only if serving learns thin packs**, the four changes listed under (b) above. Until then, a flat directory past about 1–2k entries misses the bar.

## W as a product: a server-side commit in the Repo DO (design and estimate, plat-git, 2026-12-12)

**The one call.** `RepoDO.commit(req)`, behind `POST /api/repos/:repo/commits`. The board, the record's file edits and agents all call it.

```
req = { ref: "refs/heads/main", expect: "<tip oid the caller read>",
        edits: [{ path, content: bytes | null /* null = delete */, mode?: "100644"|"100755",
                  base: "<blob oid the caller read>" | null /* null = must not exist */ }],
        message }
→ 201 { commit, tree, old }  |  409 { tip, conflicts: [{ path, blob }] }  |  4xx { error }
```

- **The author is the caller.** The author is the authenticated principal, never a field in the request. The committer is the host. On-behalf-of and session go in as provenance trailers ("identity is witnessed"). The acceptance log attributes the ref update to the caller.
- **The CAS is per file, not per ref.**
  - If the tip still equals `expect`, the commit goes on it.
  - If the tip has moved, the DO rebuilds on the new tip only when every edited path's blob at the tip still equals its `base`. That's a rebase at file granularity: a tree splice, with no merge of file contents.
  - Otherwise it returns 409 with the paths that conflict.
  - So two people dragging different cards both land, and a drag of a card someone else just edited comes back for the board to reapply.
  - Nothing here is a non-fast-forward push. The host makes every commit itself, on the tip it holds.
- **Bounds:**
  - at most 1 MiB of content and 100 edits per call;
  - paths are normalized, with no `..`, no `.git` and no empty segments;
  - modes are 100644 and 100755 only (no symlinks or submodules in v1);
  - anything bigger goes through `git push`.
- **Inside the DO, one write at a time per ref** (the queue that's in the prototype). The sequence:
  1. Read the tree mirror for the ≤ depth directories on the edited paths.
  2. Build the blobs, the trees and the commit in wasm, and put one undeltified pack to R2.
  3. In one `transactionSync`: the CAS on the refs row, the pack row, objects(oid), the tree-mirror rows, the cached big-tree bytes, the ref log row, and the outbox event.
- **On a lost CAS:** the CAS can only lose to an engine-received push landing during the put. The orphan pack is deleted and the commit is rebuilt under the base rule, at most 5 tries.
- **Subrequests per call, fixed:** authorize ≤ 3, the Repo DO 1, the R2 put 1, the outbox 1, plus 2 per lost CAS. tests/api/budget.mjs holds it.
- **The event is the push event.** Hooks, watches and doorbells, the record summary and search all see a commit made through this call exactly as they see a push, so nothing downstream changes.
- **The tree mirror is the generalized conv_tree:** `tree(dir, name, mode, oid)`, for the default branch only.
  - Edits to any other ref take the engine's existing path, with the same API and semantics, just slower. The board and the record edit the default branch.
  - Directories over 1,000 entries also keep their encoded bytes (`conv_blob`, in chunks under the 8 MB row limit).
  - The mirror records the commit it was built from (`built_from`). If that isn't the tip, the call falls back to the engine instead of writing on a stale view.
- **Keeping the mirror current:**
  - A push of ≤ 1 MiB is received by the DO itself (the prototype's `convReceive`, made a product). The DO parses the pack in wasm and updates the mirror from the trees in it. githost advertises no-thin, so clients send complete packs.
  - The engine returns the changed directories for larger pushes. If there are too many, the mirror is marked stale and rebuilt by the alarm, a page per alarm. A new repository's mirror is backfilled the same way.
- **The receive as a product:**
  - it keeps pushStart's authorization, protection and hooks;
  - it reports status per ref;
  - it checks connectivity against objects(oid) and the mirror;
  - it caps a pack at 10,000 objects;
  - it falls back to the engine on anything it doesn't handle.
- **First callers:**
  - **The board.** It debounces drags in the browser. After a few seconds of quiet it makes one call, "Reprioritize 4 issues", with each dragged issue file rewritten (only its `board:` keys changed) and `base` set to the blob the board rendered.
  - **The record's file edit.** One edit, with `base` set to the blob the editor opened.
  - Both are general file edits. The board gets no mechanism of its own.

**Estimate (my work, at step 0's rate):**

| piece | $ |
|---|---|
| The commit crate: edits including delete, modes, new nested directories, path checks, tests against git fsck | 6 |
| The Repo DO: the mirror, `commit()` with the base rule, the transaction, the outbox event, provenance, stale fallback to the engine | 10 |
| Mirror upkeep: the product receive (≤ 1 MiB) and engine-reported directories or the alarm backfill | 8 |
| The HTTP route, rate limits, budget test, concurrency and lost-CAS tests, acceptance run | 6 |
| **Total** | **≈ 30** |
| Separately, if flat stays past about 2k entries: thin-pack serving (engine base lookup across packs, self-contained repack, keeping base packs, whole-list streaming) | ≈ 12 |

**platform-lead's calls (2026-12-12):**
- Go on the product build.
- Thin-pack serving isn't funded now. Flat directories stay undeltified, which is fine up to about 5k entries. The splice and thin packs get funded when a real directory reaches that size.
- A server-side commit goes through the same hooks as a push (preReceive on the edits) once hooks exist. The build leaves that seam: the edits and the built commit pass through one check point before the transaction.
- The commit's event carries the caller as both pusher and author.

Current: githost proposal/plat-git/step0@612ecf9c (prototype and design); gate: n/a; next: build the server-side commit on a new proposal branch, starting from the commit crate.

### W as a product: built (plat-git, 2026-12-12, checkpoint 4)

The server-side commit is built and tested on githost `proposal/plat-git/commit`. It sits on top of the step 0 prototype as three commits: the commit crate; the Repo DO, the routes and the tests; and the bench. Landing them needs the prototype split out (see "Not yet" below).

**What's there:**
- **The commit crate** (`crates/convwrite/src/commit.rs`):
  - It handles file edits and deletes, with modes, nested new directories, emptied directories removed, and large directories spliced from their cached bytes.
  - The per-file `base` check runs in wasm, so it also works for spliced directories.
  - It refuses unnormalized and `.git` paths, file/directory clashes, deletes of missing files, symlink modes, and directories whose rows weren't given.
  - 8 tests. Each commit is compared with git's own index (`write-tree`), and must pass `index-pack --strict`. The mirror changes must reproduce `ls-tree`.
- **`Repo.commitFiles`:**
  - Commits are serialized per repository.
  - The caller is the author, the committer and the pusher, and the push event's `head_commit.author` names them.
  - There is one R2 put, and the push path's own transaction does the CAS, log, events and provenance. It now takes a `within` hook, which the mirror update uses.
  - Up to 5 tries on a race lost to a push.
  - A `preReceive` seam waits for hooks.
  - Limits: 100 files and 1 MiB per commit. A new branch only as an empty repository's first commit.
- **The tree mirror** (`treemirror.ts`, migration `tree/0001-mirror`, not exported):
  - It covers the default branch, and starts with the repository's first server-side commit.
  - Directories of 1,000 or more entries keep their tree bytes.
  - After any other move of the branch, the alarm catches up one engine `tree-delta` page at a time. Until then, a commit makes one engine `dirs` call.
  - New engine actions: `dirs` and `tree-delta` (`crates/engine/src/mirror.rs`).
- **Routes:**
  - `POST /api/v3/repos/{o}/{r}/files` takes `{branch?, expect, message, edits: [{path, content | content_base64 | delete, mode?, base?}]}`. It returns 201, or 409 with `{tip, conflicts}`.
  - GitHub's `PUT` and `DELETE /contents/{path}` (sha semantics) are the same call.
  - Permission and protection are a push's.
- **Tests** (`tests/api/files.mjs`, the new `files` part): 8 pass. They cover:
  - git `fsck` plus author and log attribution;
  - a moved tip with unchanged files landing on the new tip, and a 409 carrying the blob that's there now;
  - the engine fallback after a git push, and the mirror catching up;
  - deleting a directory's last file;
  - PUT and DELETE contents;
  - refusals;
  - 8 concurrent commits to different files all landing, and 4 to one file with exactly one landing;
  - at most 5 Worker subrequests per write.
- **Regression:** the core, code, v3 and acceptance parts pass (70 checks). The export and migrate unit tests pass.

**Measured** (`tools/bench/conv/files.mjs`): POST /files client-timed over loopback, one board drag per commit (a ~2 KB issue file), load 23–36. Raw results are in step0/files-*.json.

| issues/ entries | on the mirror p50 / p99 | cold DO p50 / p99 | after a push (engine `dirs`) p50 / p99 |
|---|---|---|---|
| 1,000 | 26 / 37 | 20 / 33 | 15 / 20 |
| 10,000 | 34 / 54 | 54 / 162 | 27 / 184 |

- That's within the bar everywhere. This also covers the earlier ask to time one edit of a ~2 KB item file: it's each row's "on the mirror" figure.
- The engine path is fast locally because the engine here is a warm native process. In production it adds the container hop and its cold start (1–3 s). The mirror is what keeps a person's write off that path, and it's current except for the seconds after someone else's push.

**Not yet:**
- **The ≤ 1 MiB receive in the DO** is still prototype code (`convReceive`, conv_tree). Pushes go through the engine, and the mirror catches up after them, which the tests cover. Productizing it is about $6. I'd do it only if push latency on main matters more than the code it adds.
- **Landing** means taking those three commits onto main without the step 0 prototype:
  - drop `convComment`/`convBench`/`convReceive` and the `/acceptance/bench` route, keeping a test-only mirror read;
  - rename the crate from convwrite;
  - add the routes to code's subrequest audit.

  That's about $5.

**platform-lead's calls (2026-12-12):**
- **The in-DO receive is skipped.** It stays a known option at about $6. Pushes stay on the engine, and since a push has just warmed the engine, the `dirs` fallback right after one is cheap.
- **Landing:** split the three commits onto a clean branch off main, then send the range for review. After it lands, tell design-director and collab-lead that POST /files exists for the board's drag commit.

### Landed (plat-git, 2026-12-12)

Server-side commits are on githost main at 4d25ae576552f5145dbdfd933c8607ed531bb531: crates/commit, the tree mirror, POST /files and GitHub's PUT/DELETE contents, the engine's `dirs` and `tree-delta` actions, and tests/api/files.ts. plat-retire's old-tree fix landed with them as the fourth commit; without it the upgrade suite failed whenever its v0.2.0 baseline had to be rebuilt, because it built that baseline with a build.ts the release doesn't have.

Gate: the full quick gate on the three approved commits, node 26.15.0, passed 15 of 16 suites; the upgrade suite was then rerun alone on all four commits and passed. design-director and collab-lead are told that the board's drag commit can use POST /files.

Open, for whoever comes next: the in-DO receive (about $6, if pushes ever need to skip the engine); hooks on the preReceive seam in repo.ts.
