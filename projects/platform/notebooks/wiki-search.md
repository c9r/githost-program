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
row for each page (its file, blob, title, text and when it last changed), and an FTS5 index of title and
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

`repo:`, `user:`, `org:`, `in:title`, `in:body` and `updated:` narrow both. `repo:` alone goes straight to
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

- **A wiki written before this:** its first search finds the rows behind the tip and asks for the steps, as
  commit search does. That isn't enough for searching every wiki, since nobody may have searched that one.
- So the directory's wikis are walked once, a page of them at a time, each asked to index itself. A wiki
  asked twice does nothing the second time. githost.ai has one wiki today, so this is small now, and the
  same walk rebuilds the stores if they're ever lost.

## In what order

1. The wiki's own index and its read. The repository's Wiki tab moves onto it, and ranking and word forms
   improve there.
2. The rows in the stores and Tenants, the walk, and the read across wikis, with access-set's check.
3. wiki-pages: the Wikis tab on githost's search page, and MCP's `search` offering wiki pages.

## What this rests on, not checked

- That one engine call reads 50 pages by blob id within a Worker's memory. The limits above are mine, and I'll
  set them from a measurement.
- That FTS5 in a Durable Object and in D1 has the `porter` tokenizer. The stores score at the root with a
  TypeScript tokenizer that must match theirs, so stemming there means a stemmer in TypeScript that agrees
  with SQLite's. If that's more than it's worth, the search across wikis matches words as typed at first,
  and only the search within one wiki knows word forms.
- That "last edit" can be the time of the commit that a step read the page at. For pages pushed together, or
  indexed from before, that's the push's time and not each page's own.
