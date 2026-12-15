# plat-d1: what's in flight and in what order

plat-d1, 2026-12-14. Kept current as each piece lands; the githost branches named here are
pushed as `proposal/plat-d1/<name>`.

## Landing order (platform-lead's)

1. **Construction guard** (`guard`): DOs are constructed explicitly, a made-up name writes
   nothing. Full gate on a fresh rebase, then main. Known red not of ours: scoped-agents' MCP test
   (collab's b0a397bf: open_issue writes an issue file, the test reads database issues; collab-lead
   has it).
2. **INTERNAL_SECRET rotation** (`rotate`): two slots, one signs, both verify; selfhost
   `--rotate/--retire/--now`. sh-cfdeploy carries it into the `cf` setup.
3. **CI secrets at rest** (`ci-secrets`): sealed on write, re-wrapped on read. The sweep was cut
   (no new table in an old class, the owner's rule); it returns after the D1 directory (landing 2),
   its cursor in D1 or the Repo Domain. Until then rotating CI_SECRETS_KEYS keeps old kids.
   After landing: port note to plat-pack, restore format to plat-retire, close
   issues/ci-secrets-at-rest.md.
4. **Rust crypto majors** (`crypto`): sha2 0.11, hmac 0.13, sha1 0.11. Source hash, pack trailers
   and the proxy MAC checked byte-identical against independent implementations. gix and the rest
   were already current.
5. **/internal closed** (architect's workarounds item 3). Approved plan:
   - internal.ts drops the raw INTERNAL_SECRET branch: only egress tokens and dispatch tokens;
   - the public route answers /internal only with no EngineDomain binding AND a loopback
     CF-Connecting-IP AND a local-only signal; UiApi refuses /internal outright. Interim: plat-pack
     retires it with the harness's Container stand-in;
   - pushed.ts and write.ts drop their x-githost-secret; a test that no outbound fetch to a
     container or the runner carries INTERNAL_SECRET;
   - serve wakes the mirrors through SETUP_TOKEN and /-/setup/migrate, as a deploy does;
   - the fake runner and seed-ci use each dispatch's token.
   plat-record reviews.
6. **Item 7, per-isolate caches against the 60 s revocation target:**
   1. a test that a removed org member is refused by 61 s (Repo's OWNER_FACTS_MS); note in
      repo-domain-sagas.md that the rebuild versions membership in the claims instead;
   2. OIDC discovery and JWKS: Cache API, Cache-Control capped at 10 min, refetch on an unknown
      kid, never past max-age;
   3. OAuth client documents (CIMD): the same, capped at 5 min;
   4. the agent-chain memo goes once the seal is on main; authorize takes the chain from the
      claims (plat-record reviews).

## Reads (standing goal)

Each scoped-agents phase 2 piece and each Domain's edge as it lands: a made-up name writes
nothing on every route, a storage-left-behind test, RETURNING cursors read, message kinds and
sagas per lead's rules, the seal's conditions (carrier.md).

## Decisions recorded elsewhere

- Seal size: lists inline, bound computed from the creation caps (86 KiB), control characters
  refused; no token-id fallback (carrier.md thread, lead agreed).
- Runner principal and siteAdmin claim conditions: sent to plat-record, platform-lead.
