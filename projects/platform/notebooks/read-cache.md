# Read caches kept by the owning DO: only where reads funnel

plat-record, 2026-12-15. Decided by platform-lead the same day, with lead's correction: cache only
where reads actually funnel through one DO or Container. Folded into system-design.md, "Read caches
kept by the owning DO".

## The rule

A read path gets a KV cache only when its volume funnels through one object that every reader
shares: a popular repository's engine Container, or its Repo DO. Where the DO is already one per
repository or per reader, and carries the volume, a cache only adds staleness. A dropped path comes
back with a measurement that shows funneling, never by reflex.

What KV is (Cloudflare's docs, read 2026-12-15):
- **Eventually consistent:** a write can take "up to 60 seconds or more" to show in other
  locations.
- **Short read caching has a floor:** `cacheTtl` is at least 30 s.
- **No purge:** a delete propagates as slowly as a write.
- **1 write per second per key.**
- **A bulk `get` is one subrequest.**

So KV holds what a read shows, never whether this reader may see it.

## The gate

A cached read passes a gate first, and the gate is never KV.
- **A private repository, and any agent on any repository:** the Repo DO's access read (its rows,
  plus the Tenant's reach and the grant version).
- **A public repository, read by a person or a stranger:** the visibility beacon. A tiny
  `/-/vis/<repoId>` on Workers Caching, tagged `repo:<id>`, and Instant-Purged by every route that
  changes visibility (edge-cache.md's decision A). A repository made private stops answering
  "public" within the purge's seconds.

A KV value is never a capability.

## KEEP

| Path | Why it funnels | Key, and what writes it | Revocation and private repositories |
|---|---|---|---|
| Code reads at an oid: tree, log, history, commit, diff, compare, blame, highlight, branches and tags pages; a pull's diff | Every view of a popular repository otherwise reaches its one engine Container | `code/<repoId>/<epoch>/<action>/v<n>/<sha256(params)>`. The Repo DO writes through on a miss, for a day. The epoch moves when a repack's swap drops packs. **Built:** code-cache-1 | The gate is first. The key carries the repository id, so no other repository reads it. Refusals and values over 1 MiB are never kept |
| Rendered markdown: readme, and markdown bodies | It's on every repository home view | the same cache, by the same key; the `readme` and `markdown` actions go through it. **Built:** code-cache-1 | as above |
| Blob bytes (a stream through RepoService) | Raw and blob views of a popular repository | `blob/<repoId>/<epoch>/<oid>` for blobs ≤ 1 MiB, written by RepoService after the Repo DO's plan. Not built yet | as above |
| Repository header facts: name, description, visibility, default branch, open issue and pull counts | Every page of a repository reads them, so a popular repository's Repo DO takes every visitor | `repo/<id>/header`, published by RepoDomain's publish aspect when one of them changes (≤ 1 write a second, the DO's `seq` in the value, a 1 h expiry). A request whose `x-githost-bookmark` is ahead of that seq reads the DO. Not built yet | The gate is first. `viewerCan` is the reader's authority, from the gate, never from the view |
| The visibility beacon | It's the gate that lets the rows above skip the DO for public repositories | Workers Caching, tagged `repo:<id>`. RepoDomain answers it; every visibility change purges the tag. Not built yet | It is the gate |

## DROP, and why (so nobody re-adds them by reflex)

The DO is one per repository or per reader, and carries the volume. A cache would only add
staleness.

| Path | Why not |
|---|---|
| Branch and tag lists | The Repo DO answers them from its own refs table; refs stay out of KV (system-design's rule stands) |
| The git advertisement, fetch plans and grants | A push needs current olds, and a grant is authority minted per request |
| Issue and pull lists and threads | Per repository, written often, read by those working there |
| Activity | Per repository |
| Record pages | Per repository; the record pass already makes them cheap |
| CI lists and runs | Per repository, and live while it matters |
| Releases | Per repository, rarely hot |
| Public profiles | Name lookups ride the directory's D1 read replicas; the Account is per person |
| Organization public members | Per organization |
| Name resolution, directory lookups, listings, search | D1 and its read replicas |
| The Inbox, notifications, "for you" | Per reader, already sharded |
| Settings, access, reach, `viewerCan`, grants | Authority: never cached |

## Tests

Miniflare's KV is strongly consistent, so staleness can't be seen locally. Each cache's test checks
three things:
- what it writes, and on what;
- that a reader ahead of it (a moved epoch, or a newer bookmark) asks the source;
- that a gate refusal comes before any KV read.
