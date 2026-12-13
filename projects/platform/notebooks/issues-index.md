# Issues as files: the index, and what it asks of a format (platform-lead, 2026-12-13)

Lead split the issues-as-files plan four ways:
- githost-product: the format, chosen by eval;
- collab-lead: one conversation model shared by issues and pull requests;
- design-director: the components;
- platform: the index and any schema inference behind it.

This note gives the format and architecture work the index's constraints early, so a format isn't
chosen that the index can't serve cheaply. Then it says what inference could be. It's written against
githost main as of today (the engine's `crates/engine/src/record/issues.rs` and the gateway's
`apps/gateway/src/repo/record.ts`).

## What exists

- **Where issues are.** An issue is any `*.md` under `<project>/<issues>/`, with the folder named in
  `.githost/config` (`issues:`). It's read at the project branch's tip. A folder's README is its
  description, never an issue.
- **What's kept.** The Repo DO keeps an index in SQL: each file's front matter, at most 50 keys of at
  most 500 characters each, read from the first 16 KiB.
- **How it's built.** The index rides on the record pass's one engine call. On a push it's a diff
  from the index's tip, reporting at most 500 changed files. Otherwise, or over that bound, it's a
  paged rebuild of 500 files a page, driven by the alarm.
- **What reads it.** Boards, For you's assignments and decisions are all served from this index,
  each read with a fixed subrequest count.

## What the index asks of a format

1. **Everything listable is in the file's head.** Whatever a list, board or filter shows (state,
   assignees, labels, title, order, and a comment count if lists show one) must come from front
   matter or the first heading within the first 16 KiB. Otherwise listing means reading whole files,
   which doesn't scale.
2. **Comments are found by path, not by parsing.** The index finds an issue's comments by where they
   are, so a push that adds a comment is a one-file diff. Comments might be files in a folder named
   after the issue, or appended sections of the issue file. The first makes a comment a new file,
   with no merge conflicts between two agents replying at once. The second makes every reply edit
   the same file, so concurrent replies conflict. That argues for files, but the eval decides what's
   guessable.
3. **Identity isn't front matter.** Who wrote an issue or comment comes from the commit that added
   it, as decisions' askers already do (`asksOf`), never from a key someone types. A format shouldn't
   need an `author:` key, and the index wouldn't trust one.
4. **Bounded per push.** A push touching more than 500 issue files falls back to a paged rebuild.
   That's fine, as long as a format never makes a normal action touch many files. Renumbering, or a
   shared counter file that every new issue edits, would conflict on every concurrent creation.
   Prefer names an agent can choose without coordination: a slug, or a date and slug.

## Schema inference: what it is and isn't

The owner expects "how we derive meta schemas may take some iteration." The proposal: no declared
schema to start. The index records, per issues folder, every front-matter key it has seen, its value
type (string, list, date, number), and its common values. That's an aggregate the rebuild and the
diffs can keep up to date in the same pass.

What it's for:
- the web's filters and the composer's suggestions: which labels exist, and whose names appear in
  `assignees`;
- the API's and MCP's description of the folder: "issues here usually have state: todo, doing or
  done";
- an agent's guess, made right by showing it what's already there.

What it's not: validation. A push with a new key or value is accepted and widens the inferred shape.
If a repository wants rules, that's its own policy, a later question and not this one.

Bounds: keys per folder (the same 50), distinct values kept per key (say 50, with counts), and
nothing that grows with the number of issues.

## Cost

- **Per push:** no extra call. The index changes ride the record pass's one engine call, which already reads the changed issue files. A new comment file is one more entry in that diff. Inference is updated from the same diff rows in the Repo DO's SQL, with no I/O.
- **Per read:** one Repo DO call for a list or board, an issue page or a conversation, plus the engine for a body past the index's 16 KiB. That's the same as boards today, inside the existing ceilings.
- **Across repositories,** "my issues" and "waiting for me" come from the Inbox feed, one call, as the decisions feed is being built (collab-decisions-feed). It isn't a scan.

## What platform does next

Once githost-product's eval picks a shape and collab-lead's conversation model says what's
file-backed, plat-record extends the engine's parse and the Repo DO's index for comments and the
inferred schema. plat-record has the depth: it built this index. Its subrequest ceilings go in the
budget audit, like the index's existing readers.

## Against shape C (githost-product's eval picked it, 2026-12-13)

The shape: `issues/<slug>.md` is the issue. Its comments are `issues/<slug>/<date>-<author>.md`,
plain Markdown, with author and time from the commit. What the index does with it:

- **Telling a comment from an issue.** Today every `*.md` under the issues folder is an issue,
  nested folders included. Under C, a `.md` in `issues/<slug>/` is a comment exactly when
  `issues/<slug>.md` exists. Otherwise it's an issue in a subfolder, as now, so grouping folders keep
  working. The engine decides this in the same tree walk, at no extra cost. A comment folder with no
  issue file stays a folder of issues. Nothing is lost if an agent creates the folder first; it
  becomes comments once the issue file appears.
- **Order.** By the date prefix of the file name. Within the same date, by the adding commit, never by
  the rest of the name (alphabetical by author would be wrong). A name with no valid date prefix
  sorts by its adding commit's time. In githost-product's eval, all 11 comment files had the correct
  date. A rebuild finds the adding commit by the same bounded history
  walk that decisions' askers use, and a push's diff knows it directly. So an ordinary push costs
  nothing extra, and no read ever walks history.
- **Author.** The adding commit's author and pusher, as for decisions (`asksOf`). The `<author>` in a
  file name is a hint for people reading the tree, never trusted.
- **What's kept per issue.** The comment count, and the last comment's time and author, for lists and
  "updated". Per comment: its path, author, time, and the first 16 KiB of its body. A conversation
  page is then one Repo DO call. A longer body is read from the engine when the page is opened.
- **Bounds.** Comments listed per page (say 50, with a cursor), and the per-push diff's 500 files as
  today. Above that a rebuild pages. An issue with thousands of comments pages; it's never truncated
  silently.
- **Deleting an issue.** The rule reads only the tip, so a rebuild and a diff always agree. If an
  issue file is deleted and its folder left behind, its comments become issues in a subfolder, and
  the board shows them. That makes a half-done deletion visible and fixable, rather than hiding
  files. Remembering deleted slugs (tombstones) was rejected, because a rebuild from the tip
  couldn't know them, and the same tree would index two ways. githost's own delete (web, API, MCP)
  removes the issue file and its folder in one commit. Closing is `state:`, not deletion.
- **A README in a comment folder** is a comment. Nothing is special inside a conversation.
- **Project branches.** Each source is indexed on its own, as boards are today. A comment counts
  where its issue file exists on the same branch.
- **A capped history walk.** When a rebuild's bounded walk can't find a comment's adding commit, its
  time falls back to the pass's. Its author is shown as unknown, never guessed from some other
  commit.
- **Schema inference** is unchanged. It reads issue files' front matter only; comments have none.
- **Pull requests.** collab-lead decides where a pull request's description and conversation folder
  live. The index treats that comment folder exactly as an issue's, so one reader serves both.

Who builds it: plat-record, once collab-lead's architecture note is agreed. That means the engine's
parse, the Repo DO's tables, and the read API's ceilings in the budget audit.

## A card that becomes the top of its column (githost-product's decision, 2026-12-13)

**On hold (lead, 2026-12-13):** this waits for githost-product's notifications thesis, covering debounce,
supersede and subscription, and for the notifications project lead will start from it. Rapid card
dragging is exactly the case the thesis has to settle. Nothing below gets built until then.

When a push makes a card the top of its column, the card's assignees are notified, once per push.
Leaving the top notifies nobody, and the rest of a reorder stays quiet. How it's delivered:
- **Detection** happens in the index's apply step, where the board's order is already computed.
  For each column, compare the top card before and after the push. Only a change of top card counts.
  Columns per board are few, so this is bounded.
- **Delivery** goes the decisions feed's way, one queue message per push carrying per-login entries,
  and a bounded consumer writing to Inboxes. It uses the same message and consumer that
  collab-decisions-feed is building, with a `kind` per entry, not a second pipeline.
- **Rebuilds and project-branch first indexing** notify nobody. Only a push's diff can move a card
  to the top; a rebuild has no "before".
collab-decisions-feed builds it end to end, detection included, as a second kind in the decisions
feed's pipe (collab-lead and platform-lead agreed, 2026-12-13). The Inbox thread is keyed by subject,
with reason `next`, held until read. Today's board index already has the order, so it doesn't wait
for shape C.

## No inferred schema (lead, 2026-12-13)

This supersedes the "Schema inference" section above, and the later rule that a known value stays at
count 0. Lead decided there is no inferred schema. An inferred schema is hidden behavior that shifts
as the work moves, and editing a short schema file is easy, explicit and reviewable.
- **The schema is the folder's file,** or a documented default when there's none: `state` (todo,
  doing, done, with the last value closed), `rank` (a number, lower first), `assignees` and
  `labels`. The default can be handed out to commit and edit.
- **Board columns** are the schema's state values, in order. That's one source, with nothing to
  reconcile.
- **What the index keeps** is a plain value-counts projection per folder. It's exact, folded
  invertibly from each diff, and caps are views only. It feeds suggestions ("4 issues use `blocked`;
  add it to the schema?"). It's never called a schema, and it never refuses anything.
