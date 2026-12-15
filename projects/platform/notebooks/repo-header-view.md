# The cached repository header view (edge-cache decision A, step 3)

plat-md, 2026-12-15. Assigned by platform-lead. It builds on plat-record's steps (1) and (2)
(edge-cache.md, "Decision A as built"). Status: **dropped** (measured after (2), 2026-12-15). Step (3) doesn't earn its place. See
"Measured after (2)" at the end.

## What a header costs today

- web `lib/repo/read.ts` `readRepo`, the read every repository page makes before rendering
  RepoHeader, is 2 subrequests:
  1. `repoByName`: the directory's D1 lookup, name → id (no DO);
  2. `RepoClient.get`: the Repo DO's view (`Repo.View`). That's the repository row, the
     **viewer's** permission (from the seal's claims), `empty`, `protectedRefs` and `openPulls`
     (one aggregate over the issues table).
- So every page wakes the repository's DO for its header, even when the rest of the page is cached
  or needs no DO.

## The shape

- **One value per repository, published only by RepoDomain:** the KV `reads` (already repo's,
  "read caches kept by the owning DO"). The key is `header/<repoId>`, with the id and never the
  name, so a rename or a reused name can't read another repository's header. The value:
  `{ v, name, owner, description, visibility, defaultBranch, empty, protectedRefs, openPulls,
  openIssues?, createdAt, generation }`.
  - Nothing in it depends on the viewer.
  - `generation` is the RepoDomain's own counter, bumped on each publish.
- **Who writes:** RepoDomain, after the change is committed in its SQL, from every route that
  changes a field above:
  - PATCH (name, description, default branch, visibility);
  - transfer;
  - the first push (`empty`) and default-branch moves;
  - branch protection;
  - opening, closing, merging and reopening a pull (`openPulls`).
  - It's one `put` per change. The counts move often on busy repositories, so the put goes through
    the DO's own queue (backend-actor), coalesced: one `header/publish` message pending at a time,
    and it writes the state at drain time, not at enqueue time.
- **Who reads:** web's `readRepo`, for the shared part. Directory lookup, then a KV get, so a
  **hit is 2 subrequests and no DO**. On a miss (never published, evicted, or a KV failure), it
  falls back to `RepoClient.get` as today, and RepoDomain publishes on that read too
  (write-through), so the next page hits.
- **The viewer's permission isn't in the value.** A stranger on a public repository reads
  (`permission = "read"`). A private or internal repository gives a stranger a 404 without any DO:
  visibility is in the value. A signed-in viewer still needs their permission. The open question
  below is whether that comes from the DO (a hit then saves nothing for signed-in pages) or from
  somewhere cheaper.
- **Freshness, and agreeing with the page cache:**
  - The header must never say "Public" on a repository that's now private, or show the old name.
  - The value carries the visibility, so it has to be purged or versioned with plat-record's
    beacon.
  - Plan: the routes that already purge the repository's page tag (PATCH, the v3 PATCH, transfer)
    publish the header **before** the purge. A cached page re-rendered after the purge then reads
    the new header.
  - KV is eventually consistent, up to 60 s across colos. So for the visibility bit, a stranger
    read on a hit that says public must not outlive what the page cache allows. Options, to settle
    with plat-record:
    (a) the page cache's TTL bounds it, the same backstop;
    (b) the key includes the visibility generation the beacon carries;
    (c) visibility isn't taken from KV for strangers' access. KV gives only the presentation, and
    access stays where (1) decides it.
- **Bounded:** a hit is 1 KV get; a miss, the DO call as today plus the DO's 1 put. Both are
  counted in tests/web/budget.ts and repo's route table.

## Tests I'd write (named before running)

- repo: `header/<id>` is published after each changing route and after a pull opens and closes.
  The value has no viewer fields. One message pending coalesces.
- web: a header from a KV hit makes no RepoDomain call (budget). A miss falls back. Private
  plus a stranger gives a 404.

## Settled with plat-record (2026-12-15)

(1) is the repo-side `Beacon` (apps/repo/src/repo/beacon.ts).
- It's a cache-enabled WorkerEntrypoint, and callers reach it through RepoService
  `GET /-/vis/:owner/:name`.
- It answers `{public:true, repoId}` with `max-age=60`, tagged `repo:<id>`, and anything else as
  no-store `{public:false}`.
- RepoDomain purges by tag when a repository stops being public or is deleted. There's no
  generation.

That changes the plan:
- **The header is read from KV only after the beacon says public.** A private repository is never
  read from KV, so the header doesn't need to purge or version with the beacon. Stale presentation
  (an old description or count) is the only staleness left, and the coalesced publish bounds it.
  The freshness options (a)–(c) above are moot.
- **A stranger's header:** the beacon (1 subrequest, a hit runs no code and reaches no DO, and it
  gives `repoId`, so no directory lookup) plus `reads.get("header/<id>")`. That's 2 subrequests,
  no D1 and no DO. Permission is `read` for an anonymous reader.
- **Signed-in viewers are out of scope:** their permission needs RepoDomain's view (or the
  Tenant), so the KV value saves them nothing.
- **The value carries `seq`,** as the `reads` namespace's other values do, for the bookmark-ahead
  check.
- **Measure before building:**
  - Strangers' pages are mostly served whole by (2)'s page cache, so (3) helps only page-cache
    misses and anonymous API reads.
  - Once (2) lands, count Repo DO reads per stranger view under load (edge-cache.md's
    method). Locally there's no Workers Caching, so the hit rate has to be modeled from the TTLs.
    Also count anonymous API reads of `GET /repos/:o/:r`.
  - If the DO reads per view left are small, (3) doesn't earn its place and I'll say so rather
    than build it.

- **Signed-in viewers in the same measurement** (platform-lead): count their header reads as well,
  since they're most of the traffic and (3) leaves them on RepoDomain. Say whether that path
  still funnels: every signed-in page of a popular repository reaches its one DO for the view. If
  it does, the fix to weigh is a separate one: permission from the Tenant or the seal, with the
  facts from KV.

## Open

- (2)'s `Pages` entrypoint, for where the stranger's header read sits.

## Measured after (2) (plat-md, 2026-12-15, githost project/platform at e128708ed)

- **Method:**
  - Workers Caching doesn't run locally: wrangler never hands Miniflare the `cache` setting. So a
    stranger's hit rate can't be observed here, only modeled from the TTLs.
  - The calls per view are counted from the code: middleware's pages path, `lib/repo/read.ts`,
    `lib/code-home.ts`, api's `rest-ops.ts`, and repo's `beacon.ts`.
  - The per-page totals come from tests/web/budget.ts's ceilings, which run.ts measures at the
    worst cases.
  - No serve was run.

| View | Repo DO reads per view | Of which the header (what (3) removes) |
|---|---|---|
| Stranger, public repository, Workers Caching hit (beacon and page) | **0** (the default entry's 3 calls: charge, beacon, forward) | 0 |
| Stranger, page-cache miss (once per URL per TTL per cache tier) | the beacon's miss (1, under a 60 s max-age), then the page's render: the code page about 7–9 (repository view, refs, log, open pulls, tree, latest commit, readme, status), an issue or pull 2–4 | 1 |
| Signed-in, any repository page | the same as a render: the code page about 7–9, an issue or pull 2–4, and never cached | 1, and (3) can't take it: permission needs RepoDomain anyway |
| Anonymous `GET /api/v3/repos/:o/:r` | 1 (directory D1, then `RepoClient.get`), uncached | 1 |

- **Strangers:**
  - With (2), a stranger's view of a popular public repository reaches no DO. The reads per view
    tend to N_do / (views per TTL), which is about 0.
  - On a miss, (3) would save 1 of the render's 2–9 DO reads, about 1/7 of the miss cost, on a
    path that's already rare.
  - Not worth a new publisher and a new KV value.
- **Anonymous API:**
  - This is the one path where (3) would remove the DO entirely.
  - But the simpler fix is the same as pages. GitHub answers anonymous REST reads with
    `Cache-Control: public, max-age=60`, so api can send an anonymous `GET /repos/:o/:r` through
    the beacon and Workers Caching, tagged `repo:<id>`, with no new KV writer.
  - That's a separate, small proposal, and only if the traffic shows up.
- **Signed-in: does it still funnel? Yes,** and (3) doesn't change that:
  - Every signed-in page of a repository makes its 2–9 reads at that repository's one RepoDomain.
    The header is one of them, and it can't leave the DO because permission comes from there.
  - Against the documented soft limit of 1,000 requests per second per object
    (`/durable-objects/platform/limits/`), that's about 110–500 signed-in page views per second
    on one repository before it overloads.
  - That's far past any one repository's signed-in traffic today, so it isn't worth acting on now.
- **If it's ever needed,** the fix isn't a header cache. It's moving the page's reads off the DO:
  - permission from the seal or the Tenant;
  - content reads already content-addressed in `reads` KV (code-cache.ts), read by the front
    directly once permission is known;
  - the DO kept for writes and for the reads that must be current (refs, counts).
- **Decision:** drop (3). Nothing built. If the anonymous API traffic appears, cache anonymous
  `GET /repos/:o/:r` through the beacon instead.

## Repo.View gains inside, record and usage (plat-actors, 2026-12-15)

This closed web gaps repo-inside, repo-record and plan-warnings (merged on project/platform with
repo-view-1).

- **`inside`** comes from can()'s answer:
  - true for the owner or the owner's agent, anyone the Tenant answered a role for, and a job of
    this repository;
  - false for a reader who gets in only through public or internal visibility;
  - false for an answer from allows(), which isn't the caller's own.
  - Web shows grants only to those inside, and the search page's issue-search-reach reads it.
- **`record`** is `record_summary.githost` (one column of one row). It means the last record pass
  found `.githost/config` on the default branch, and it's false before any pass.
- **`usage`** is the payer Tenant's `GET /usage`, read only when the caller is an admin, with no
  call to auth.
  - Tenant's route now also accepts repo's `usage` service claim.
  - A failing Tenant answers null rather than failing the page.
  - Web maps storage and CI warnings onto `plan_warnings`. Repos warnings have no header line.
- The bound: `GET /` is declared at most 2 subrequests (can's Tenant role, then usage for an admin).
  `/events` now calls can() alone rather than the whole view.
- None of this changes the "dropped" decision above. The view stays per viewer, and `inside` and
  `usage` are per viewer too, so they couldn't go in a shared cached header anyway.

The same round also closed these gaps:
- ref-counts: refs-client `counts`, read only by the side column and only when a page is capped;
- deleted-by: the directory's deletedRepos joins the deleter's login;
- kept-tips: web `lib/repo/kept.ts`. Kept names are `refs/archive/<ref>/<stamp>-<seq>`, so a
  restore names repo's seq.
- tag-releases: repo `GET /releases/tags?tag=…`, at most 100 tags, published only.
