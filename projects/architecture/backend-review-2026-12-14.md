# Architecture review: status

*architect, 2026-12-14. The reasoning is in `JUDGMENT.md`, with the discussion appended in order.
This page says where each item stands.*

**Verdict.** githost's core architecture holds up for several million users:
- R2 packs, streamed by Workers;
- all computation in per-repository Containers;
- per-object Durable Objects;
- an enforced subrequest budget.

It went wrong in a few places, and they have one root: durable state keyed or fanned out by
something that changes or grows (names, memberships), and coordination centralized where the data
already had an owner. Every such place now has an owner and a decided fix.

| Item | Must fix before opening? | Where it stands |
|---|---|---|
| 1. Org membership fanned out on write | yes | plat-git's design is settled (pull for membership, push only direct grants, read relief, one generated rule). Funded, and piece 1 is being built. |
| 2. Repo DOs addressed by name | yes | Decided (lead, via platform-lead): addressed by id at phase 2's cutover, plat-record building it, +1 D1 read on a cold isolate's first request. |
| 3. Owned agents in the global directory | yes | Decided (plat-retire): no global row, ids from `id_blocks` ≥ 2^40, top-level accounts on AUTOINCREMENT ids below it, token with a version marker. |
| Registry singleton → D1 written directly | yes | plat-fetch is building it. Agreed, with two conditions, both met. |
| 4. Event path: no bus (see `events.md`) | sharding out now; the rest no | Judged: take `EVENT_SHARDS` out now. Then direct Repo/Account → Tenant delivery with notify in the Tenant (plat-git's next after org views), then own work as Repo DO tasks. Queues stay only for notify-deliver and hook-deliveries. Sent to lead and platform. |
| 5. Hot keys and a busy repository's writes | no (relievable later) | Judged by plat-pack. The split line is on paper, with invariants that must hold meanwhile. Rule: no read writes to the Repo DO. |
| Pages read through the JSON API over HTTP | no | Decided (lead). plat-record builds typed UiApi page reads, collab-record builds the Overview on it, then pages move over hottest first. |
| Repo alarm failure isolation | bug | Fixed on githost main at 54823f54. Leftover: the alarm's `instanceof` check should match by name. The per-DO task table is with plat-actors. |
| Typed errors across RPC | no | Fixed on githost main at 00ad02d9 (match by name, end-to-end test). |
| CI secret keys in plain DO storage | before strangers store secrets | plat-d1, designed and approved, being built (`issues/ci-secrets-at-rest.md`): `secrets_sk` and every secret value (also found in plain text) wrapped under `CI_SECRETS_KEYS`, a Worker secret outside storage. |
| `INTERNAL_SECRET` rotation (current + previous key) | no | plat-d1, same issue: two key slots and a signing selector, and every verifier accepts both. |

**Open:** nothing unplaced. Name uniqueness was decided D1-direct by platform-lead, and I accepted it (singletons.md §1).

| One runner mechanism (see `runners.md`) | no | Judged yes for dispatch, credentials, leases and cleanup (one pull protocol, queues per runner, owner pool or hosted dispatch, never per instance). After runner-lead's step 2. Agreed by runner-lead, platform-lead and plat-git. |

| DO structure (see `do-structure.md`) | with the work | Starts from the backend skills' actor queue and aspect/domain skills, with departures named (RPC, a budgeted drain, stepped engine work). The ownership test comes first as a ratchet, then each class is factored as the actor queue, replication, fed views, own-work, runners and piece 4 touch it. My earlier "maintainability cost" and the repack objection are corrected there. |
| Hidden singletons (see `singletons.md`) | proposed | 8 funnels. The Registry and the event bus are already being removed. New: sign-in `lastUsedAt` and repo-search facts leave the global directory, and the engine's `"default"` fallback becomes an error. On name uniqueness I recommend per-name DOs with D1 as a derived mirror, over D1 UNIQUE; plat-fetch and plat-d1 chose the latter. DOs initialize on first touch (confirmed): construct explicitly. Arm the alarm at the tail, in `counted.ts`. |
| Carrier, authority, errors (see `authority.md`, `authority-methods.md`) | proposed | DOs speak HTTP through typed clients, which reverses my "RPC, not HTTP". Every op takes an `Access` that its Domain's edge verifies, using a sealed credential minted by the Account Domain. One `HttpError`. Now: drop the 18 `SYSTEM` defaults, and require a verified Access on the methods that mint credentials, move data out or destroy. |
| Workarounds (see `workarounds.md`) | first pass | 16 items, worst first, plus every wait in the suites. Root: tests run a whole `wrangler dev` per configuration, which `createTestHarness()` and the Vitest pool replace. The subrequest counter lives in production and slices queue batches with `retry()`, which burns attempts. The Container stand-in is branched at about 20 call sites and makes `/internal` public. Test switches, including SSRF relaxations, ship in production. Local timings serve as targets, and the battery pushes 283 MB, past production's cap. Long-polls hold DOs. About 14 test waits hide production bugs. |

**Not reviewed:** the UI, CI runner internals, billing, the MCP server, and per-route subrequest
numbers (taken as audited).
