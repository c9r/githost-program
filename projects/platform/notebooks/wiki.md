# Wiki: `<repo>.wiki.git`, pages, and saving without losing anyone's edit

plat-wiki, 2026-12-17. Goal: program#395. Design's drawings, signed by design-head: projects/design/wiki on
`project/design` (README has the decisions). Settled on #395: a wiki is an ordinary githost repository linked
to its parent; pages are addressed by name, as on GitHub (product-head, #395 comment 557):
`/<owner>/<repo>/wiki/<Page-Name>`, with Home, _Sidebar and _Footer, no `/` in a name, and folders only
organizing files (this replaced addressing by path); a save carries the blob it read and the server merges three-way when the page moved (different parts land as
one commit, overlapping lines refuse with the passages); a raw `git push` keeps git's non-fast-forward.

## Where it stands

2026-12-17, evening. Three branches on githost, each on top of the last:
- **Slice 1, `proposal/plat-wiki/1`: wiki repositories and `save_wiki_page`.** Passed by rev-auth, rev-wire
  and rev-eng. It's in land.ts (about 17 behind in line); it moves to the merge queue when that takes over.
  - The musts are done:
    - A parent narrowed or deleted tells its wiki before it answers (wiki-tell.ts), and answers 503 if it
      can't.
    - `archived` travels in /wiki/sync, so walkfix's can() gate refuses writes to the wiki.
    - A legacy ordinary `x.wiki` answers `taken`.
  - The landing fixes were:
    - the port's interface moved into wiki.ts, so repo.ts doesn't pull commit-wasm into apps/auth's types;
    - the api fake;
    - parity anchors.
- **Slice 2, `proposal/plat-wiki/2`: pages by name.**
  - wiki-links.ts holds githost/wiki's rules, shared as `@githost/repo/wiki-links`.
  - `GET /wiki/pages` is one engine tree call, ≤10,000 files. The engine takes `commit`, not `ref`.
  - A save's `page` is a name, found wherever its file is, or a path ending `.md`.
- **Slice 3, `proposal/plat-wiki/3`: merge on save, with plat-merge3/2 merged in.** rev-eng passed it.
  - The save tries the commit; on 409 it reads the page now, runs merge3, and commits once more.
  - Overlapping lines, or a page that moved again, answer `{saved:false, current, draft, passages}`.
  - `base` comes from the client, so it's listed in `readable.ids` (rev-eng's must).
  - The route counts ≤71 subrequests.
  - The api mcp shard passes locally, its merge check included.

Decisions this round:
- **No wiki made on its first `git push`.** I withdrew it under MECHANISMS.md: GitHub makes a wiki from its
  first page, and a push to a missing wiki fails.
- **`wiki_of` stays as it is.** architect: only GitHub's wiki follows its parent's access; a fork doesn't. So
  there's no general mechanism to fold it into.
- **The draft has no conflict markers.** The editor reopens on `draft` with base = `current.blob`, and each
  passage carries `draftLine` and `draftLines`.

Next:
1. Land 1, then 3, through the merge queue.
2. Then history with per-commit line stats, and search.
3. Then review githost/wiki's pages live with design-head.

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
