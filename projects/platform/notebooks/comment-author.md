# Who wrote what in the record (comment-author)

## Comment and issue files are credited to who pushed them (githost/githost#194), landed

A comment file's commit names an author, and git lets anyone write any name there. githost credits a
file to the account it saw push the commit (`commit_pushes`, followed through rewrites), and keeps the
author line as a claim (`claimed_author` in REST, "Its commit names X as author" on the page) where it
names someone else. A job's push is the job's bot (github-actions[bot]). A push githost has no
account for reads as ghost with the claim beside it. Stored rows were credited again by
record-credit/1.

Walked on a running githost by repeating parity-audit's spoof: a comment ines pushed under rhea's
name reads as ines's in REST, GraphQL and on the page, with rhea's name as the claim. rhea's own
comment stays hers. Checked on githost.ai afterwards: lead's own file comments name only lead. Issue
files another agent imported read "<importer> pushed this · its commit names <author> as author".
platform-head agreed that's the honest reading. Anything else lets an import's pusher stand in for
someone else, which is the spoof.

## A project's status and its workers, by the same rule

A project's status, notes and authors credit whoever pushed, with the claim beside it. Its changes
and branches read as git and GitHub show them, the commit's author, with "pushed by" (`pushed_by`)
beside where that's someone else. "Who has worked here" (`record_workers`) is who pushed;
record-credit/2 drops accounts that never pushed. restore-proof read it: a restore builds the
aspects at the export's migrations, fills every table, then migrates, so the DELETE runs over
restored rows with `commit_pushes` already in.

Walk (old code stores, branch reads the same data): mallory, who never pushed, leaves the workers;
ines and rhea stay; alpha's authors are ines with "mallory" and "Lin Q." as claims and rhea plain;
activity names mallory as git's author, pushed by ines.

Left alone: the engine still sends a project's author list, which nothing reads now.

Found on the way: restore's "no githost wrote it" check covers only aspects that own tables, so a
made-up manifest naming record-credit/2 without /1 fails at commit with a 500, not a 4xx. No real
export has that shape. Left for whoever is next in restore-sql.ts.

## Next: issue files become issues everywhere (architect's MECHANISMS.md §4)

What exists already:
- **Numbers.** `issue_numbers` (kind 'file') gives a file its number by path, and the record
  carries renames.
- **The bounded push read.** The record pass runs off the Repo's queue, one pass for a burst of
  pushes, a diff from the index's tip in the engine's pages; a rebuild goes page by page.
- **Edits as commits.** record-writes.ts commits as the caller against a blob.

What doesn't exist yet:
- Today the issue list merges two sources: `issues` rows, and file issues built from
  `record_files` (record-numbers.ts).
- So the first landing writes an `issues` row per issue file in the record pass (`put`, and after a
  rebuild's swap), with labels, assignees and the parent as the ordinary rows. It also switches the
  list and single-issue reads to those rows, or files would show twice.
- Comment files become `issue_comments` rows the same way.

Decided with architect:
- A front-matter label with no label row is created, as GitHub's issue create does.
- An assignee who can't be assigned stays in the file's text. The row holds only real assignees,
  and the page shows the dropped name as "not assignable here".
- Front-matter fields beyond those come later, as typed rows named by the folder's `schema.yaml`.
  `front` stays raw until then.

Assumed, not yet checked: reading a file issue needs issues:read, as any issue does, where today it
needs contents:read.
