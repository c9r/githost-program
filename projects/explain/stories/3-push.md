# Story 3 · Push

*explain-lead, 2026-12-13. Session 20261213-182401-6918d6f3, https://vizmode.ai/s/20261213-182401-6918d6f3.
First cut checked against githost main 6e96192b (v0.7.10); reworked for progressive disclosure and
re-checked against main 482d3a99 the same day.*

Beats (11): `map` (the series picture, story 2's map shape; where a push sits, what the story
shows, why it matters) · `outline` (the four steps as a checklist, each lit on the picture) ·
`request` (what git sends: commands, flush, one pack; no-thin) · `authorize` (credential, one Repo
DO call returning the live pack list, the R2 key named up front; subrequests 1, 2) · `pipe` (body to
the engine untouched, why, the wire crate; 3) · `tee` (the engine box opens: staging, stream to R2
through the Worker, 64 MiB condition, the engine's R2 calls aren't the push's) · `check` (references
by binary search, never older history, duplicates and tips, the engine's answer; failures) · `cas`
(ref-name and branch checks, CAS + pack row in one transaction, report-status, four subrequests,
events from the outbox) · `race` (two pushes, stale info, the loser's R2 delete, --atomic) · `adopt`
(nobody tells the engine; the list adopts the staged pack; sweep; the disk rebuilds from R2) · `end`
(back on the series picture, the checklist ticked off as the recap says each step, "Next: Clone and
fetch").

## Rework for progressive disclosure (2026-12-13)

- New `map` beat: the same shape and boxes as stories 1 and 2 (client, Worker, Repo Durable
  Object, R2, engine; Worker↔R2 and Worker↔engine double connectors; no engine↔R2 line). The path
  lights as it is said (we and wr2 purple, wr yellow) and stays lit, and a note says what the story
  follows.
- New `outline` beat: a four-step checklist (authorize, pipe, index/store/check, move refs) that
  comes back in `end` and ticks off as the recap says each step.
- The working layout is the map itself. The engine box opens into the EngineDisk drawing (staging,
  live packs with their .idx) in `tee`, where it starts to matter; R2 traffic always flows engine →
  Worker → R2 (the old direct "via Worker" connector from engine to R2 is gone).
- Each step's title says where we are ("Push · 1 Authorize" … "Push · afterwards").
- `request` and `authorize` split (what git sends; what the Worker does first). The R2 key is
  named in `authorize`, on the Worker's caption, and shows again on R2 as the stream lands.
- `check` now builds the engine's answer on screen (example: 22 objects, as the strip draws 22,
  duplicates 0, tip kind) so `cas` can say "the engine answers" over something visible.
- `race` draws the loser's pack (a second staged strip in the engine, a second strip in R2, deleted
  when the Worker deletes it) so "both packs are indexed, stored and checked" has a picture.
- The ref-transaction panel sits top left, beside the Worker → Repo DO path.
- All-duplicate packs: "isn't kept, though its refs can still move" (the old "isn't kept" alone read
  as a refused push).
- EngineDisk: frame height 3.4 → 3.1 (fits above the caption band), `second` prop for the loser's
  staged pack, live label inside the frame.

## Claims and sources (main 482d3a99)

- A push is one POST: command list (old, new, ref), flush, one pack: git's protocol; the engine reads
  it (`read_commands`, crates/engine/src/main.rs:756; `x-githost-parse: 1`, apps/gateway/src/git.ts:366).
- githost advertises no-thin and atomic: git.ts:51-55 (`RECEIVE_CAPS`); ARCHITECTURE.md:195.
- Credential and authorization: the Account DO's verify runs alongside the Repo DO's `access`
  (apps/gateway/src/auth/authorize.ts:443-462; ARCHITECTURE.md:189); for receive-pack the access call
  also returns `pushStart()` (index.ts:204-214, `also: {push: true}`; repo.ts:751, 2902-2909), so the
  live pack list comes in the same answer (git.ts:344-349).
- The Worker names the pack before the engine call: `${repo.key}/${Date.now()}-${crypto.randomUUID()}.pack`
  (git.ts:355); the example key `r7/1797…-5f0c….pack` is story 2's.
- The body goes to the engine untouched, the pack list and key in headers (`x-githost-key`,
  `x-githost-packs`): git.ts:358-382. Why: "Reading it here would put every chunk of the pack through
  JS: git sends large pushes chunked in small pieces, and per-chunk cost dominated" (git.ts:314-316).
- Before reading the pack the engine makes sure it holds every listed live pack and sweeps old
  stages (`ensure_packs`, `sweep_staging`, main.rs:944-945). Not said aloud; story 2 covers the
  disk refill.
- Indexed straight from the request into `<repo>/staging/<key>`, which no fetch reads
  (main.rs:377-382, 967-970); with a declared length and a pack ≤ PART (64 MiB, main.rs:495) the
  bytes are teed to R2 in one put while indexed (main.rs:972-997: `Tee`, `ChannelReader`);
  otherwise the staged file is uploaded during the check (main.rs:1017-1026). "Written once and
  hashed once" is the code's own comment (main.rs:967-968).
- The engine's R2 calls go through the gateway's `/internal/packs` routes, one R2 call per request
  (apps/gateway/src/internal.ts:30-36; ARCHITECTURE.md:103); in production through the
  `EngineEgress` entrypoint, its own invocation with its own budget (container.ts:242-245,
  ceilings.ts:25; ARCHITECTURE.md:256).
- Check: every reference of the new pack looked up in its own .idx, then each live .idx (binary
  search, `lookup`); never older history (main.rs:938-941 doc, 1044-1057); duplicates = the new
  pack's objects found in the live indexes (main.rs:1058-1061); tips resolved with their kind
  (main.rs:1072-1100).
- Failure: the stage is removed and the streamed R2 object deleted (`discard_upload`,
  `delete_object`, main.rs:1197-1219); the Worker answers report-status `unpack <error>`
  (git.ts:451-455). All-duplicate pack: not stored, R2 object deleted (main.rs:1162, 1186-1196); the
  refs still go to the CAS (git.ts:504-514 `pack` undefined, the updates proceed).
- The Worker checks ref names ("funny refname") and that a branch points to a commit (git.ts:537-543).
- One Repo DO call, `push` → `updateNow` (git.ts:651; repo.ts:3115, 3168-3220): every ref compared
  inside one `transactionSync`; a stale `old` is `stale info (fetch first)` (repo.ts:3181); with
  atomic, all or none (repo.ts:3202); the pack row is inserted in the same transaction only if at
  least one update applied (repo.ts:3212-3222).
- Subrequests: Account 1 + Repo 2 + engine 1 = 4, + 1 R2 delete if refused (ARCHITECTURE.md:248).
  Refused pack: `settle` deletes it (git.ts:518-521, 756).
- Events are written in the same transaction and sent by the Repo DO's outbox (repo.ts:440-447), not
  from the Worker request.
- Nobody tells the engine the outcome; a later request's list naming the key adopts the staged pack
  without a download (`ensure_packs` → `adopt_staged`, main.rs:377-415, 592-606); unnamed stages are
  swept after an hour by a later receive (`STAGING_MAX_AGE`, main.rs:417-445, 945); a lost disk
  refills from R2 (`fetch_and_index`, main.rs:477).

## Illustrative, and marked so

- The ids (a1c0…, 7f3e…, 9b2d…) and the engine's answer ("(example)": 22 objects, 0 duplicates)
  are made up; the key is story 2's example key.
- Three live packs in EngineDisk (story 2 draws four); the drawing doesn't count them.

## Left out on purpose

Branch protection (protect.rs), push hooks, overlap lines, provenance trailers, plans and storage
admission, the per-class object cap (`PushTooLarge`), imports over 100 MB, refs/for review pushes,
the DO marking `duplicates >= 1` for packs recorded after the engine's snapshot (`known`; story 5's).
Each is true and a detour from the one idea.
