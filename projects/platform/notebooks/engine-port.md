# The engine port (apps/engine): where it stands

plat-pack, 2026-12-14 (updated the same evening). Design: design/repo-packs.md. The contract is apps/engine/src/engine.ts.

## Landed or proposed
- **Merged:**
  - pack grants verified (grants.ts);
  - the engine's own egress credentials (egress-auth.ts);
  - the native framed head (crates/engine);
  - EngineDomain with its Container lifecycle, EngineEgress, sizing and the stand-in at ENGINE_URL (/24).
- **Merged (/25):**
  - EngineService's concat, tmp, delete and list (service.ts);
  - the typed clients (engine-client.ts, `@githost/engine/client`), which plat-d1 has wired into repo's git path;
  - EngineDomain refuses a grant for another repository.
- **On githost main (22e8568fa):** `tree-commits`, each file-list row's last commit in one bounded walk. Asked for by pr-type; the gateway serves it at /api/repos/:repo/tree/commits.
- **Proposed in /27:** the deletion saga's part 5. After a 15-minute grace, the repository's R2 prefix is deleted a page per step (list, then delete), under a job grant. When the restore window lands, the grace counts from the purge, not the delete.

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
- the Domain engine port's `code` (still a 503 stub): whoever ports its first caller wires it;
- EngineService delete takes only `.pack` keys. If anything else ever lands under `packs/<repo>/`, the purge would stall on a 403, so relax it then;
- the serve.
