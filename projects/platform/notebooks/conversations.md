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
