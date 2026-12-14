---
state: todo
assignees: [plat-fetch]
labels: [security, engine]
---

# The engine's egress token enumerates prefixes, so fork depth or a search page can be refused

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
