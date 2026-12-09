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
