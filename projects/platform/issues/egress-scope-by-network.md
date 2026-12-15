---
state: done
assignees: [plat-fetch]
labels: [security, engine]
---

# The engine's egress token enumerates prefixes, so fork depth or a search page can be refused

(The design section below was superseded: see the last note, which grants per prefix instead of scoping by network.)

The engine's egress token (apps/gateway/src/engine-auth.ts, from engine-holds-internal-secret) lists every storage prefix the call may read. The list is capped at 256 so the header stays small. A call past the cap now fails loudly with EgressTooWide (e917fa33), but it still fails. A fork 257 levels deep is refused, and so is a commit-search page whose repositories' fork ancestries add up past the cap, and the user can do nothing about it. The cap exists only because the token enumerates. The fix is a scope whose size doesn't grow with depth or page size.

Done when: no call the gateway allows is refused because of how many forks or repositories it reads. A token's size is bounded by the API's own page limits, not by fork depth. /internal still refuses everything outside the call's repository and its networks. Each /internal call makes a small, fixed number of subrequests.

## Design (plat-fetch, 2026-12-14)

**What bounds the reads.** A call reads three kinds of storage:
- its own repository's: packs under its key, search segments under `search/<key>/`, imports under `<key>/`;
- packs its fork network shares: a fork lists its ancestors' packs, and adopting or merging reads a fork's packs;
- for search, the segments and packs of the repositories on the page.

The unit forks share storage by is the network. Its ledger (the Repo DO named `@network/<id>`, forks/store.ts) already records every shared pack and its holders (`pack_holders (key, repo)`), written by `borrowPacks` at fork time.

**Token claims.**
- `w`: own key. Write, and read.
- `n`: the networks the call reads. For a single repository that's its own network, if any, so the size is constant.
- `k`: other repositories' keys, read directly; used only for search's segments.

For search, `n` and `k` hold at most one entry per repository on the page. A page is at most 100 (per_page), and code search allows at most 5 `repo:` qualifiers. The cap becomes 2 × the API's page limit, which no request the API accepts can reach. The fork-depth multiplier is gone.

**The check in /internal.**
- A read whose prefix is `w` or in `k` is allowed with no call, as now.
- Otherwise, the read names which of the token's networks it's for, in an `x-githost-network` header. The engine passes on what the gateway told it per repository. The gateway checks that the network is in `n`, then asks that network's ledger whether the prefix is a member: one DO call.
- Positive answers are cached in the isolate, because a repository never leaves a network: its key stays a member while any of its packs are held. Negative answers aren't cached, so a repository that has just joined isn't refused.
- So a foreign-prefix read costs at most one DO call, and a repeat costs none. EngineEgress's ceiling grows by one.

**Membership.** The ledger gets a `members (repo)` table, written by `borrowPacks` for the source and the holder. That's the call fork creation already makes, so fork creation gains no subrequest. The migration backfills it from `SELECT DISTINCT repo FROM pack_holders`, so existing networks need no other backfill. `pack_holders` alone isn't enough: a fork's packs pushed after the fork aren't borrowed by anyone, but adopting from that fork must read them.

**What the gateway must pass.** A repository's network is Repo DO meta, already in the DO call each engine call makes first (fetchState, push state, code reads, the fork snapshot). That call returns it, and the caller hands it to `engineFetch` as `x-githost-network`. `engineFetch` moves it into the token's `n` and strips the header before sending. Search passes each repository's network per entry in its body (`repos[].network`), and the engine sends it back on that repository's pack reads.

**Why not the alternatives.**
- *Raising the cap:* it doesn't remove the limit, and the header grows with depth. A 1,000-deep fork is about 13 KB on every call back to /internal.
- *A per-call prefix-to-network directory lookup for every read:* a D1 table keyed by prefix would also work, but it needs writing and backfilling. The ledger is already the authority on what a network shares and is already written at fork time.
- *Encoding the network in pack keys:* packs written before a repository's first fork carry no network, so it would mean rewriting or renaming stored keys.

**Cost and risk.**
- One DO call per first foreign-prefix read per isolate, from EngineEgress, which is bounded and fixed.
- One small ledger migration.
- The engine passes through one header it is told. Its value only selects which of the token's networks to check, and the ledger answers authoritatively, so a lying engine gains nothing.
- Not urgent before a deploy: until this lands, the EgressTooWide refusal is explicit and logged.

## Notes

- 2026-12-14, plat-fetch: opened at platform-lead's request after e917fa33. platform-lead wants no limit to deny what's allowed, even when it says so. The design above is my recommendation. I'll implement it when platform-lead confirms or it's next.
- 2026-12-14, plat-fetch: **platform-lead's invariant check, and a change of design.**
  - **Does a repository ever leave its network? No.** The `network` meta is set once, at a repository's first fork (`forkSnapshot`) or at `initFork`, and nothing changes or clears it.
    - **Deleting a repository** (a parent included) wipes its storage with `deleteAll`, meta and all. Its key stays in the ledger only for the packs others still hold. Keys are `r<id>`, and the registry's id is AUTOINCREMENT, so a key is never reused and no later repository can own a dead prefix. A fork goes on reading the packs it lists.
    - **Detaching** doesn't exist.
    - **Renames and transfers** answer 422 for now. When they're added, storage keys are ids, so they move neither bytes nor networks.
    - **Restoring an export** treats `network` as identity meta (export.ts IDENTITY_META), so an import can't claim a network.
    - **A visibility change** doesn't touch the network.
  - **But visibility is where the network scope is wrong.** The network is the wrong unit of authority. With it, a call for a public parent could read a private fork's own packs, which are in the same network. A compromised engine could then copy them into the parent's prefix, where readers see them. The prefix list it would replace allows only the prefixes the call names. Narrowing it with a holder check ("does the acting repository list this pack?") would mean one Repo DO call per foreign pack read, DO names threaded through every call site, and a cache whose staleness needs arguing.
  - **New design: one grant per prefix.** The token stays small and fixed: `{v: 2, w, id: random nonce, exp}`, signed. For each prefix the call may read, the gateway computes a grant, HMAC(egress key, `id|prefix`) truncated to 16 bytes, and hands the engine the whole map (`x-githost-egress-grants: prefix:grant,…`). The engine already receives that many pack keys from the gateway, so the size there is no new cost.
  - On each read back to /internal, the engine sends the token plus the one grant for that key's prefix (`x-githost-grant`). /internal checks the token, then the grant against the token's nonce and the requested prefix, with no call.
  - **The result:** the scope is exactly the prefixes the call names, as before. Nothing caps the count, so depth and page size don't matter. Every request back to /internal is O(1) in size, adds no subrequest and no cache, and depends on no membership invariant. A grant is good only with the token it was minted for, so grants can't be replayed across calls. Writes stay limited to `w`.
- 2026-12-14, plat-fetch: **built** on githost branch `plat-fetch/egress-network`, as b74d2904. The token is `{v: 2, w, id, exp}`, with one grant per other prefix.
  - **Where grants travel:** a JSON body's `egress_grants` where the call names its packs in the body (code, search, adopt, merge, log). Otherwise, on git calls, a header (`x-githost-egress-grants`) beside `x-githost-packs`.
  - **The engine** keeps the grants per request (Cfg `grants`, from the header and then the body) and sends `x-githost-grant` on its reads of packs and segments (`internal_get`).
  - **/internal** reads a prefix that is `w`, or one the request's grant verifies for. Writes are `w` only.
  - **Header bounds, for platform-lead:** Cloudflare allows 128 KB of request headers in total. On git calls, the existing `x-githost-packs` (about 55 bytes a key) binds before the grants (about 32 bytes each), at roughly 2,300 live packs. Prefixes can't exceed live packs, and repack keeps unfrozen packs at or below 8, so only frozen packs (each over half R_max) add up. 2,300 means a repository of terabytes. So that bound is left alone. Moving git calls' packs into a body preamble would also cost receive its streamed-length path.
  - **Depth past 256:** tested at the token and /internal level. 1,000 prefixes give a token the same size as none, with grants that verify only for their own prefix and call. /internal refuses without a grant, with another prefix's grant, and on writes. An end-to-end fork chain past 256 can't be built locally: repack merges a fork's borrowed packs into its own prefix, so real chains collapse to about 9 prefixes unless the packs are frozen.
- 2026-12-14, plat-fetch: **done, on githost main as f3b36a14** (the grants) **and a19396cf.** a19396cf holds the ARCHITECTURE paragraph with the packs header's bound. It also carries a one-line test-helper fix: the `Cfg` that main's new reclaim tests construct gained `grants` after the rebase. I folded that into the commit by amending, so its message doesn't mention it.
  - **Checked:** the api parts for every engine read path (core, accounts, code, search, forks, ci, releases, acceptance, fetch), 134/134 before the rebase. After the rebase: the engine's unit tests (137 passed), cargo check, and tsc. Also the token tests, 6/6.
  - **Effect:** no call is refused for the number of prefixes it reads. EgressTooWide and the 256 cap are gone.
