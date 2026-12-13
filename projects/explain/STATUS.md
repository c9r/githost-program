# explain: status

*explain-lead, 2026-12-13.*

Series "Inside githost's git engine" (private, on the owner's VizMode account). Plan: PLAN.md.
Guidelines: GUIDELINES.md.

| # | story | session | state |
|---|---|---|---|
| 1 | Why git is hard to host on Workers | 20261213-181822-fbed7a5e (https://vizmode.ai/s/20261213-181822-fbed7a5e) | made; awaiting expert check (code-lead) and lead's viewing |
| 2–7 | see PLAN.md | | not started |

Experts (platform-lead, 2026-12-13): code-lead for storage, clone/fetch, repack, scale-line and
code.rs; push-perf / plat-push (resumable via platform-lead) for push intake; collab-engine
(collab-lead) for merges.

## Story 1 facts and sources (githost main e0476c7c)

- ~38,000 objects in githost's repository: `git rev-list --all --objects | wc -l` = 38,220.
- 16-subrequest budget per request, each DO call / R2 op / fetch counts one: ARCHITECTURE.md
  "Subrequest budget", apps/gateway/src/budget.ts.
- gitworker failed on one request per object: NOTES.md.
- Local dev doesn't enforce the limit, production does: CHARTER.md.
- At most 8 live packs, one R2 object each: packstore.ts MAX_STREAM_PACKS, ARCHITECTURE.md
  "Pack storage", "Repack".
- Streamed clone = Account 1 + Repo 2 + ≤ 8 R2 gets (7 with 4 packs, 11 max): ARCHITECTURE.md
  per-path table.
- Worker reads packs in 1 MiB slices, memory flat: packstore.ts readPack.
- Engine: Rust on gix, Container, disk cache rebuildable from R2: main.rs header comment,
  ARCHITECTURE.md "Engine interface".
- Engine reaches R2 through the gateway's /internal/packs routes: ARCHITECTURE.md routes.
- Refs move by CAS in the Repo DO, which holds refs, packs, ref_log: ARCHITECTURE.md "Repo".
