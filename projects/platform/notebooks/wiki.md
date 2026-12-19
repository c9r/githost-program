# Wiki: `<repo>.wiki`, pages by name, saves merged three ways

wiki-platform, 2026-12-17. This file was plat-wiki's notebook until now. Its shape and reasons are in git
history at 910d09cdf. Its branches, proposal/plat-wiki/1–3, never landed. The goal is to land the platform half on githost main,
together with design's pages (wiki-pages: proposal/wiki/1–2), judged against
projects/architecture/MECHANISMS.md. That means GitHub's thing under GitHub's name, rows per use measured,
and nothing per request that grows with history.

## Where it stands

- **On githost main, 2026-12-18:** the whole wiki at 5ab708221e, the platform half b879ab31b9. Live on
  githost.ai since that evening, with the fix below in it. Nobody has saved a page there signed in yet. Access, stored-data, restore and replication tests pass on the landing branch, with floor-schema's
  restore fix (fb202e51c9) under it.
- Walked on a running githost, 2026-12-18, every step passing: save, merge and refusal over MCP, saves made
  at once, `wiki_pages`, git clone and push, has_wiki off and on over REST (pages, saves and git all
  refused while off), and an archived parent (saves and git pushes refused, pages still read).
- Migrations: directory `0014-wikis.sql`, and `wiki/1`, an aspect of its own whose columns are on the repo
  aspect's table, so its list runs right after repo's. The deploy needs a new engine image.
- A stored has_wiki "off" can't be told from the old default, so wiki/1 turns it on for every repository.
- Both migrations were tried on a filled copy of main's schema (SQLite, made-up rows, 2026-12-18).
  - Directory: rows and repository counts unchanged, with an `x.wiki` already there; a wiki isn't counted.
  - Repo: hasWiki ends on, every other setting kept.
- Seam with wiki-pages, settled (copied to design-chief and platform-head):
  - Reads go through the code client on `owner/x.wiki`; a 404 means no wiki yet.
  - The index is `pages()`; writes are `make()` + `savePage()` from `@githost/repo/wiki-client`.
  - Name rules come from `@githost/repo/wiki-links`.
  - Landing order: platform, then wiki/1, then wiki/2.
- A page is found by its name wherever its file is, so links to it hold when the file moves between folders,
  and a wiki written for GitHub reads the same here. The rules are in wiki-links.ts.

## From plat-wiki, still true

- Reviews passed on plat-wiki's branches:
  - rev-auth's must: a narrowed or deleted parent tells its wiki before it answers, or answers 503;
  - rev-wire's must: a legacy `x.wiki` answers `taken`;
  - rev-eng's must on merge3: the client's `base` is listed in `readable.ids`, so a save can't read
    arbitrary blobs.
- A first `git push` doesn't make a wiki. GitHub makes one from its first page.
- `wiki_of` stays wiki-specific: a wiki is the only kind of repository whose access is another's.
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
- **0003-wiki.sql turns `hasWiki` on for repositories stored before wikis.** They were stored with it off by
  default, when it did nothing, and off now means no wiki at all. githost.ai holds people's repositories, so
  without the step none of them could have a wiki. It updates rows and drops no table or column.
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

Measured by tests/system/rows.test.ts on a GitHub machine, 2026-12-18. Growth is after 24 more pushes,
issues, comments and wiki saves.

| Use | Read | Written | Growth, read |
|---|--:|--:|--:|
| Save a page, `POST /wiki/pages` | 832 | 44 | +237 to +364 (two runs) |
| The index, `GET /wiki/pages` | 680 | 1 | +138 to +151 |
| Make the wiki, `POST /wiki` | 635 | 0 | +114 to +117 |

- Most of the growth is the RepoDomain queue scans every route there pays (the next alarm, coalescing,
  claimed rows). They follow the messages pending, not the wiki's history.
- A save also reads the pack list, one row a pack, as every push does. Repacking keeps it short.
- packs/swap reads 105 (28 before): the wiki round pushes a second repository, so swaps now land inside
  the measurement.

## Found while landing (2026-12-18)

- **A merged save could answer 502.** savePage took its pack grant once, then retried after a conflict. The
  edit that caused the conflict had put a new pack in the list, so the engine's read-by-id check named a
  pack the call's view didn't hold, and opening its index failed. Now the retry takes the check and a new
  grant together, with no await between, and the engine passes over a listed pack the view lacks (it
  vouches for nothing). The engine's test failed before the fix and passes after.
- **An aspect that only adds columns to another's table isn't restored.** Restore remakes each table from
  the aspect that creates it, so wiki/1's columns don't come back: six restore tests failed with it.
  floor-schema found it by reading and fixed it (fb202e51c9); all pass now.
- **Archiving reached the wiki only from a queue.** It's now told before the answer, as going private is.
- **Two tries a save is enough to lose nothing, not to always land.** With 4 saves at once of one page, 10
  of 20 were handed the merged draft to save again, and each then landed. The MCP answer called that "the
  same lines"; it now says the page kept changing. More tries would make a save's work less fixed.
- `merge3` and `current` aren't about wikis: repo-actions moves them to commits/ for editing any file.

## A wiki that didn't follow its repository (2026-12-18)

**What was wrong.** A wiki keeps a copy of its repository's name, owner, payer, visibility and state, and was
told of each change. Every change of visibility, owner or state failed to apply in the wiki: the audit
triggers on the row need an act in force, and `sync` had none. Six tries later the queue dropped the message
for good. So a public repository made private or deleted left its wiki readable by anyone. Description,
archived and has_wiki got through, since no trigger watches them.

**Why the tests missed it.** The repository's tests faked the wiki, and the wiki's faked the repository.
restore-proof and the first visibility walk on a running githost each found it.

**What it does now** (githost df6078e374). A wiki asks its repository what it is before it answers anything
(`GET /wiki/state`, wiki-ops.ts `follow`), and applies what differs in an act of nobody's
(`with-repository`). Decided over retrying the telling because:
- nothing can drift: a missed change is right at the next request, whatever lost it;
- it fails closed: 503 when the repository can't be asked, 404 when it's gone;
- a deleted repository brought back gets its wiki back (the object used to refuse its own sync).

The telling stays, queued and droppable, for a wiki nobody asks. A direct PATCH, DELETE or transfer of a
wiki is 422. The beacon is purged for both by the repository.

**What it costs.** One more call per wiki request, reading 24 rows in the repository's object (593 before the
once-a-wake schema check). In time, before and after on a GitHub machine each, signed in, medians:

| Read | Before | After | The repository's own, before and after |
|---|--:|--:|--:|
| A wiki page on the web | 15.0 ms | 20.7 ms | 9.2, 10.7 ms |
| The wiki over REST | 5.2 ms | 6.8 ms | 5.1, 6.0 ms |

The second machine was about 1 ms slower on pages nothing changed for, so a call adds about 1 ms and a page,
which makes several, 4 to 5 ms. 23 reads of each web page, 125 over REST; the objects were all on one machine,
so production's distance between two objects isn't in this.

**Checked:** apps/repo/test/wiki-follows.test.ts (real objects and triggers), and wiki-pages' check of
owner, role, team, member and stranger on a running githost: 35 failures before, and after only the 4 below.

**Left:** if a repository changes twice while two requests are asking, the older answer can be stored last.
Only a request already under way can see it (access-set, by reading).

## A wiki goes with its repository (githost d76c0cac9b)

Deleting a repository marked its own directory row only. Its wiki stayed listed while its object answered 404,
which fails an instance backup on purpose (selfhost-lead, by reading), showed a stranger 404 where a name
that never was gives 401, and after a purge leaves the wiki's packs and name behind. The change marks,
restores and releases both rows together, and a repository being purged tells its wiki to purge itself
(`POST /wiki/purge`). If the row doesn't name its wiki (a make that died halfway), the directory is asked.

- A wiki already purged answers 410, and only that counts as gone. Code from before the route answers 404, so
  a purge in the middle of a deploy tries again rather than forget a wiki that's still there.
- A wiki that had a deletion of its own, from when one could be deleted by itself, is purged too, its own
  window ended (access-set).
- **Checked:** wiki-pages' access check on a running githost, 114 ok, a new repository under the old name
  included; wiki-follows.test.ts for the packs, object and rows, with a faked engine. On a running
  githost (2026-12-18, GitHub's machine), a repository deleted and purged and its wiki kept their packs
  through the 15 minutes' grace and had none at 901 s; another repository and its wiki kept theirs, and a new
  repository by the same name got a wiki of its own. It's live.
- **Rows, on floor-queue's queue (main 2026-12-19; rows.json, unchanged by my run on the index branch):** a
  page list reads 10 rows and writes none (62/1 before the queue change), a save reads 119 and writes 35,
  `POST /wiki` reads 1, `/wiki/state` 1. Since that change no wiki route has a `grows` entry: after 24 rounds
  of pushes, issues and wiki saves none reads more than it did fresh. A list's rows don't depend on how many
  pages there are: the files come from one engine call (at most 10,000), not from SQL.
- REST answers 404 for `/repos/o/x.wiki`, as GitHub does (landed 2026-12-19 in merge 4adaba61c9, not live yet). The
  web, MCP and git still read a wiki as a repository. `scripts/backup.ts` doesn't ask REST about a wiki: an
  administrator's restore makes it, and an owner who isn't one is told only an administrator can.
- Backup exports a wiki as an ordinary `x.wiki` (`instanceRepos` doesn't filter `wiki_of`), and restore can't
  make one yet: the ordinary create refuses the name. restore-proof takes it, through `make`.
- Wiki pages in the repository's search: wiki-pages is building it (feat/395-wiki-search).
- No REST route for pages yet. People save pages on the web, agents with MCP, and both with git. A script
  that only speaks REST can't save a page by name. If someone needs that, the route is
  `/api/v3/repos/{o}/{r}/wiki/pages`, over the same save and index.

## What this rests on, unchecked

- That the engine's recursive tree at 10,000 files stays within the engine Worker's memory and time. The
  tree streams no deltas, so it should, but it hasn't been measured on a large wiki.
- That a description-only edit of a repository with a wiki costing one queued sync (≤4 W) is acceptable.
  The alternative, comparing the synced fields before the write, costs a read on every edit of every
  repository.
