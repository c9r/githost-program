# The battery on serve:system

Owner: sys-battery. githost's battery (`tests/battery`, the large repository included) and
`tests/system/*.test.ts`, run against `pnpm serve:system` at a project/platform tip. The switch from
the gateway waits on this page going green at a tip SHA.

## Green at project/platform 1e28dc457 (2026-12-15)

The goal's run: the battery with real flows, `BATTERY_STRICT=1` and the large repository, and then
`pnpm test:system`, both on `pnpm serve:system` at project/platform **1e28dc457** (plat-d1's
imports-expiry-1 merged):
- battery (final4): **58 pass, 0 fail**;
- tests/system (sys12): **22 pass, 0 fail**.

The import took 144.4 s at a load of 85, more than twice a seal's 60 s life, and still committed,
which is what imports-expiry-1 fixed. The other timings were taken at load 62–65 and are not for
comparing: 220 pushes at 1,250 ms each, and the clone after them at 630 ms (v2) and 892 ms (v0).

## How a run is made

From githost's root, on the tip, or on the tip plus named proposals, as each run below says:

```sh
# Real flows, as the system will run at the switch: no /acceptance.
BATTERY_FLOWS=real BATTERY_SERVE_SCRIPT=serve:system node tests/battery/run.ts --serve
# The /acceptance interface, the default, which main keeps until the switch.
BATTERY_SKIP_LARGE=1 node tests/battery/run.ts --serve
pnpm test:system      # one file at a time; each file starts its own serve
```

`BATTERY_SKIP_LARGE=1` skips the large repository. The large phase needs the imports API, because
the 273 MiB repository is over the 100 MB request cap (main removed STRICT in 7f5120bcd: the cap
always applies). Generating the repository takes about 32 min, so point `BATTERY_CACHE` at the
program's shared `cache/battery-cache`, where `owner-v1.git` is already generated (272.9 MiB pack,
59,469 objects). The large phase takes the program-wide lock `refs/locks/battery-large` on the
githost remote. Run nothing in parallel with it, and only in your build wave.

## Scoreboard

### Current

| Run | Tree | Mode | Battery | Large | tests/system |
| --- | ---- | ---- | ------- | ----- | ------------ |
| **final4** | **project/platform 1e28dc457** (plat-d1's imports-expiry-1) | real flows, STRICT | **58 pass, 0 fail** | **import of 273 MiB: 5 parts, 144.4 s (load 85); clone, fsck and commit pass** | **22/22 (sys12), same tip** |
| final3 | project/platform 760799564 (plat-retire's verify-key fix) | real flows, STRICT | 55 pass, 3 fail (the import's complete: the seal expired, below) | **import failed**: complete answered 401 claims-expired after 79.6 s | cache.test 4/4 on /ada/kiosk (sys-battery/8, on 50a831e70) |
| final2 | project/platform 486eaa97c (plat-pack /76, /77) | real flows, STRICT | 56 pass, 2 fail (the owner's activity reads get a 429, below) | **import of 273 MiB: 5 parts, 27.3 s, 10.0 MB/s (load 46); clone, fsck and commit pass** | cache.test 4/4 (sys-battery/7, merged 9b3a6f901, on the README's blob page) |
| final1 | project/platform 5e608d021 (imports-api-1 in) | real flows, STRICT | 50 pass, 8 fail (two engine races, below) | **import of 273 MiB: 5 parts, 17.6 s, 15.5 MB/s (load 50); clone, fsck and commit pass** | 18/18 at 19590cfe2 |
| real5 | project/platform f2fafce23 + proposal/sys-battery/6 | real flows | **53 pass, 0 fail** | not run: imports not on the system yet | — |
| m1 | project/platform 71d8b4781 + /6 | /acceptance on the gateway | **53 pass, 0 fail** | skipped | — |
| r8 | project/platform cfa4c0f61 | /acceptance on the system | 48 pass, 3 fail (all import) | single push skipped (over the cap) | — |

### Open

| What | Owner | State |
| ---- | ----- | ----- |
| The large clone isn't timed on project/platform: main's timed import clone (fcab01d67) hasn't been merged here yet | arrives with main's next merge | — |
| A check that an agent whose person has no grant is refused, with `limited_by` naming the person | sys-battery | after plat-git's repo-access-limits-1 lands |

### Fixed on the way (owner, in order)

- RepoService's `no RepoService in ctx.exports`: every repo create was a 503 (plat-git).
- Git's 429 for credentialed clones: probes drained the same per-IP bucket (plat-d1, plat-md).
- Pushes over about 60 s failed at commit with "the seal has expired" (plat-d1, long-push-1).
- An over-size push was a 500 after 10 min with no log line. Now it's a 413, and every 5xx is logged (plat-d1, push-cap-1).
- Concurrent pushes to different branches were refused by a repack mid-push (plat-pack/43, and /77 for a push across any number of repacks).
- The import's complete outlived its seal and answered 401 claims-expired: the caller is now checked once, at finish, as for a long push (plat-d1, imports-expiry-1).
- cache.test moved to the repository's front page once plat-web/41 ported it (sys-battery/8).
- An owner's API read after many agents' pushes behind one address got a 429: api and mcp charged a credential check to the anonymous address key (plat-retire, caller-verify-charge-1).
- A repository was left refusing every push after a repack, with a pack index it couldn't open: a pack that two cache keys named was retired (plat-pack/76).
- test:system's concurrent serves raced on web's build (plat-md's lock, and `--test-concurrency=1`).
- start.test's Miniflare didn't migrate its D1s (plat-md, migrateSystem).
- mcp.test expected the old agent login (plat-record).
- CI dispatch posted to an undeclared engine route (plat-pack/44).

## Real flows: how the battery sets the host up

`BATTERY_FLOWS=real`, with no `/acceptance` anywhere:
- A mock IdP and `ADMIN_CLAIM` claim the first administrator (`tests/signin/claim.ts`).
- The administrator makes the repository owner, and a person of its own for each agent.
- Each person makes their agent.
- The owner makes private repositories and grants each writer or reader twice: the agent's person, who gets an invitation and accepts it, and the agent.
- Attribution comes from `GET /api/v3/repos/<o>/<r>/activity?direction=asc`, paged by Link.

**Why one person per agent:** an agent never exceeds the people above it. Its role in a repository
is the lowest over itself and each account in its chain (design/tenant.md, "Who reaches a
repository").
- The first try had every agent made by the owner, so the reader could push and the outsider could clone: an owner's agent acts with the owner's access.
- The second try put them all under one person with no grant, and no agent could reach anything.

## Push throughput: system against gateway

A 40 MB incompressible push, back to back:
- 131 s on the system against 33 s on the gateway, at high load;
- 58 s against 19.7 s at a load of 73–175.

Per-hop timing showed every Worker hop moving at the same pace, and the limit sitting at the first
Worker's ingress. plat-d1 traced the cause: workerd moves a body in 4 KiB chunks, and on its one
thread each chunk waits at every JS hop when the machine is loaded. The system has about four such
hops, the gateway one. At a load around 60 the system pushes in 9.6–9.9 s (7.2–7.7 MB/s), close to
the gateway. So it's local only, and there's no slow code path. The battery now prints the 1-minute
load average next to each timing, and timings get compared only at similar load.

Timings in real5 (load about 180): 220 sequential pushes at 1,201 ms each, and a clone after them
in 510 ms (protocol v2) and 434 ms (protocol v0).

## Run log (newest first)

- **final4 / sys12:** 1e28dc457: battery 58/0 (real flows, STRICT, large), then test:system 22/22. The goal's run.
- **sys11:** 6c734f453 (sys-battery/8): test:system 22/22.
- **final3:** 760799564, real flows, STRICT, large: 55/3, all three from the import's complete getting a 401 (seal expired). many pushes passed: 220 pushes at 779 ms each, and the 1,500-branch log read in pages.
- **final2:** 486eaa97c, real flows, STRICT, large: 56/2. plat-pack's races are gone: 220 pushes at 663 ms each and clones in 322/365 ms (v2/v0), all at load 41, with lanes passing. The import took 27.3 s and its clone 104 s. The two failures are api's shed (above).
- **cache1:** tests/system/cache.test.ts alone on 5e608d021: 4/4 on the README's blob page. The first try, on `/ada/kiosk`, got 404 with `x-githost-pending: /[owner]/[repo]`: that page isn't ported yet.
- **real5:** f2fafce23 + /6, real flows, no large: 53/0. The run hung at exit, because the mock IdP's server was never closed. Fixed in /6.
- **real4:** the previous tip + /6 with one person per agent: 53/0.
- **real3:** agents under one person with no grant: the writer's clone was "not found", which led to the chain-cap model.
- **real2:** agents made by the owner: the reader could push and the outsider could clone. The /activity reads hit 429s, because the owner's agents shared the owner's bucket.
- **real1:** the claim code was too short (the instance needs ≥ 32 characters), and the early request still went to /acceptance. Both are battery bugs, fixed.
- **r8:** cfa4c0f61 on /acceptance: 48/3, all 3 in the import.
- **r7:** ce6ff9e9a, STRICT: 46/5. Lanes were refused mid-push by a repack (since fixed); import.
- **r6:** 89bf55600: 48/8. The large push failed with a 500 after 622 s (fixed: 413 and longer pushes); import 404; one log row missing.
- **r1–r5:** 3/24, then 36/46, then cut short by restarts. A restart wipes `$TMPDIR`, and the default battery cache with it, which is why the cache now lives in the shared cache folder.

## Noise, not failures

- `git: error: couldn't create cache file '/var/folders/…/xcrun_db-…'`: macOS's git shim can't write outside the sandbox. Harmless.
- `spawn git ENOENT` after a failed clone: the clone's directory was never made, so it's a cascade.
