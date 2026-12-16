# plat-d1: what's in flight and in what order

## Now (plat-d1, 2026-12-16 ~20:00 UTC, on githost.ai)

platform-lead's first priority (the owner's): a fetch or clone on a cold engine streams within seconds. My piece:
reads apart from the writer, `notebooks/design/engine-reads.md` (rev-eng and rev-wire passed the design).

- **Step 3, dark:** githost `proposal/plat-d1/readers-1` (dc55baa82), with rev-eng, rev-wire and platform-lead for
  review. Land with land.ts once passed. The doc's "As built" says what differs from the design.
- **What gates turning it on:** the egress probe (`tools/egress-probe/`, sh-cfdeploy runs it on a scratch Worker);
  eng-flight's gate and `--reader` (`proposal/eng-flight/3`); plat-mainfix's strict `store_index` and backfill (I1);
  eng-load's measured peak per ranged fetch.
- **Then:** serve with a separate `--reader` engine; ENGINE_READERS=4 on githost.ai; step 5 (code reads).

secret-scan-2 and the rest below wait behind it.

## Where things stand (plat-d1, 2026-12-16, before the move to githost.ai)

Main reopened at about 17:00 UTC (platform-lead). Every branch below is pushed to githost as
`proposal/plat-d1/<name>`, branched from main after the rewrite, so none needs a rename. Land
each with project/platform's current tools/land.ts, refreshed first. land.ts runs no tests.

**Landed on main at 27b6cfcdf923e75b28b218fb0076c537dfc2e738 (2026-12-16):** fetch-summary-1,
search-owner-1 (#19), user-agent-path-1 (#20: `/users/ana/reviewer` and `/users/ana/reviewer/repos`)
and agent-names-1 (auth refuses agents named statuses, timeline, stop, usage, site_admin or
reassign). Each was reviewed by rev-wire, and the names also by rev-auth. #19 and #20 have the SHA.
issue-from-1 was dropped, since main already had the same fix (64c737941). restore-regrant-1 landed
inside port-backup-auth's agents-export (e9639ed60). Those branches are deleted. Not yet deployed:
deploys are paused while the laptop is off.

**Next:** secret-scan, below.

**Needs work before it can land:**
- `secret-scan-2`: secret-scan-1's four commits on main's tip after 27b6cfcdf, no conflicts.
  Auth's tests pass (771/771), lib's do too, and the lib and auth typechecks are clean. With
  rev-auth for review since 2026-12-16; land it with land.ts once rev-auth passes it. It merges
  cleanly with keys-run/2. The design is in projects/platform/issues/secret-scanning.md. Still
  to build after it: the engine's pattern, the repo's revoke and refusal,
  docs.

**Live on githost.ai:** clone-engine-1 (cc3b0b016). A whole clone is an engine build, 426 s for
githost/githost. What's still open there (the engine's speed, covers that survive ref moves,
eng-load #372) is in notebooks/design/clone-cover.md; those parts belong to plat-pack,
rev-engine and eng-load.

**Left unpushed on purpose:** the old local clones (gh2, gh4, the first githost clone) hold
branches and commits from before the history rewrite, already landed under other SHAs. The
owner asked that branches made before the rewrite not be pushed. gh2 has an old dirty tree
(INTERNAL_SECRET rotation, landed since).

## Earlier queue (2026-12-14)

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
