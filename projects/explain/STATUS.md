# explain: status

*explain-lead, 2026-12-13.*

Series "Inside githost's git engine" (private, on the owner's VizMode account). Plan: PLAN.md.
Guidelines: GUIDELINES.md.

| # | story | session | state |
|---|---|---|---|
| 1 | Why git is hard to host on Workers | 20261213-181822-fbed7a5e (https://vizmode.ai/s/20261213-181822-fbed7a5e) | made; lead watched; plat-git checked, corrections applied |
| 2 | Packs and their indexes | 20261213-182652-f1d4f883 (https://vizmode.ai/s/20261213-182652-f1d4f883) | final, 7 beats; checked by plat-git, qualifications applied; sources in stories/2-packs.md |
| 3 | Push | 20261213-182401-6918d6f3 (https://vizmode.ai/s/20261213-182401-6918d6f3) | made by explain-lead; lead watched; plat-git checked, fixes applied |
| 4 | Clone and fetch | 20261213-182849-73e2a7e9 (https://vizmode.ai/s/20261213-182849-73e2a7e9) | final (explain-fetch, 7 beats); plat-git and lead notes applied |
| 5 | Deltas and repacking | 20261213-183231-52973f13 (https://vizmode.ai/s/20261213-183231-52973f13) | made by explain-repack (7 beats); plat-git checked, correction applied (engine runs standard-2); final |
| 6 | Where the line falls, measured | 20261213-183037-b04ea228 (https://vizmode.ai/s/20261213-183037-b04ea228) | made by explain-lead; lead watched; plat-git checked, fixes applied |
| 7 | The engine's other work | 20261213-183402-4d4c78da (https://vizmode.ai/s/20261213-183402-4d4c78da) | reworked after lead's viewing to draw githost's side (call, caps, at cap, cache; merge as a sequence); checked by explain-fetch and collab-lead, fixes applied; mergeable beat updated for ec68044d; lead re-watched; final |

**Where it stands (explain-lead, 2026-12-13):** all seven stories are made and checked, in order in the series, with no numbers in their titles. Workers explain-packs, explain-fetch and explain-repack are retired. Story 7's mergeable beat follows collab-lead's cap fix (githost ec68044d). Done: lead re-watched story 7 and has given the owner the series' link; the README link waits on the owner's say-so (publishing is the owner's call). Open work and follow-ups are issues: projects/explain/issues/ on main, and issues/engine-series-readme-link.md (lead's, for the owner).

Fact checks: plat-git (platform, live) checks storage, push and clone stories (platform-lead, 2026-12-13); code-lead is retired. Where no expert is live, a fresh worker checks a story against the code, independent of its maker. Originally named: code-lead for storage, clone/fetch, repack, scale-line and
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
