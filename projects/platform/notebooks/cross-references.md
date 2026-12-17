# Cross-references between repositories (plat-d1, 2026-12-15)

This closes the `cross-repo-titles` gap. platform-lead handed it over, and collab-port, who owns
issues, agreed the shape and approved the issues lines. Merged into project/platform at
dc3b2cb77. That includes collab-port's two review fixes: a partial expression index
(issue_events_xref, issues migration 8) for the received-once check, and no references read
inside code spans or fenced blocks.

## What was there

- The repo Worker only read cross-references. The cross-referenced event data held
  `{sourceRepoId, sourceNumber}`, and a source got a title only when it was in the same repository.
- Nothing in apps/repo wrote a cross-referenced event. The gateway had, from
  `collab.cross_reference_out` and only from public repositories, and it snapshotted the source's
  title into the event.
- web left out every foreign mention behind `gap("cross-repo-titles")`.

## The shape

- **Write.** A body written in a public repository enqueues one `issues/xref-out`. That covers an
  issue's or pull request's body, opened or edited, and a comment's, posted or edited.
  - Nothing leaves the write itself.
  - xref-out resolves the `owner/name#n` names in one directory batch (the `crossRefs` port), then
    enqueues one `issues/xref-send` per other repository found.
  - Each xref-send is one call to the target's `POST /issues/:n/cross-references` on
    S(repo, cross-reference).
  - A body tells at most 10 repositories (MAX_CROSS_REFS).
  - Both messages are may-be-dropped: a lost one costs a single timeline mention.
- **Record.** The target appends the event once per source, with `sourceTitle` and `sourceIsPull`
  as they were at write time.
  - A live title would cost one subrequest per source, so the title is a snapshot taken at write
    time, as the gateway did.
  - State, draft and mergedAt stay null for a foreign source.
- **Read.** The page makes one readable read (`POST /reads/readable` now takes `ids`) for the
  window's distinct foreign repoIds, and only when there are any.
  - A source the viewer reads is named by its current owner/name. One they can't read is left out.
  - The check happens at read time, not at write, because visibility changes.

## Left for later

- Review comments and review summaries don't tell yet.
- api's REST timeline needs the same readable step (collab-port agreed: later).
- A source's later title change isn't propagated; the snapshot stands.

## In the same repository (plat-record, 2026-12-15)

On main at 77c6727ec. `#n` in an issue, a pull request or a comment now puts `cross-referenced` on #n,
in the write's own transaction, and a default-branch commit that names an issue puts `referenced`.
"Fixes #3" used to close #3 without saying what did it.

- At most 20 references a text. A reference notifies no one, as on GitHub: naming the person does.
- A caller who can read issues and not pull requests, or the reverse, gets the event with its source
  withheld (rev-authority's find: a narrow token could read a pull request's title this way).
- Not covered: references written in issue files, reviews and line comments.
