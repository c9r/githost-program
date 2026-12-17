# The engine port (apps/engine): where it stands

plat-pack, 2026-12-14 (updated 2026-12-15). Design: design/repo-packs.md. The contract is apps/engine/src/engine.ts.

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
- **Merged (/29):** the deletion saga's packs step. After a 15-minute grace counted from the purge, the repository's R2 prefix is deleted a page per step (list, then delete), under a job grant.
- **Proposed (/32, which replaces /30): RepoService `POST /code/:action`.**
  - apps/repo/src/code/: the surfaces' (api, mcp, web) code reads. The Repo DO requires read, resolves refs by name (the gateway's resolveRef and headRef), fills in Repo state and calls the engine under a code grant over its live packs.
  - Commits get pushedBy null, and provenance from their trailers only, until push records land.
  - `codeClient` (`@githost/repo/code-client`) implements packs.ts's CodeClient.
  - The Domain engine port is real: `code<T>(granted, action, params)`. `codeGrant(context, forId, "code" | "push")` mints the grant; merge/compute and MergePath use it (push for the merge).
- **Proposed (/33, on /32): EngineService `POST /packs/put`, and the port's `putPack`.** It is for packs the Repo DO builds itself (plat-actors' POST /commits): a push grant, the key under its write prefix, create-only (409 on an existing key).
- **Proposed (/34, on /32): archives on /code.** EngineDomain has the Container build the archive into tmp/, then streams it back; an expired object is rebuilt once with force; `head` answers the size alone.

## Decisions
- **Grant purposes on EngineService:**
  - concat and tmp take `fetch`;
  - delete and list take `job`, with `write` equal to the repository. Collection is repo's background work. No other purpose may delete.
- **concat uses crates/wire's PackConcat (wasm), not Workers' DigestStream.** The owner wants git operations in Rust where possible, and the code exists. scripts/build.ts stages wire.wasm into apps/engine/build.
- **tmp deletes the fetch pack before closing its stream.** Deleting after the close let the reader finish first: the test saw the object still there.
- **JSON code reads go through the Repo DO; streams don't.** The DO calls the engine for a JSON action (2 subrequests in RepoService) and plans a stream, whose bytes RepoService pipes from EngineDomain (3). One path for every JSON action, and bytes never cross a Domain.
- **An archive is read back by EngineDomain, not RepoService.** EngineDomain binds R2 already, so the build, the head, the get and a forced rebuild cost RepoService one call.
- **Repo never writes R2 itself** (put, not a bucket binding). The goal makes the engine packs' single writer, so plat-actors' commit packs go through EngineService put.
- **The Domain client picks EngineDomain by the grant's `sub.repo`, read unverified.** It only picks the object. The Domain verifies the grant and refuses one for another repository (403 grant-repo), so a misaddressed grant never reaches another repository's Container.

## Testing
apps/engine/test/engine-domain.test.ts covers EngineDomain and the clients.
- It builds the engine Worker with cf in local mode and runs it in Miniflare beside the native engine. The native engine reaches EngineEgress over a direct socket, as the serve will wire it.
- A small Worker (test/worker/client-worker.ts, bundled by esbuild) binds the engine as repo does and calls through the clients in workerd.
- git index-pack checks every pack the test gets back.

## Next
- the import routes (EngineService);
- RunnerDomain;
- the search route;
- the Repo reclaim port, with kept_tips as roots;
- the pack jobs, next (platform-lead's order): /jobs, /adopt and /import, reports by queue, and the Repo reclaim port;
- EngineService delete takes only `.pack` keys. If anything else ever lands under `packs/<repo>/`, the purge would stall on a 403, so relax it then;
- the serve.
