# Repository search ranked across every Tenant (plat-retire, 2026-12-15)

The gap `search-ranking`: main ranked `/search/repositories` by FTS5 relevance (`bm25`) over one
`repos_fts` covering every public repository, plus what the searcher could read, and offered
`sort=updated`. The port matches words per Tenant and orders by tier (exact name, prefix, holds
the words, description only), because "scores from different Tenants wouldn't compare"
(plat-fetch, search-ranking-1). This page is the design for closing it. Nothing is built yet.

## What already exists, and what's missing

- **The store is designed and its schema is fixed:** registry-design.md "Facts: off the shared
  database" (architect), and design/directory.md. There are F fact stores, the D1s `facts` and
  `facts_<i>`, and a tenant's store is `tenant mod F` (F = 1 today). Each holds
  `repo_facts` (public repositories only: name, description, default branch, pushed_at, guarded
  by `state_v` and `vis_seq`), with `repos_fts` (FTS5 over name and description) and
  `repo_recency` kept by triggers. The writer `packages/directory/src/facts.ts` exists.
- **Nothing writes the stores yet.** No code in apps/repo calls the facts writer, so the stores
  are empty on every instance.
- **The read across stores is sketched, not designed:** a fan-out tree of B = 8 calls per
  invocation that "merges the top results by score on the way up". **That merge is the
  unsolved part.** bm25's IDF and average lengths are each store's own, so the same repository
  would score differently in different stores, and a merge by local score is not main's order.

## The shape

### Writes: each Tenant's alarm, from its repositories' events

- The Tenant already ingests `repo/created`, `repo/renamed`, `repo/visibility`, `repo/facts` and
  `repo/deleted` from each Repo's stream. Its alarm writes the changed public facts to
  `factStore(tenant)` in one coalesced `writeFacts` batch: one subrequest a run, whatever
  changed. Every row is guarded by `state_v` and `vis_seq`, so a retry or a late batch can't move
  a row back. A repository made private keeps its row with `public = 0` and no text (facts.ts
  does that already).
- A store is derived. The Tenant's rebuild re-sends its rows in bounded pieces, driven one request
  at a time, which is the backfill registry-design.md names.
- **Write rate** is registry-design.md's arithmetic: about 1,200 fact changes a second at several
  million public users, in coalesced batches. F is about storage (around 10M repositories a
  store), not write rate.

### Reads: one round, a bounded tree, exact global scoring at the root

A query is answered in one round. Each leaf returns its candidates and its term statistics
together. The root scores every candidate with global statistics, so the order is the order one
index over every store would give.

1. **The leaf (one fact store, one D1 batch, one subrequest),** for the query's terms t₁…tₙ:
   - its corpus stats: the number of public rows N, and the total tokens per column (kept in a
     one-row `fts_stats` table that the writer maintains with the facts);
   - each term's document frequency, from an `fts5vocab` table (`repos_fts_v`, type `row`):
     `SELECT term, doc FROM repos_fts_v WHERE term IN (…)`, one indexed lookup a term;
   - **candidates, as main walked them:** among the newest W = 5,000 matches by rowid
     (DIRECTORY_WALK, main's bound per query), the top K by local `bm25`, with their text. K is
     the page's end (offset + limit), at most 1,000 (GitHub's cap). `walked = W` marks the answer
     incomplete, as main did;
   - each candidate's term frequencies per column, from an `fts5vocab` table of type `instance`
     restricted to the terms and the K candidates (indexed by term), and its column lengths,
     which the writer stores in `repo_facts` (name_len, desc_len);
   - its count of matches, capped at 1,001.
2. **The tree.** The root calls at most B = 8 children through a service binding. A child that
   covers more than 8 stores splits again. Each invocation makes at most 8 subrequests, and
   depth is ⌈log₈ F⌉. A child passes its stores' stats up summed, and its candidates unscored
   but trimmed to K by local rank. The trim is the one approximation, discussed below.
3. **The root** sums N, column lengths and document frequencies over every store. It scores
   each candidate with BM25 (k1 = 1.2, b = 0.75, FTS5's own constants, over name and description
   as main's unweighted `bm25()` did) from the global statistics and the candidate's own term
   frequencies, then takes the page. It's the same formula FTS5 runs, fed the statistics of one
   index over everything.
4. **What the searcher reads that isn't public** comes from the merged reads that exist now
   (`/reads/search` over the viewer's home and sources, bounded at 4). Those rows come back with
   their text and are scored at the root with the same global statistics: a private repository's
   terms count against the public corpus, which is the only one large enough to give stable IDF.
   A repository found in both is taken once, by id.
5. **Exact name first**, as GitHub and today's tier do: a repository whose name equals the query
   ranks above every BM25 score. The other tiers give way to BM25.
6. **`sort=updated`:** each leaf returns the newest K matches by `pushed_at`, among the newest W
   matches by rowid as main did, and the root merges them by `(pushed_at, id)`. No statistics are
   needed.

### Bounds

| Invocation | Subrequests | Grows with |
|---|---|---|
| web's search page (or api's `/search/repositories`) | 2: the facts tree's root, and `/reads/search` | nothing |
| a tree node | ≤ 8 children, or ≤ 8 fact stores at a leaf node | nothing; depth grows as log₈ F |
| a leaf store | 1 D1 batch, about 5 statements | nothing; W bounds the rows read |
| `/reads/search` | 4, as now | nothing |

Rows moved per query: at most K ≤ 1,000 candidates from each store reach its parent, trimmed
back to K at each node, so a node handles at most 8 × 1,000 rows of short text (a few hundred
KB). Every page needs K = offset + limit, so deep pages cost more but stop at 1,000, as GitHub's
do.

Per the charter, no single invocation's subrequests grow with anything. The total number of
invocations a query fans into grows with F. That's the tree registry-design.md set out and
architect accepted, and each invocation is its own request with its own fixed budget.

### Sharding as tenants grow

- F starts at 1, and the tree is a single leaf: one D1 batch, exact BM25 (global equals local).
- Past about 10M public repositories a store, add stores. `tenant mod F` moves some tenants, and
  the runbook (registry-design.md "Changing F") declares `facts_<i>`, rebuilds the moved tenants
  from their Tenants in bounded pieces, and deletes their old rows. Reads during the move may
  miss or double a moved tenant's rows. The root takes a repository once by id, and a miss is
  marked `incomplete_results`.
- Query load spreads over all F stores, since every query reads every store. If one store's read
  rate binds before storage does, D1 read replicas (`withSession`) serve the leaf's batch, since
  search needs no read-your-writes.

## The approximation, and why it's acceptable

A store trims its candidates to the top K by its **local** bm25 before the root rescores them
globally. A repository that would be in the global top K but isn't in its own store's local top
K is lost. That happens only when local IDF orders a store's matches differently from global IDF
near the K boundary. Tenants spread over stores by `tenant mod F`, so each large store is close
to a random sample of the corpus and its IDF close to the global one. It is the trade every
sharded search engine makes in its query-then-fetch mode. The one-pass alternative
(Elasticsearch's DFS) is a second round asking every store for statistics first: it doubles the
tree's calls on every query, for an order that differs only at the boundary. I'd take the one
round. At F = 1 there's no approximation at all.

## Open points

- **For plat-fetch:**
  - whether `/reads/search` should hand its rows' text back for rescoring, or return its own
    term statistics (it reads Tenants' directories, not fact stores);
  - and whether the facts tree belongs in repo's service scope beside the merged reads (my
    guess) or in api.
- **Who wires the writer:** the Tenant's alarm in apps/repo (plat-git's area). I can write it,
  with plat-git reviewing.
- **`fts5vocab` on D1:** it's a standard FTS5 module. I'll confirm D1 allows creating it before
  relying on it. If it doesn't, the writer keeps per-term document counts in a table of its own,
  which costs more writes.

## Building it, in order, after platform-lead's go

1. The writer: the Tenant's alarm writes its facts to `factStore(tenant)`, with `fts_stats` and
   the column lengths, and the rebuild.
2. The leaf query and the tree in repo's service scope, with the global rescoring and its tests
   (a two-store world where local and global IDF disagree).
3. web and rest read it; the gap closes.
