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

Current: none (design only); gate: n/a; next: staff after N1 and V2.
