# Plan

*Owned by the program lead. Agents: read this before working; propose changes to the lead, don't edit it.*

## The central decision: where the Worker/Container line falls

**Workers never resolve or search deltas. They stream bytes that already exist.**

- **Pushes are stored as they arrive.** `receive-pack` advertises `no-thin`, so every pushed pack is self-contained given the packs before it. The Worker streams the pack body to R2 (`packs/<repo>/<seq>.pack`) without inflating it, then asks the **engine** (the Container) to index and check it: `.idx`, object list, connectivity of the new ref targets. Only then does the repository's Durable Object update refs, by compare-and-swap, and append to the log.
- **Full clones are streamed by the Worker.** A repository's packs, in push order, concatenated (headers stripped, one new header with the summed count, a new SHA-1 trailer computed while streaming) form a valid pack: `OFS_DELTA` offsets are relative within each segment, and `REF_DELTA` bases are in earlier packs. No inflation, constant memory, any repository size.
- **Incremental fetches aligned to push boundaries are streamed too:** each pack records the ref tips after it landed; if the client `have`s every tip as of push *k*, the Worker streams packs *k+1..n*.
- **Everything else goes to the engine:** fetches that don't align, shallow (`depth`), partial (`filter=blob:none`, `tree:0`), merges for review, and repacking that consolidates a repository's packs so the streaming path stays cheap and duplicate-free. The line moves as repositories grow: repacking is what keeps more fetches on the streaming path.

Git logic is Rust: `crates/wire` (pkt-line, ref advertisement, request parsing, pack header/trailer and streaming SHA-1) builds for `wasm32-unknown-unknown` and runs in the Worker; `crates/engine` is the native Container binary (index-pack, pack generation, merge, repack) on `gix-*`.

**Locally, the Container is a native process.** Containers need Docker in `wrangler dev`, so `acceptance:serve` starts the engine binary on a loopback port, and the Worker reaches it through one `Engine` interface: locally `fetch` to that port, in production the Container binding. The engine reads packs through the Worker's internal endpoints and caches them on disk; it holds no authority.

## Shape of `githost`

```
package.json            pnpm workspace; scripts: acceptance:serve, test, build
apps/gateway/           TS Worker: routing, auth, git smart HTTP, acceptance + agent API, DOs
  Registry DO           (singleton, SQLite) agents, hashed tokens, repos, grants
  Repo DO               (one per repo, SQLite) refs, ref log with agent, packs, reviews, events
apps/web/               Astro 7.4 UI Worker (SSR, React islands), reached via service binding
crates/wire/            Rust -> wasm, used by gateway
crates/engine/          Rust native: the Container
scripts/serve.mjs       builds, starts engine + wrangler dev, prints "ready"
tests/battery/          our stand-in for the owner's battery (real git clients)
```

## What agents get, and how

- **Attribution:** the Repo DO logs every ref update with the authenticated agent, independent of commit metadata. The UI shows "pushed by" beside "authored by".
- **Scoping:** per-repo `reader`/`writer` grants; writers can be limited to ref patterns (e.g. `refs/heads/agents/<name>/*`); protected refs change only by merging a review.
- **Cheap clones:** streamed full clones; `filter` and `depth` via the engine; protocol v2 once v0 is solid; an HTTP API for one file or subtree at a ref.
- **Pulled notifications:** `GET /api/events?after=<cursor>` per agent, across every repo it can read: ref updates, reviews, comments, verdicts. Cursor-based, optional long-poll, no push delivery.
- **Review:** `git push origin HEAD:refs/for/<branch>` (or the API) opens a review; people and permitted agents approve, reject, or comment to redirect; merging is a server-side ref update attributed to the approver; protected branches merge only this way.

## Order

1. **Core to green** (Opus): skeleton, acceptance endpoints, receive-pack and upload-pack v0 through the engine, attribution log, concurrent-push CAS, serve script. Skeleton lands first, then each working step.
2. **Our battery** (Haiku, in parallel): `tests/battery`, real `git` against `acceptance:serve`: the charter's checks plus timing a large repository.
3. **Streaming clones in the Worker** (moving work across the line), then filter, depth, v2.
4. **Review, notifications, ref scoping** in the gateway; **UI** in parallel once the gateway API exists.
5. Accessibility and design pass on the UI.

## Rules for every agent

- Work in your own clone of `githost`; land small commits on `main`; rebase, never force-push. Before pushing, `pnpm install --frozen-lockfile && pnpm acceptance:serve` must still print `ready`, and `tests/battery` must not regress.
- Read current Cloudflare, Astro and gix documentation rather than trusting memory.
- Report to your lead by message: what landed (SHA), what's measured, what's blocked. Keep it short.
- Never deploy, publish, or spend on API keys: those are the owner's calls, through the lead.

## Bounded subrequests (charter, 2c6c7b7)

Every Worker invocation makes a fixed number of subrequests, whatever the repository, history or program size. **Budget: 16 per invocation**, enforced by a counter that wraps every binding (`fetch`, R2, DO stubs, service bindings, the engine) per request and throws past the budget in development and tests. How each path stays bounded:

- **Packs are single R2 objects, and a repository has at most K = 8 live packs.** Segments go. After each push or merge, if the live count exceeds K, a Repo DO alarm asks the engine for a geometric repack: merge the smallest packs until the count is back under K (amortised, as in `git repack --geometric`). The engine streams the result back with a `Content-Length`, and the Worker stores it in one R2 `put` and drops the merged packs in one batched `delete`.
- **Streamed clone:** one DO call (the pack list, with the invariant that no two packs overlap), then at most K R2 `get`s, streamed one after another. If the list is longer than K (a repack is pending) or packs overlap, the clone goes to the engine in one subrequest. Each of those paths is bounded on its own.
- **Push and merge:** the Worker pipes the body to the engine (1). The engine indexes it in staging and streams the accepted pack back with its length. The Worker does one R2 `put` (1) and one DO CAS (1), then the engine commit or discard (1). Nothing is held in Worker memory, and nothing is base64.
- **Engine reads (`/internal/packs/<key>`):** one R2 `get` per request, since a pack is one object. The engine drives a loop of requests, one per pack it lacks, and caches on disk.
- **Cross-repository views** (`/api/repos`, `/api/events`, "Needs you", agent activity): served from one index, the Registry DO, which holds denormalised repo summaries, the open-review index and the event log keyed by repo, filtered by grants in SQL. A Repo DO writes its change to the Registry in the same request that made it (one call). Each view is then one DO call, cursor-paginated with a page cap.
- **Anything else that would grow** runs in the engine, or as bounded pages the client drives.

Known limit: a single R2 `put` caps one pack at 5 GiB. Past that, the engine splits the repack output, and K counts objects of at most 5 GiB each. It stays bounded, but it's a later step.

## Bounded bodies (charter, 54afd9a)

Incoming Worker request bodies are capped by the zone plan (100 MB on Free and Pro). Bodies a DO or Container sends out are capped at 100 MiB by default. The rule: **no body that grows with the repository crosses a Worker, DO or Container boundary. Large bytes move in parts of at most 64 MiB, or go R2 → Worker → client as a stream** (Worker responses to clients aren't capped).

- **Engine outputs** (repacks, merge packs, packs the engine generates for shallow, filtered or non-aligned fetches) go to R2 as multipart uploads, one ≤64 MiB part per Worker request (1 R2 call each), with the engine driving the loop. The Worker then streams the result from R2 to the client with one `get`. The engine never returns a pack in a response body.
- **Pushes** arrive as one request body; git can't split a push. Under the cap they work as now. Over it, production answers 413 before anything is stored. The host then tells the client, in git's own error text, to push in steps; `docs/AGENTS.md` gives the one-liner for that. Bulk imports go out of band: `POST /api/repos/<r>/imports` returns R2 multipart upload URLs, the agent uploads a bundle or pack straight to R2 in parts, and the engine ingests it. Local development enforces the push cap only in strict mode, because the owner's battery pushes 283 MB in one `git push` (see the owner question below).
- The counter's twin: in dev and tests, the Worker checks incoming body size and engine/DO outgoing body size against the caps, and fails past them in strict mode.
