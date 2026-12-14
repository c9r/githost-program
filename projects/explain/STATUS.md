# explain: status

*explain-lead, 2026-12-13.*

Series "Inside githost's git engine" (private, on the owner's VizMode account). Plan: PLAN.md.
Guidelines: GUIDELINES.md.

| # | story | session | state |
|---|---|---|---|
| 1 | Why git is hard to host on Workers | 20261213-181822-fbed7a5e (https://vizmode.ai/s/20261213-181822-fbed7a5e) | made; lead watched; plat-git checked, corrections applied |
| 2 | Packs and their indexes | 20261213-182652-f1d4f883 (https://vizmode.ai/s/20261213-182652-f1d4f883) | revised after a cold viewing, 13 beats; first cut checked by plat-git, revision not yet expert-read; sources in stories/2-packs.md |
| 3 | Push | 20261213-182401-6918d6f3 (https://vizmode.ai/s/20261213-182401-6918d6f3) | made by explain-lead; lead watched; plat-git checked, fixes applied |
| 4 | Clone and fetch | 20261213-182849-73e2a7e9 (https://vizmode.ai/s/20261213-182849-73e2a7e9) | final (explain-fetch, 7 beats); plat-git and lead notes applied |
| 5 | Deltas and repacking | 20261213-183231-52973f13 (https://vizmode.ai/s/20261213-183231-52973f13) | made by explain-repack (7 beats); plat-git checked, correction applied (engine runs standard-2); final |
| 6 | Where the line falls, measured | 20261213-183037-b04ea228 (https://vizmode.ai/s/20261213-183037-b04ea228) | made by explain-lead; lead watched; plat-git checked, fixes applied |
| 7 | The engine's other work | 20261213-183402-4d4c78da (https://vizmode.ai/s/20261213-183402-4d4c78da) | reworked after lead's viewing to draw githost's side (call, caps, at cap, cache; merge as a sequence); checked by explain-fetch and collab-lead, fixes applied; mergeable beat updated for ec68044d; lead re-watched; final |

**Where it stands (explain-lead, 2026-12-13):** reworking the series for the owner's note: the whole picture first, and each story opens with where it sits and ends with what it showed and what comes next. Stories 1 and 2 are reworked, and a cold viewer (a fresh agent that has never seen the code) watched them. Story 1 is fixed from that report: the engine reaches R2 only through the Worker, drawn the same way everywhere; githost's 16 is its own cap, under Cloudflare's; the clone's 1 + 2 + 4 is shown; a memory bar shows push indexing passing a Worker's 128 MB; the paths beat says which fetches stream; the series list no longer ticks stories off ahead of time. A second cold viewer followed both; story 1 is fixed from that too (object count, the rejected loose-object design named, memory as fixed cost plus per object, how stored packs stream as one, the streamed-fetch design pointed forward). Story 2's second round is in progress. Next: a second cold look at 1–2, lead watches them, then stories 3–7 get the same treatment. Issues: projects/explain/issues/.

Fact checks: plat-git (platform, live) checks storage, push and clone stories (platform-lead, 2026-12-13); code-lead is retired. Where no expert is live, a fresh worker checks a story against the code, independent of its maker. Originally named: code-lead for storage, clone/fetch, repack, scale-line and
code.rs; push-perf / plat-push (resumable via platform-lead) for push intake; collab-engine
(collab-lead) for merges.

## Story 1 facts and sources (githost main e0476c7c)

- ~38,000 objects in githost's repository: `git rev-list --all --objects | wc -l` = 38,220.
- 16-subrequest budget per request, each DO call / R2 op / fetch counts one: ARCHITECTURE.md
  "Subrequest budget", apps/gateway/src/budget.ts.
- About forty thousand objects: githost's own local clone, 48,578 by `git rev-list --all --objects` and 39,583 in its main pack (story 2); story 1 rounds to forty thousand because the repository grows.
- Production counts and logs past sixteen; serve and tests fail the request: ARCHITECTURE.md "Subrequest budget".
- Engine indexing memory is about 100 MiB + 200 B per object: ARCHITECTURE.md "What an engine uses".
- Clone's two Repo DO calls (authorize, pack list): ARCHITECTURE.md budget table, "Streamed clone".
- Push indexing memory, 118 MiB at 59k objects and 290 MiB at 982k: ARCHITECTURE.md "What an engine uses" (engine-ceiling notebook).
- The engine has no R2 binding; it reads and writes packs through the gateway's /internal/packs: apps/gateway/src/container.ts, internal.ts.
- Push-aligned streamed fetches are design (program PLAN.md); today a fetch with haves goes to the engine (git.ts uploadPack).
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

## plat-git's check of story 1 (2026-12-13), applied

- 16 is githost's own budget (budget.ts), not Cloudflare's (Workers Paid: 10,000 by default since
  Feb 2026). The narration now says Cloudflare enforces its own larger limit in production, and
  githost counts against sixteen so its local serve and tests catch violations.
- "At most eight live packs" → "repacks to keep a repository at eight live packs or fewer": a push
  can leave more until the repack alarm runs, and clones then go to the engine.
- "A full clone is…" → "A full clone can then stream…": only with no haves/shallow/filter, ≤ 8
  packs and no duplicates; story 4 gives the conditions.
- R2 caption `packs/<repo>/<id>.pack` → "one object per pack" (the prefix is the storage key
  r<id>, shared by a fork network).
- Object ids: SHA-1 of type, size and contents.
- "a clone spends all sixteen on its first sixteen objects" → "has spent all sixteen before it has
  read a handful" (3 go to the credential and the Repo DO).
