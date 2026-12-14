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

**Where it stands (explain-lead, 2026-12-13):** every story is reworked for the owner's note: each opens on the shared system picture (client, Worker, Repo DO, R2, engine; the engine reaches R2 only through the Worker; the Repo DO calls the engine itself for repacks), goes from the whole to the parts, and ends with a recap and the next story. Each story was watched by a cold viewer (a fresh agent with no code) and fixed from that; experts checked 2 (plat-git) and 6 (plat-record). Lead watched story 1 (nothing to add) and has 2, 4 and 6 to watch. Story 5 follows platform's settled garbage-collection design. Next: one cold viewing of the whole series in order, for contradictions between stories, then lead watches 3, 5 and 7. Issues: projects/explain/issues/.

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

## Story 1 in the consistency pass (2026-12-13, against githost main a1fd06d1)

- `b1`: new line for the engine's lifecycle (series-facts point 1): each repository gets its own
  engine, a container its Engine DO (named here, so story 6 can use it) starts on the first call
  and stops after two idle minutes; its disk is only a cache, refilled from R2 when it wakes.
  Sources: budget.ts `engineFetch`, container.ts:43, plans-config.ts:172-176 (`ENGINE_IDLE_MS`,
  default 2 minutes), crates/engine/Dockerfile:15 ("disposable … refills from R2"). The line before
  drops "the engine can rebuild its whole disk from it" so the disk is said once.
- `packs`: the streamed-clone count is a teaser now ("a few fixed calls, then one R2 read per pack;
  seven of the sixteen here"); the meter goes 0 → 3 → 7 without naming each call, and the beat's
  last line says "Clone and fetch counts every call and shows how". Story 4 owns the count.
- Series list (`series`): checked against the series order; titles and the narration's summaries
  match the seven stories. No change.

## Third whole-series viewing, fixes (story 1)

- `inside`: "then two hundred bytes for each: a hundred and twenty at sixty thousand objects" didn't
  fit its own formula (100 + 200 B × 60k = 112). Now "then about two hundred bytes for each: about
  a hundred and twenty measured at sixty thousand objects, three hundred at a million", matching
  the bar's measured 118 at 59k. Filmed.
- `series`: the checklist's highlight stays on story 2 throughout; it marks "next", and reads so.
  No change. No beat in story 1 says "the last story" or "the next story".
