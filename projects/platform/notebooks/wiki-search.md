# Searching wikis by what their pages say (githost/program#442)

wiki-platform, 2026-12-19. A design, for access-set and platform-head to read before anything is built.
wiki-pages builds the pages and MCP's `search` on the read below. Today a wiki is searched through code
search (on main at a1a4d61380): one repository at a time, words as typed, no allowance for how long a
page is or how rare a word is.

## What it's for

Someone remembers that a page says something and not which page. They search one wiki, or every wiki they
can read, and get pages in the order a person would want them: the page about it before the long log that
mentions it. "deploying" finds "deploy".

## The shape

**1. Each wiki's own object keeps the full index of its pages.** Two tables in the wiki's Repo object: a
row for each page (its file, blob, title and text), and an FTS5 index of title and
text, `porter unicode61 remove_diacritics 2`, so word forms match. It's derived from git and can be thrown
away and rebuilt, so a backup leaves it out.

It's kept as commit search's index is (search/commits-ops.ts), a step at a time on the object's queue:

- Anything that moves the default branch (a save, a push, a rename, a delete, a force push) asks for a
  step, in the same transaction, ten seconds on, so a burst asks once.
- A step lists the files at the tip (one engine call, at most 10,000 files, the wiki's own limit) and
  compares blob ids with its rows. Rows whose file is gone or changed leave the table and the index in one
  transaction, **before** any new text is read. So old words, and anything a result would quote, go first,
  even if the reading then fails.
- It then reads at most 50 changed pages and 4 MiB (one engine call), writes them, and asks for the next
  step if any are left. The work left is the difference between the tip and the rows, so there's no list
  to keep, and a step that fails starts again from what's there. 500 pages are 10 steps.
- The read says `incomplete` until the rows match the tip.

**2. A search across wikis reads two places, as repository search does** (search-ranking.md):

- **Public repositories' pages:** rows in the fact stores (D1), written by each wiki's object from the same
  steps, with the first 16,000 characters of text. They're searched by the ranked tree that exists, and
  scored by the same BM25 over summed statistics.
- **What else the reader can see:** the same rows in each owner's Tenant, beside its issues' text, read
  through `/reads/sources`, where the Tenant already ranks for the reader it verified.

`repo:`, `user:`, `org:`, `in:title` and `in:body` narrow both. `repo:` alone goes straight to
the wiki's object.

## Who may read

- **One wiki:** its object asks its repository before it answers anything, as it does now. Nothing new.
- **Across wikis:** the stores say which pages match, never who may see them. Before a result, a quote or a
  count leaves, the repositories of the candidates are asked through `/reads/readable`, which asks each
  owner's Tenant on the reader's seal. One answer covers at most 100 repositories and 6 subrequests.
- **So there's no count from the stores.** A count of matches would include pages the reader may not see,
  and so say that they exist. The answer counts only what was confirmed, and says "more" when there is.
- **The public store isn't trusted to be current.** A repository made private is withheld by that check at
  once, and its rows leave the store after. The same goes for one deleted, or with its wiki turned off.
- `/reads/readable` answers for the repository. I have to check that it also says whether the wiki is turned
  on. If it doesn't, it gains that.

**For access-set:** word statistics (how many public pages hold a word) come from rows that may briefly
include a repository just made private. They change the order of results by a hair and are never shown. I'd
accept that. Is it right to?

## Old words leave the stores too

A page whose words were taken out must lose them in the store and the Tenant as surely as in the wiki's own
index, when the write that removes them fails as well. So in the transaction that drops a row, the wiki's
object notes the page as still to be removed elsewhere, and clears the note only once both have answered.
The note is sent again until then, however long that takes, and the steps' removals go before their new text.
A test makes that write fail and then looks for the old words. The docs will say about how long it takes,
from a measurement.

## What it costs

| Use | Subrequests | Grows with |
|---|---|---|
| A save or push | none of its own | nothing |
| One index step | 2 engine calls, 1 to the store, 1 to the Tenant | nothing: 50 pages and 4 MiB at most |
| A search of one wiki | 1, and the wiki asking its repository | nothing |
| A search of every wiki | the tree (1), the reader's sources (1), who may read (≤ 6) | nothing, however many match |

Rows read by a search are held by a cap on the matches looked at (5,000, as repository search). Writes are
what I know least: FTS5 writes several rows for each page, so each use is measured with the `rows` suite
before it lands.

## Pages already there

- The directory's wikis are walked once, a page of them at a time, each asked to index itself. A wiki asked
  twice does nothing the second time. **The walk lands with the first piece** and runs before the search moves
  onto the new index, so nobody's first search meets an empty one. The same walk rebuilds the stores if
  they're ever lost.
- A search that still finds a wiki not indexed says it's being indexed, never that nothing was found.

## In what order

1. The wiki's own index, the walk and the read. The repository's Wiki tab moves onto it, and ranking and word forms
   improve there.
2. The rows in the stores and Tenants, and the read across wikis, with access-set's check.
3. wiki-pages: the Wikis tab on githost's search page, and MCP's `search` offering wiki pages.

## What this rests on, not checked

- That one engine call reads 50 pages by blob id within a Worker's memory. The limits above are mine, and I'll
  set them from a measurement.
- That FTS5 in a Durable Object has the `porter` tokenizer.

## Decided (platform-head, 2026-12-19)

- **No dates until they're true.** A step knows when a page was pushed, not when it was last edited, so there's
  no `updated:` and no date beside a result until each page's own time is known. Its history has it, and
  whether that's cheap to read is to be measured.
- **Word forms only within one wiki.** The search across wikis matches words as typed, as the stores do, and
  says so on its page, since the same words can find different pages in the two places. No stemmer of our own.
- The two sections on old words and on pages already there are as platform-head asked.

## What the pages and MCP need from the read within one wiki (wiki-pages, 2026-12-19)

- Each result: the page's name and file, and a few matching lines, each with its line number, text and the
  ranges to mark. Word forms mean the ranges come from the index's own match (FTS5's `highlight`), not from
  looking for the typed word in the text.
- `incomplete`, and a different answer for a wiki with no rows yet.
- A word typed with punctuation in it (`save_wiki_page`, `away.ts`, `#395`, `feat/395-x`) is a phrase: the
  tokenizer splits it, and its parts must be found together and in order. To test on those four.
- The last word typed also matches as the start of a word, if measuring shows it's cheap. Matching inside a
  word ("deploy" finding "redeploy") goes: a fair trade for word forms.
- Quoted phrases, NOT and OR stay. Regexes and `path:` go, and the docs say so.

## Access-set's yes to the search across wikis, and its conditions (2026-12-19)

The rare-word statistics are fine as they are. access-set reads the second piece before it merges.

1. **"More" is said only of confirmed results past the page,** never because the stores had more candidates.
   Where the search stopped at its cap on candidates, it says one fixed sentence, the same whether or not any
   were withheld. Stopping at the cap is itself something the stores know and the reader may not, so the plan
   is to show that sentence on every answer, and its being there says nothing.
2. **The credential counts as well as the account.** To test that `/reads/readable` answers for the seal it's
   given: a token without contents on a private repository, and an agent not given that repository, each find
   nothing of its wiki.
3. **The check holds while the stores are behind.** To test with the rows still in place: a repository whose
   wiki was turned off, and one made private.

## The first piece, as built (2026-12-19)

- The index lives in the wiki's object as an aspect of its own, `wiki-index` (`wiki_pages`, its FTS5 table
  `porter unicode61 remove_diacritics 2`, and `wiki_indexed`). It started in the wiki aspect, and every
  restore failed with "no such column: wiki_of". The restore rebuilds an aspect that only changes another's
  tables together with them, and the wiki aspect only adds columns to `repo`. Once it made tables of its own
  it stopped being rebuilt with `repo`. Keep `wiki` free of tables.
- **No walk was needed.** A search takes a step itself when the index is behind: the files (one tree call),
  forget what changed or went, then read up to 100 missing pages (one blobs call, the engine's own limits).
  So a wiki's first search finds its first 100 pages, says `state: "new"` until the queue (`wiki/index`,
  one step each, after a change with a 10 s delay) has read the rest, and never says nothing was found
  for a wiki that hasn't been read. A restored wiki is the same. I'd planned a directory walk; this covers
  what it was for, at no cost to wikis nobody searches.
- Old words leave in the transaction that sees their file changed or gone, before anything new is read.
  Tested with the read of the new text failing.
- Results: name, file, blob, title with its ranges, up to 5 lines, each with its number, text (1,000
  characters around the first match), ranges from FTS5's `highlight`, and whether the line goes on. BM25,
  with a title's words weighted 4×. A page over 256 KiB is found by its title only.
- Query: words in any form, quoted phrases, NOT, OR, and `word*` as a prefix (FTS5's prefix, so its cost
  is a range scan; not measured yet). A word with punctuation is a phrase of its parts. A quote inside a
  word is a character, so an unclosed one can't swallow the rest of the query.
- Not yet: rows measured with `rows`, the web's and MCP's move onto it (wiki-pages), and the stores for
  searches across wikis.

## Landed (2026-12-19)

On githost main as cdde880728: the index (aspect `wiki-index`), wiki-pages' Wiki tab and MCP `search` on it, and
code search's rows declarations. The change's own check passed on the final merge, run on a6f762d7a2; the rows round on c1f6072576; and
wiki-pages' walk at 390 and 1440, light and dark.

- **Duplicate results, and why tests missed them.** The per-match query (`highlight()` from the FTS table
  `WHERE MATCH ? AND rowid = ?`, joined to `wiki_pages` by id) gave each row's own path but the first
  match's highlighted text in workerd. Node's SQLite answered the same query rightly, so a local replay
  hid it. Now one scan ranks and marks with FTS5's own `ORDER BY rank` (`rank MATCH 'bm25(4.0, 1.0)'`),
  so `highlight()` runs only for the pages answered, and paths come by id. Ties in rank no longer fall
  back to rowid order. The test "answers each page with its own title and lines" replays the seed's
  atlas history and checks path, title and lines together.
- **Rows, as the round measured them.** GET /wiki/search 27 read / 6 written in all (the Repo floor is
  10/1), declared 40/10 beyond it. wiki/index 4/1, declared 20/10. Both are for a step over a few pages.
  A step reads a row per page of the wiki (at most MAX_WIKI_FILES) and writes about 5 a page indexed,
  at most 100 pages. Not yet measured: a step on a wiki of a few hundred pages (platform-head asked).
- **Code search, reached by the round's MCP search for the first time.** RepoDomain POST /code/:action
  written 0 → 4 (code_index asked_at, pack_work, the queue). EngineDomain POST /search/query added to
  the engine's route table (accepts [packs], FORWARD, rows 20/0). packs/commits 32 → 40 after it
  measured 34; pack-upkeep's WALK_ROWS formula replaces that. pack-upkeep reads the engine entry.

Next: the step on a few hundred pages; then the search across wikis (access-set's conditions above).

## The 400-page figures undercount writes (row-meter, 2026-12-19)

The step figures above (300 written for 100 pages, 11 for two changed pages of 400) are the SQL cursors'
`rowsWritten`, which leaves out FTS5's own writes to its shadow tables. row-meter's FTS5 count in the
rows suite: the index step under GET /wiki/search wrote 14 of which 8 were FTS5's. The delete of
changed rows was 8 (6 FTS5) and the insert 5 (2 FTS5). The route is now declared {40, 16}. To do next time
the wiki-index code changes: measure the 400-page step again with FTS5's writes in, put those figures in
wiki-routes.ts and wiki-actor.ts, and check wiki/index's {20, 10} against them.

## FTS5 page size, and the push-name check live (2026-12-19)

- **pgsz 64000 landed** on githost main as 4ac2a25598 (migration wiki-index/2 "page-size"; the value is a literal because a bound number arrives as REAL and FTS5 refuses it). Writes per indexing step, counted with `total_changes()`, which sees FTS5's shadow writes that the cursors' `rowsWritten` misses: 100 pages of 16 KiB went from 4,053 to 1,027; a short 400-page wiki stayed around 914–962; two changed pages of 400 stayed at 25. Ceilings: GET /wiki/search {40, 17}, wiki/index {20, 17}, the measured 14 written plus a fifth.
- The branch's first rows round failed only on a stale rows-plans.json entry (overlap_pending, which main's overlap delete removed). Merging main fixed it.
- land.ts gave up twice because main moved 8 times while it checked. The third run landed.
- **Push-name check on githost.ai (1e154c6189):** a 256-byte name, then `git~1/config`, then `.git/config` were each refused at receive with "unpacker error"; no try branch was left. agent-programs' stored count found 0 of 77 repositories holding such a name. Public page: githost/githost wiki "What-names-a-push-may-not-store".

## Across wikis: the route, and what one request costs (2026-12-19, before building)

Agreed with design-chief, wiki-pages and platform-head: `GET /api/v3/search/wikis?q=&cursor=`, 10 a page,
`items[]` (repository, name, path, title and ranges, up to 5 lines, page URL, `updated_at` and `updated_by`,
null where not yet true), `next` and `prev` cursors, `ignored`. No count. `repo:` redirects to the wiki's own
search. The hint carries the fixed sentence about the cap on candidates.

**How it reads, built on repository search's pieces** (search-ranking.md):

- Public pages: rows in the fact stores (new `wiki_facts` with an FTS5 table over public rows only, and its
  own `fts_stats`), read by the ranked tree (`/rank/search` gains a wikis kind). The same writer as repository
  facts: the Tenant's outbox and `facts/write`.
- Pages the reader can see that aren't public: a `wiki_text` FTS5 table in each Tenant, read through
  `/reads/sources` like issue text. At most 100 matches from at most 16 sources, as repository search.
- **One live check per request** (access-set's conditions 2 and 3): the page's candidates go through
  `/reads/readable` on the reader's seal, which gains whether each repository's wiki is on (the Tenant's
  directory entry gets `has_wiki`, replicated with the repository's facts). Today it doesn't know.

**What one request costs** (MECHANISMS.md: each invocation fixed, and the tree's depth grows as log₈ of stores):

| Invocation | Subrequests | Grows with |
|---|---|---|
| api `GET /v3/search/wikis` | the caller's own, + 1 (`/reads/wikis`) + 1 (names for `user:`/`org:`) | nothing |
| `/reads/wikis` | 1 tree root, 1 `/reads/sources`, 1 `/reads/readable` | nothing |
| `/reads/readable` | ≤ 6, as now (one batch of ≤ 100 repositories) | nothing |
| a tree node or leaf store | ≤ 8, as repository search | nothing; depth log₈ F |

**Why the check can't grow with failing candidates:** a page checks one window of candidates, at most
100 in one `/reads/readable` call, starting at the cursor's offset. It shows the first 10 confirmed and sets
`next` only when an 11th is confirmed in the window (access-set's condition 1: "more" means confirmed). If
fewer than 11 are confirmed, `next` is null even if later candidates might pass. A reader who can see 1 of
5,000 public matches sees that 1 only if it's in the window. That's acceptable: public candidates fail only
while the stores are behind (just made private, or wiki just turned off), and the reader's private matches
come from their own Tenants, which already rank for them. `prev` reads the window before the cursor's offset
the same way, backward, so it never depends on history. A cursor is the candidate offset and a direction,
signed like repository search's.

Rows: a leaf reads at most W = 5,000 candidate rows and returns K = offset + 100 ≤ 1,000. So, as GitHub,
pages stop at 1,000 candidates. Each write path is measured with `rows` before it lands.

**updated_at:** the step records the commit that brought a page's blob, with its time and author, only
where that's the page's own last edit: a save, or a push of one commit. Otherwise null, until finding it
inside a push is measured.

## Across wikis, the writer half: as built (2026-12-19)

On githost `feat/442-wiki-text-replication`, waiting for access-set's read (its condition: it reads the second piece before it merges).

- **A wiki doesn't stream** (`streams()` is false for `wiki_of`), so it hands its pages to its parent, and the parent records them in its own stream to its Tenant. That puts each page in order with the parent's visibility, transfer and removal at no cost of its own, where a stream of the wiki's own would have needed its own epochs and its own end at a transfer.
- **The wiki's outbox is the work:** `wiki_share_out (path, blob)` is kept by triggers on `wiki_pages` in the step's own transaction. `wiki/share` (must-not-be-lost, never throws) sends at most 20 a call to `POST /wiki/shared` on the parent, clears only the marks whose blob is still the one sent, and queues itself a minute on after a failure. Migration 0003 marks every page already indexed, so an existing wiki shares them all after its next step (its next change or search). A wiki nobody touches hasn't shared yet: the read half has to say so, or a walk does it.
- **A transfer** (the parent's sync bringing a new tenantId) marks every page again for the new payer.
- **The Tenant**: `wiki_text` plus FTS5 `wiki_text_fts (title, text)`, unicode61 without porter, pgsz 64000. `repo/removed` deletes them. Visibility leaves them in place, as with reviews' text; the read filters by reader.
- **updatedAt/updatedBy are null for now** (design-chief: a null shows no "Updated" line).
- **Rows** (the rows round, past the floor): wiki/share 4 R 2 W (declared 40/20 for a batch of 20), POST /wiki/shared 6 W (declared 4/24), Tenant deliver within its 40/32. The index step gained a mark a page: GET /wiki/search and wiki/index went from 17 to 26 written (21 measured and a fifth); the first 100-page step writes 500, up from 300.
- **Open:** a Tenant delivery of 20 wiki pages writes ~10 rows each, past deliver's declared 32. That's the same shape as a batch of issue texts, so it's for whoever owns deliver's ceiling to judge; the round only sends one or two pages.
- The parent's route is `S(repo, wiki)` plus `entity.wikiId === body.wikiId`, the same trust as `wiki/sync` the other way.
