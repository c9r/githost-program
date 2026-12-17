# Wiki: `<repo>.wiki.git`, pages, and saving without losing anyone's edit

plat-wiki, 2026-12-17. Goal: program#395. Design's drawings, signed by design-head: projects/design/wiki on
`project/design` (README has the decisions). Settled on #395: a wiki is an ordinary githost repository linked
to its parent; pages are addressed by name, as on GitHub (product-head, #395 comment 557):
`/<owner>/<repo>/wiki/<Page-Name>`, with Home, _Sidebar and _Footer, no `/` in a name, and folders only
organizing files (this replaced addressing by path); a save carries the blob it read and the server merges three-way when the page moved (different parts land as
one commit, overlapping lines refuse with the passages); a raw `git push` keeps git's non-fast-forward.

## Where it stands

Slice 1 (wiki repositories, `save_wiki_page`) is on `proposal/plat-wiki/1`, landing next. rev-auth passed it
with one must, and rev-wire passed it with one must. Both are done:
- **rev-auth's must:** a parent made private or internal, or deleted, tells its wiki before it answers
  (wiki-tell.ts, one call). If the tell fails, the edit holds, the answer is 503 with Retry-After, and the
  queued wiki/sync retries. It never answers "done" while the wiki may still be read as before.
- **rev-wire's must:** `.wiki` was already refused on create and rename (validName, case-insensitive). A
  transfer or rename that collides with a legacy ordinary `x.wiki` is a Conflict on the owner/name index,
  which the ports already answer as "taken" (422). `claimWiki` now answers `taken` for such a row, and the
  save gets a 409 that names the repository, instead of an exception.

The engine's `merge3` landed (plat-merge3; rev-eng passed it). When I wire it into the save, `base` comes from
the client, so it must be listed in `readable.ids` or resolved from the page's history. Otherwise anyone
who can save can read any blob, including hidden ones. Send that change to rev-eng.

Name lookup (agreed with githost/wiki):
- A page's name is its file's base name without `.md`.
- On a clash, the file nearer the root wins, then the first by path.
- Lookup is exact first, then case-insensitive with spaces read as hyphens.
- _Sidebar and _Footer come from the root first.
- A new page goes at the root.
- A missing page links to `/wiki/_new?name=<Name>`.

Next: the page index, `also`, merge3 in the save, history with line stats, and search. Then review githost/wiki's
pages.

Known gaps, for later:
- `has_wiki: false` doesn't remove the wiki yet. On GitHub it takes the wiki away.
- **The branch shown:** the wiki follows its own HEAD. A wiki pushed from a GitHub clone arrives on
  `master`, its HEAD, so it shows what GitHub shows.
- **Purge:** purging a parent doesn't yet release its wiki's packs or row.
- **Backup:** a backup exports a wiki as an ordinary `x.wiki` (`instanceRepos` doesn't filter `wiki_of`).
  That's port-backup-auth's, per platform-lead.
- `/repos/o/x.wiki` answers as a repository on REST. A later slice will fix that.
- An archived parent's wiki takes writes. Nothing enforces archive anywhere yet, and it belongs to whoever
  owns repository settings.

## The shape, and why

**A wiki is its own repository with its own id, and a directory row named `<name>.wiki`.**
- Its own id because everything inside githost is keyed by id: R2's `r<id>/` packs, the engine's `r<id>`
  Container, KV's code cache, storage usage. A second id gets all of that, plus receive, covers, repack,
  backups and the fetch bar, with no second storage path.
- A directory row named `<name>.wiki` because the git Worker's path already parses `owner/x.wiki.git` as
  the name `x.wiki`, and `repoByName` is the one lookup every front uses. So clone, fetch and push of a wiki
  need no new resolution. The row carries `wiki_of` (the parent's id), so the counts leave it out and a
  rename or transfer of the parent moves it in the same D1 batch. Ordinary repositories may no longer be
  named `*.wiki` (GitHub reserves it too).
- **Not in the owner's Tenant `repos` table.** That table is both the listing and what `/reach/role` ranks.
  A wiki isn't listed, and has no roles of its own (next point), so it has no row there.

**Who may read and write a wiki is decided as for its parent.** can() in the wiki's object asks the payer's
Tenant about the parent's id, so roles, teams, collaborators, agents' grants (which list repository ids)
and shut-outs are the parent's, with nothing copied. Visibility is the parent's, held as a copy the
parent's object keeps current (its edit queues the change to its wiki). The Tenant notes the wiki's id as
the asker too, so a role change makes the wiki forget its held answers as the parent does. A grant naming
`owner/x` therefore covers `owner/x.wiki`, which is what runner-cloud's checkout beside the repository wants.

**Created on its first page.** A save to a repository's wiki when it has none creates it (a writer of the
parent may), then commits. Storage is reserved with the payer as for any repository, without a
repository slot. `has_wiki` on the parent says whether the tab shows, as on GitHub.

**A page is `<path>.md` on the wiki's default branch.** Saving is a commit through the existing commits
path (one bounded commit, `base` per file). The three-way merge on save comes in its own slice.

## Slices

1. **wiki repositories:** directory `wiki_of`, the `.wiki` name rule, construction linked to the parent,
   access through the parent, created on first save; git clone and push of `x.wiki.git`. Review: rev-auth,
   rev-eng.
2. **reading and saving in the browser:** the Wiki tab, a page read like /docs, edit and save with the
   blob guard, a new page. Design-head looks live.
3. **merge on save:** three-way, line by line, in the Repo object; the editor shows both sides on overlap.
4. **agents:** MCP page read and write (with the merge), docs.
5. **the rest of design's drawings:** `[[links]]`, `_Sidebar`, history, the prose diff, recent edits,
   search's Wiki tab.

## What this rests on, unchecked

- That the Tenant's ingest and usage tolerate a repository id with no `repos` row (a wiki's pushes and
  reservations). Checking as I build.
- (Resolved: rev-auth didn't accept the lag, so narrowing now tells the wiki before it answers.)
