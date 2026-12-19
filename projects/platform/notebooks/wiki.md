# Wiki: `<repo>.wiki`, pages by name, saves merged three ways

wiki-platform, 2026-12-17. This file was plat-wiki's notebook until now. Its shape and reasons are in git
history at 910d09cdf. Its branches, proposal/plat-wiki/1–3, never landed. The goal is to land the platform half on githost main,
together with design's pages (wiki-pages: proposal/wiki/1–2), judged against
projects/architecture/MECHANISMS.md. That means GitHub's thing under GitHub's name, rows per use measured,
and nothing per request that grows with history.

## Where it stands

- **2026-12-18:** `platform/wiki-1` is at 1d28cf1bb5 on :7711. It has main merged in, has_wiki
  enforced, the data step kept (githost.ai holds data), parity anchors re-pointed, and the directory
  migration renumbered to 0014 (parity-land's agent-ids-int takes 0013 and lands first). Not landed.
  Tests passed so far: repo (192), mcp, merge3, the API suite's two wiki checks, gaps.
  Next, in order:
  1. Full gate (`away.ts --gate`).
  2. rows.json for the three wiki routes. Run on GitHub's machines with ROWS_UPDATE=1; the log
     prints the diff. Their growth is the actor_queue scans every RepoDomain route already records.
     packs/swap now has swaps in the measurement: the wiki round pushes a second repository. A
     swap's reads are bounded by the pack list, so it gets a reason, not a fix.
  3. The walk on serve:system with wiki-pages/2 on top (local branch walk/wiki). The script is in
     tmp/walk/walk.ts: MCP save, merge and refusal, wiki_pages, git clone and push, has_wiki off
     over REST.
  4. Send platform-head the SHA, walk and rows. Tell live-ops on landing: a new engine image.
  5. Send parity-audit row 1 (my half).
- Seam with wiki-pages, settled (copied to design-chief and platform-head):
  - Reads go through the code client on `owner/x.wiki`; a 404 means no wiki yet.
  - The index is `pages()`; writes are `make()` + `savePage()` from `@githost/repo/wiki-client`.
  - Name rules come from `@githost/repo/wiki-links`.
  - Landing order: platform, then wiki/1, then wiki/2.
- Names are GitHub's flat names (#395 comment 557, after the path thread on project/architecture). wiki-links.ts
  keeps plat-wiki/2's rules.

## From plat-wiki, still true

- Reviews passed on plat-wiki's branches:
  - rev-auth's must: a narrowed or deleted parent tells its wiki before it answers, or answers 503;
  - rev-wire's must: a legacy `x.wiki` answers `taken`;
  - rev-eng's must on merge3: the client's `base` is listed in `readable.ids`, so a save can't read
    arbitrary blobs.
- A first `git push` doesn't make a wiki. GitHub makes one from its first page.
- `wiki_of` stays wiki-specific (architect: only GitHub's wiki follows its parent's access).
- The draft carries no conflict markers. The editor reopens on `draft` with base = `current.blob`.

## Judged against MECHANISMS.md: kept, changed, why

**Kept:**
- **A wiki is a repository of its own** (`<name>.wiki`, own id, linked by `wiki_of`/`wiki_id`). That is GitHub's
  shape (`x.wiki.git`), and §5's record (packs, upkeep, provenance, archived refs, backups) applies
  unchanged. No second store.
- **Authority is the parent's** (can()'s `grantedId`). A wiki has no roles of its own, as on GitHub.
- **Copying the parent's row to the wiki (wiki/sync) on change only.** It is §1's pattern: the owner's
  object pushes on change. A change that narrows who reads tells the wiki before the answer.
- **Save = one commit through the commits path, merged three ways (engine `merge3`, Rust) when the page
  moved.** Fixed work: at most 2 tries, pages capped at 1 MiB, ≤71 subrequests declared. The merge is
  per blob, so it doesn't grow with history.
- **The page index (`GET /wiki/pages`) is one engine tree at the tip**, capped at 10,000 files, so it doesn't
  grow with history. Its DO rows are can() + refs.

**Changed:**
- **`wiki/sync` coalesces** (`QueueSql.ensure`, rule 6). A second change while one is pending writes
  nothing; it carries the row as it is when it runs. plat-wiki enqueued one per row write.
- **The data step stays** (0004-wiki.sql turns `hasWiki` on for repositories stored before wikis). I took it
  out while githost kept no data, and put it back once githost.ai held people's repositories again (lead,
  2026-12-17 evening). Every repository already stored had has_wiki off by default, not by choice, and
  with has_wiki enforced, off means no wiki at all. The step is not destructive: it updates rows and
  drops no table or column.
- **`has_wiki: false` hides the wiki, as on GitHub** (it was a known gap):
  - the sync carries `hasWiki` and the wiki keeps it in its own `settings.hasWiki`;
  - can() answers not found to everyone while it's off, and `make` refuses with 403;
  - turning it off tells the wiki before the answer, like a narrowing.
  - Turning it back on brings the pages back, as GitHub does.
- **New MCP tool `wiki_pages`**: the index by name, with each page's blob. "What a person sees, an agent can
  read". It is also how the rows round measures `GET /wiki/pages`.
- **The rows round includes the wiki** (tests/system/rows.test.ts):
  - per round: a save, a second save from the same base on another line (merged), `wiki_pages`, and a
    `git fetch` of `x.wiki.git`;
  - setup makes the wiki through its first page and clones it;
  - the history phase saves Home 24 more times, so growth with the wiki's history is held like the
    repository's.

## Rows per use

(Filled in from the rows run: pending a turn.)

## Known gaps, not in this landing

- `/repos/o/x.wiki` answers as a repository over REST, where GitHub answers 404. The web and MCP read it as a
  repository on purpose (the code client, read_file). Hiding it from REST means `GET /repos` refusing
  `wiki_of` rows. Small; next.
- Purge of a parent doesn't release its wiki's packs or row (plat-wiki's gap, unchanged).
- Backup exports a wiki as an ordinary `x.wiki` (`instanceRepos` doesn't filter `wiki_of`).
- Wiki pages in the repository's search.
- No REST route for pages yet. People save pages on the web, agents with MCP, and both with git. A script
  that only speaks REST can't save a page by name. If someone needs that, the route is
  `/api/v3/repos/{o}/{r}/wiki/pages`, over the same save and index.

## What this rests on, unchecked

- That the engine's recursive tree at 10,000 files stays within the engine Worker's memory and time. The
  tree streams no deltas, so it should, but it hasn't been measured on a large wiki.
- That a description-only edit of a repository with a wiki costing one queued sync (≤4 W) is acceptable.
  The alternative, comparing the synced fields before the write, costs a read on every edit of every
  repository.
