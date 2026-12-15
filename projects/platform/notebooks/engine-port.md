# The engine port (apps/engine): where it stands

plat-pack, 2026-12-14. Design: design/repo-packs.md. The contract is apps/engine/src/engine.ts.

## Landed or proposed
- **Merged:**
  - pack grants verified (grants.ts);
  - the engine's own egress credentials (egress-auth.ts);
  - the native framed head (crates/engine);
  - EngineDomain with its Container lifecycle, EngineEgress, sizing and the stand-in at ENGINE_URL (/24).
- **Proposed in /25:**
  - EngineService's concat, tmp, delete and list (service.ts);
  - the typed clients (engine-client.ts, `@githost/engine/client`);
  - EngineDomain refuses a grant for another repository.

## Decisions
- **Grant purposes on EngineService:**
  - concat and tmp take `fetch`;
  - delete and list take `job`, with `write` equal to the repository. Collection is repo's background work. No other purpose may delete.
- **concat uses crates/wire's PackConcat (wasm), not Workers' DigestStream.** The owner wants git operations in Rust where possible, and the code exists. scripts/build.ts stages wire.wasm into apps/engine/build.
- **tmp deletes the fetch pack before closing its stream.** Deleting after the close let the reader finish first: the test saw the object still there.
- **The Domain client picks EngineDomain by the grant's `sub.repo`, read unverified.** It only picks the object. The Domain verifies the grant and refuses one for another repository (403 grant-repo), so a misaddressed grant never reaches another repository's Container.

## Testing
apps/engine/test/engine-domain.test.ts covers EngineDomain and the clients.
- It builds the engine Worker with cf in local mode and runs it in Miniflare beside the native engine. The native engine reaches EngineEgress over a direct socket, as the serve will wire it.
- A small Worker (test/worker/client-worker.ts, bundled by esbuild) binds the engine as repo does and calls through the clients in workerd.
- git index-pack checks every pack the test gets back.

## Next
- the import routes (EngineService), and /jobs, /adopt and /import (EngineDomain);
- pack-job reports by Workers Queue;
- RunnerDomain;
- the search route;
- the Repo reclaim port, with kept_tips as roots;
- the serve.
