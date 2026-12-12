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
