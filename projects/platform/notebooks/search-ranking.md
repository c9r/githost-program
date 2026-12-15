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
   - its count of matches, capped at 1,001;
   - the same narrowing as `/reads/search` (owner, pushed range, `in:`), taken from
     search-ranking-1's directory-narrow.ts wire form, so both sides filter alike.

   The leaf doesn't compute term frequencies. The root tokenizes every candidate's text, public
   and private, to get tf and column lengths (plat-fetch's suggestion, which drops the
   per-candidate `fts5vocab instance` query). That means the root's tokenizer must match the
   stores' FTS5 tokenizer exactly: the migration pins `unicode61 remove_diacritics 2`, and a test
   compares the root's tokens against FTS5's own for a fixed set of names.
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
   (`/reads/sources` over the viewer's home and up to 16 sources, MAX_SOURCES, in children of
   at most 4, the rest reported `omitted`). Those rows come back with their text and are scored
   at the root with the same global statistics. Private rows never add to df: the public corpus
   is the only one large enough to give stable IDF, and counting private rows would leak a
   little of what they contain. That side pages by tier order and by cursor, not by bm25 or
   offset, so the root asks for one page of up to 100, rescores it, and sets
   `incomplete_results` when a cursor comes back. Readers rarely have more private matches than
   that. Public repositories in the reader's own Tenants come back on both sides, so rows are
   taken once, by id.
5. **Exact name first**, as GitHub and today's tier do: a repository whose name equals the query
   ranks above every BM25 score. The other tiers give way to BM25.
6. **`sort=updated`:** each leaf returns the newest K matches by `pushed_at`, among the newest W
   matches by rowid as main did, and the root merges them by `(pushed_at, id)`. No statistics are
   needed.

### Bounds

| Invocation | Subrequests | Grows with |
|---|---|---|
| web's search page (or api's `/search/repositories`) | 1: `/reads/search` | nothing |
| `/reads/search` with `rank=bm25` | 2: the facts tree's root, and `/reads/sources` | nothing |
| a tree node | ≤ 8 children, or ≤ 8 fact stores at a leaf node | nothing; depth grows as log₈ F |
| a leaf store | 1 D1 batch, about 4 statements | nothing; W bounds the rows read |
| `/reads/sources` | ≤ 4 children, as now | nothing |

**Where it lives** (settled with plat-fetch): in repo's service scope. repo already declares the
`facts` D1 binding (apps/repo/resources.ts) and is its only writer, while GitHub's shapes stay in
web and api. `/reads/search` is the entry point. It takes `rank=bm25` at first, so the tier
order stays the fallback until the stores are backfilled, and becomes the default after that.

Rows moved per query: at most K ≤ 1,000 candidates from each store reach its parent, trimmed
back to K at each node, so a node handles at most 8 × 1,000 rows of short text (a few hundred
KB). Every page needs K = offset + limit, so deep pages cost more but stop at 1,000, as GitHub's
do.

Per the charter, no single invocation's subrequests grow with anything. The total number of
invocations a query fans into grows with F. That's the tree registry-design.md set out and
architect accepted, and each invocation is its own request with its own fixed budget.

### Sharding as tenants grow

- F starts at 1, and the tree is a single leaf: one D1 batch, exact BM25 (global equals local).
- **A Tenant records its store, and keeps it** (decided 2026-12-15, after platform-lead's
  question; this replaces registry-design.md's `tenant mod F` for facts). The store is chosen
  when the Tenant first writes facts: the store currently taking new tenants, a config value.
  Adding a store means declaring `facts_<i>` and pointing new tenants at it. No tenant moves,
  nothing is rebuilt, and reads are never incomplete because of it. Reads don't care where a
  tenant lives, since every query reads every store. The writer is the only thing that needs
  the mapping, and the Tenant holds it.
- **mod F would buy nothing.** Its one advantage is that anyone can compute a tenant's store
  without asking, but nothing here needs to, because the Tenant is the only writer. Its cost is
  a rebuild of about 1/F of everything, and incomplete reads during the move, each time F grows.
- **When an old store fills anyway** (its tenants keep growing after it stops taking new ones),
  move individual tenants. Rebuild one Tenant's rows into a newer store in bounded pieces,
  switch its recorded store, then delete its old rows. A repository in both stores is taken
  once by id, and one tenant's move doesn't touch anyone else. This is the same rebuild the
  backfill uses, scoped to one tenant.
- Query load spreads over all F stores, since every query reads every store. If one store's read
  rate binds before storage does, D1 read replicas (`withSession`) serve the leaf's batch, since
  search needs no read-your-writes.
- **Nothing in the read assumes F stays small.** A tree node is given a range of store
  indexes, not a list. It splits that range into at most 8 children, and a child's range of
  ≤ 8 is a leaf node. Each invocation's subrequests, rows (8 × K) and memory stay fixed. What
  grows with F is latency (depth ⌈log₈ F⌉: 2 levels to 64 stores, 3 to 512) and the total
  number of invocations a query uses (about F × 8/7). Store size is a D1 limit to raise, not a
  design input. The one place F shows up is bindings: each `facts_<i>` is a D1 binding on repo,
  so before F gets into the hundreds, check Cloudflare's per-Worker binding limit. Past it, a
  leaf Worker holds a slice of the bindings and the tree's lower levels call that Worker.
  Nothing above the leaf changes.

## The approximation, and why it's acceptable

A store trims its candidates to the top K by its **local** bm25 before the root rescores them
globally. A repository that would be in the global top K but isn't in its own store's local top
K is lost. That happens only when local IDF orders a store's matches differently from global IDF
near the K boundary. Tenants are spread over stores by when they were created, so each large store is close
to a random sample of the corpus and its IDF close to the global one. It is the trade every
sharded search engine makes in its query-then-fetch mode. The one-pass alternative
(Elasticsearch's DFS) is a second round asking every store for statistics first: it doubles the
tree's calls on every query, for an order that differs only at the boundary. I'd take the one
round. At F = 1 there's no approximation at all.

## Open points

- **Why nothing writes the stores** (plat-fetch): facts.ts landed with the directory write
  modules for the port. The gateway's Tenant had its own path (`fillFacts`, tenant migration
  0005-facts), and the ported Tenant in apps/repo never got that aspect. Nothing known blocks it.
- **Who wires the writer:** the Tenant's alarm in apps/repo (plat-git's area). I can write it,
  with plat-git reviewing.
- **search-ranking-1** (plat-fetch's qualifiers and capped count) is a proposal, not yet merged.
  This builds on it.
- **`fts5vocab` on D1:** it's a standard FTS5 module. I'll confirm D1 allows creating it before
  relying on it. If it doesn't, the writer keeps per-term document counts in a table of its own,
  which costs more writes.

## Building it, in order, after platform-lead's go

1. The writer: the Tenant's alarm writes its facts to `factStore(tenant)`, with `fts_stats` and
   the pinned tokenizer, and the rebuild.
2. The leaf query and the tree in repo's service scope, with the global rescoring and its tests
   (a two-store world where local and global IDF disagree).
3. web and rest read it; the gap closes.

## Step 1, the writer: as built (plat-retire, 2026-12-15)

On `proposal/plat-retire/facts-writer-1`, for plat-git's review. What it does and why:

- **An outbox, not a write per event.** Ingest's deliver loop marks a repository in the Tenant's `facts_out` on each event that changes what search shows (repo/created, renamed, visibility, facts, deleted, removed). A mark holds the highest version seen: epoch × 2³² + seq, so a transfer, which restarts the stream's seq under a new epoch, still orders after what came before. It is also the row's `state_v` and `vis_seq` in D1, which is what keeps `indexFacts` from going backward.
- **One message, coalesced.** `facts/write` is queued 2 s after the first mark. It sends a page of 100 to the store (index and forget batches: ≤ 2 subrequests) and clears only the marks whose version is still the one it wrote. A full page, or a running backfill, queues the next at once.
- **The store is recorded at the first write** (`facts_state.store`, only 0 = `env.facts` today), and that first write starts a backfill over every repository the Tenant already holds, 200 marks a page. A Tenant that existed before the writer therefore fills its rows without a migration step.
- **Priority below background.** The first version queued `facts/write` at background and broke six tenant-domain tests: those tests drain an alarm with all scheduled times set to 0, and the extra message took a slot of the Tenant's alarm budget (4). Search freshness isn't worth delaying the work it follows, so it runs at BACKGROUND + 1.
- **What isn't in yet:** the tokenizer pin, `fts_stats` and the rebuild (the rest of step 1).

## Step 1, the rest: as built (plat-retire, 2026-12-15)

On `proposal/plat-retire/facts-ranking-1`, stacked on the writer.

- **The index holds public rows only.** `repos_fts` reads its content through a view (`public_repos`), so its document frequencies and `fts_stats` count public repositories only, and a private name never shapes anyone's score. The view keeps FTS5's `rebuild` and `integrity-check` meaningful, which a partial index over the table itself would break. Updates go through one trigger with an ordered delete-then-insert: two triggers on the same event have no defined order, and an insert before its delete would clobber the docsize row.
- **Totals from per-row counts, not from FTS5's internals.** The notebook's leaf needs per-column token totals. FTS5 keeps them in its averages record, but reading `repos_fts_data` relies on an internal format, and D1 doesn't document shadow-table reads. Instead each row carries `name_tokens` and `description_tokens`, which the writer computes, and triggers sum them into `fts_stats`. fts5vocab is documented on D1, so document frequencies come from `repos_fts_v`.
- **The tokenizer is generated, not reimplemented.** `packages/directory/src/tokens.ts` uses range tables read back from SQLite, one codepoint at a time (`scripts/tokens-table.ts`: 411 token ranges, 627 fold runs). `test/tokens.test.ts` checks every codepoint from 0 to 10FFFF against FTS5 (about 12 s). JavaScript's own Unicode properties would drift: FTS5's tables are from an older Unicode version, and `toLowerCase` differs on İ.
- **Existing rows** get their counts in migration 0002 from FTS5's `instance` vocabulary, grouped once through a scratch table, so a store never shows zero counts for rows it already held.

## Step 2, the leaf and the tree: as built (plat-retire, 2026-12-15)

On `proposal/plat-retire/search-leaf-1`.

- **`@githost/directory/rank`** is pure but for the leaf's one batch: `leafSearch` (one store), `combine` (a tree node), `rank` (the root). The root's BM25 is FTS5's formula: per phrase IDF `log((N − n + 0.5)/(n + 0.5))`, floored at 1e-6; tf summed over the columns the phrase may match; and length normalization over all columns, against the corpus average. The test holds it equal (1e-9) to FTS5's own `bm25()` over one store holding everything, including when two stores' local IDFs disagree. With one store, global equals local, so the order is FTS5's exactly.
- **Column filters need per-column df.** FTS5 counts a column-filtered phrase's hits in that column only, so `in:name` and `in:description` read `repos_fts_c` (fts5vocab `col`, migration 0003). The `row` vocab would have been off for those queries.
- **The exact name** follows the Tenant tiers' rule (the lowercased name equals the query's words), so both sides agree on what's exact.
- **The tree** is `POST /rank/search` in repo's service scope, on repo's anonymous `rank` seal, since stores hold public rows only. A node takes a store range: ≤ 8 stores, one batch each, else ≤ 8 children over `ports.self`. A failed store or child is left out and the answer marked incomplete. The split is untested until a second store binding exists.
- **Step 3** calls `searchFacts` (the root) from `/reads/search` with `rank=bm25`, merges the reader's private rows, and rescores them with the same statistics.

## Step 3, the reads and the page: as built (plat-retire, 2026-12-15)

Merged with `search-rank-1`.

- **`/reads/search?rank=bm25[&sort=updated]`** makes one RankClient call, in parallel with the reader's own merged page (at most 100 non-public matches). It scores both sides with the tree's summed statistics. Where a row is on both sides, the reader's entry wins. Pages are offsets (`r<n>`). The total is the facts' count plus the reader's non-public matches, capped. The route is bounded at 5 subrequests.
- **Rows carry their entry.** Facts 0004 adds `entry`: owner, parent, updated, last push, refs and open pulls. It's kept only while the row is public, like the description, so a ranked row renders with no further read. Tenant-facts 0002 restarts the backfill to fill it in.
- **The restart needs a wake.** Restarting a backfill from SQL queued nothing, so an idle Tenant never wrote its entries (plat-git's must-fix). `FactsOps.resume` now queues the write from `TenantDomain.initContext` when a store is set and a backfill is pending. A test migrates a Tenant that had already written and lets it wake with no event; its rows get their entries.
- **web**'s search sends `rank=bm25`, and `sort:updated` in the query maps to `sort=updated`. The `search-ranking` gap is closed.
