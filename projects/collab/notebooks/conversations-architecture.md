# Conversations: one model for issues and pull requests (collab-lead, 2026-12-13)

lead asked for collab's part of the issues-and-conversations plan, which githost-product convenes in projects/product/notebooks/conversations-2026-12-13.md on project/product. This note is the architecture. The format is githost-product's, decided by eval: **shape C**, which every agent guessed and which merges concurrent replies cleanly.
- `issues/<slug>.md` is the issue: front matter (state, assignees, labels), then `# Title` and the body.
- Its comments are `issues/<slug>/<date>-<author>.md`: plain Markdown, author and time from the commit, order from each file's first commit.

The components are design-director's, and the index is platform-lead's.

## The model

**A conversation is an ordered list of entries on a subject.** githost-product's rule decides the rest: *entries are what someone wrote, and everything else is derived by the view.*

- **Subject:** what the conversation is about. Today there are three kinds:
  - an **issue file** (a Markdown file under a place's `issues:` folder);
  - a **database issue** (`issues` with `pull = 0`);
  - a **pull request** (`issues` with `pull = 1`, plus `reviews`).

  A subject has a header: title, state (open or closed by product's rule), assignees, labels, author and created time.
- **Entry:** something a person or agent wrote on the subject: the opening body, then each comment. An entry has an author, a time, a Markdown body and, optionally, what it replies to. Nothing else is required. Who wrote it and when come from the commit for file entries and from the row for database entries, never from fields a writer must fill in.
- **Event:** something githost or git saw. These are never stored as entries:
  - state and field changes (from a file's history, or from `issue_events` for database subjects);
  - pushes, force-pushes, merges, review requests, reviews and checks (from `ref_log`, `revisions`, `verdicts` and runs);
  - links (references to `#slug`, paths or `owner/repo#n` in any body or commit message, found by the index).

  The view interleaves events with entries by time. A kind it doesn't know falls back to one plain line (design-director).

A pull request is a subject whose conversation also has things an issue's doesn't: review threads on lines, verdicts, revisions and the merge box. Those stay pull-specific, beside the conversation, not inside it.

## What is file-backed and what isn't

| | Lives in | Written by |
|---|---|---|
| Issue in a repository with `issues:` (a program repository) | `issues/<slug>.md`, with comments in `issues/<slug>/<date>-<author>.md` (shape C) | a commit, by git push, POST …/files, the web or MCP, always as the writer |
| Database issue | `issues`, `comments` (`path IS NULL`), `issue_events` | the collab ops (`Repo.collab`), as today |
| Pull request conversation | `issues` + `comments` (`path IS NULL`) | the collab ops, as today |
| Pull request review threads, verdicts, revisions | `comments` (`path IS NOT NULL`), `verdicts`, `revisions` | the collab ops, as today |

**Why pull requests stay in the database (githost-product left this call to collab):**
- A pull request exists because of refs. Its conversation sits beside the diff, and it lives in repositories of every kind, including deliverables with no `.githost/`, where nobody wants review chatter committed to their code.
- An issue in a program repository is part of that program's record, which is the owner's reason for files.
- A pull request's conversation is bound to things that only the database holds transactionally: review threads anchored to diff lines, verdicts that the merge gate counts, and revisions. Splitting its comments into files would leave half of one conversation in git and half in the database, the two-system mess the owner warned against.
- If a program later wants its pull request conversations on the record, the read layer takes a fourth source with no new system. Shape C's comment folder would sit at `pulls/<n>/` on the default branch, committed by githost as the writer. Nothing in this design blocks that; it waits for a real need.

This means there are two stores, but **one model, one read layer, one shape and one set of components**. There aren't two systems for any reader. Nothing is converted. Database issues keep working. A repository with `issues:` lists both kinds in its Issues tab by the same open/closed rule (githost-product).

## One read layer

Add a `conversations/` module in the gateway that every surface reads through. It doesn't replace the stores; it's the shape they're read in.

- `Subject` ids: `file:<path>`, `issue:<n>`, `pull:<n>`. Numbers for file issues come later, assigned by the index on first sight and never written into the file (githost-product). `file:<path>` stays the stable id.
- `readConversation(subject, page)` returns `{subject, entries, events, more}` as one bounded page, with entries and events merged by time. It has three sources behind it:
  - files: the record index, below;
  - database: `issues/store.ts` (`issueData`, `commentRows`, `issueEvents`);
  - refs: `ref_log`, `revisions`, `verdicts` and runs, for a pull request's events.
- `listSubjects(filter)` lists issue files and database issues together, for the Issues tab, For you, the board and search.

**Surfaces:**
- **Web:** one bundle route per page (`…/conversations/<subject>/page`), replacing the separate `/issues/:n/page` and the decision page's hand-rolled read. The issue page, pull request page and file issue page all render it through design-director's one timeline, composer and sidebar.
- **REST:** GitHub's shapes stay on the database routes unchanged. File issues are readable through the same layer as githost-only routes now, and through GitHub's `/issues/{n}` once numbers exist, so `gh issue view` follows without a second code path.
- **MCP:** today it has no issue or comment tools. Add `issue` (read a conversation), `issues` (list), `open_issue` and `comment`, each wrapping one route. For file subjects, `open_issue` and `comment` write the entry file in the winning shape and commit it as the caller through the existing commit path. An agent that knows git can do the same by hand, which is the point of a guessable shape.
- **GraphQL:** later, through the same routes, as it does today.

## One write path per store

- **File subjects:** a route `POST …/conversations/<subject>/entries` and `PATCH …/conversations/<subject>` (state, assignees, labels) compose the file change in the winning shape and commit it through `Repo.commitFiles` as the caller, with `base` compare-and-swap, as the decision page does. The web, MCP and REST all use it.
  - The composing lives in one gateway module, the shape's only writer. The web stops importing front-matter helpers from the gateway.
  - A push that writes the same files by hand is equally valid. The index doesn't care how a file got there.
- **Database subjects:** the collab ops, unchanged.

## The index (platform-lead's, sketched here only for what the read layer needs)

The record pass already reads issue files per push into `record_issues`. For conversations it would also keep, per subject:

- each entry: its path (`issues/<slug>/<file>.md`), author and time from its first commit, and a body excerpt (≤16 KiB, as `body` is today);
- the subject's file history: the last 50 commits touching its files, recorded at push time, so the timeline's events are one DO read and not an engine call on every page view;
- references found in bodies and commit messages, for "linked".

All of it is derived data, so it isn't exported and is rebuilt on demand, as today. A push costs what the record pass already costs, bounded by changed paths. A read is one Repo DO call. Schema inference (which keys a repository's files use) is platform-lead's call.

## Notifications and watches

- **Participants:** authors of entries, assignees and mentions, for every subject kind.
- **Database subjects:** they notify as today, through `record()` in issues/store.ts.
- **File subjects:** the record pass diffs entries per push and emits one event per new entry (bounded per push, as collab-decisions-feed does for decisions). Notification threads are keyed by subject id (`repo|File|<path>`), so a file issue gets one thread like any other.
- **Watches:** they already cover paths. Watching a file issue is watching its subject's files, so the Watch button on the page needs nothing new.

## Code factoring (so it doesn't become spaghetti)

- **`conversations/`:** the model types, `readConversation`, `listSubjects`, the merge-by-time, the file-shape writer and the routes. It depends on the stores; no store depends on it.
- **`issues/`:** the database store for issues and conversation comments, kept as is. Its `record()` and `timeline()` serve database subjects only.
- **`pulls/`:** pull-specific state (refs, revisions, verdicts, threads, merge). Its conversation reads go through `conversations/` like everyone's.
- **`repo/record.ts`:** the index for file subjects. It answers the read layer and doesn't render anything.
- **Web:** `lib/conversations.ts` is the one client, and `components/conversation/*` are design-director's shared components. Pull-only components (ReviewThread, MergeBox, PullHeader) sit beside them.

## Order

1. githost-product's eval picks the shape.
2. platform-lead indexes entries and file history.
3. `conversations/` lands with the read routes, and the file issue page and the Issues tab land on it (pr-type, with design-director's components).
4. The write route and the MCP tools follow.
5. The pull request page moves its conversation reads onto the layer only where that helps the person reading. It keeps its own reads for threads, reviews and the merge box.

Each step lands on its own and nothing waits on numbers.

## Open, for the format to settle

- Settled by the eval (shape C): comments sit in a sibling folder named for the issue's slug, with no reply-to (a flat list ordered by first commit), and closing sets the state to the board's last column. The read layer finds comments with one function in the index (`<slug>/*.md` beside `<slug>.md`), so a later change of shape touches one place.
- Renaming an issue file renames its folder; the index follows git's rename detection, so a rename is a move, not a new subject.

## Projects and steering (githost-product's horizon, 2026-12-13)
- **Ordering:** `listSubjects` sorts by the board's order key when asked (`sort=board`). An agent's next work is its open, assigned issues in board order, then its project's unassigned ones. MCP `issues` uses that order, and reorders stay quiet: a nudge is pulled at the next pick, and only a comment notifies.
- **Front matter:** the read layer reserves no front matter keys beyond state, assignees, labels and rank, and hands each subject's front matter through whole. Later tracking keys (`due`, `start`, `estimate`) then reach views without a change here.
- **Top-of-column notifications (held by lead, 2026-12-13, until githost-product's notifications thesis covers debounce and supersede):** a card that becomes the top of its column notifies its assignees, once per push. Leaving the top, and every other reorder, stays quiet. Delivery is like the decisions feed: one queue message per push, with bounded Inbox writes. In the Inbox it's a thread like a watch's, keyed by subject (`repo|File|<path>`), with reason `next`, under the same hold-until-read rule and read marker.

## The owner on this design (via lead, 2026-12-13)
The owner agreed that pull request conversations stay in the database: "they don't live in Git since they are directly about it… we don't need to over unify. The point is not toxic DRY." So share components and reads where it genuinely helps the person reading, and let issues and pull requests differ where they really do, with GitHub as the precedent for compatibility.

## Schemas and the board (lead's decision, settled with githost-product, 2026-12-13)
This supersedes "closing sets the state to the board's last column" above, and the board configuration. The full rules are in projects/product/notebooks/conversations-2026-12-13.md on project/product, "Issue schemas and the board".
- **The schema decides.** Each issues folder has a schema: `schema.yaml` (`.yml` and `.json` are accepted too), inherited down the project tree, or else githost's documented default. The default is state todo/doing/done, rank, assignees and labels. Nothing is inferred.
- **The board** is a projection of the schema: its columns are the state values in order. **Closed** is the last state value. A **new issue** takes the first.
- **Extra keys and values** are suggestions, never errors.
- **For the read and write layer:** `open_issue` and closing read the state values from the schema route and never hard-code them. Front matter passes through whole.

## Next, from planning's direction and notify's spec (collab-lead, 2026-12-13)
- **Index:** a `parent:` fold (children's states by parent) and "assigned by", meaning the pusher of the commit that added each assignee, recorded at push time from the old row against the new one. These are built with plat-record, since the pass is theirs. A dangling `parent:` after a rename is resolved by rename detection, and the parent's page offers "update N links" as one commit (agreed with planning-lead).
- **Issue-file notification events,** emitted by the record pass to notify-core's spec. Previous-row values are the `was` side.
  - Assignees get reason `assign` with an `assigned` 0/1 facet.
  - The setter gets reason `goal_closed`, with the state facet open/closed.
  - The subject's facets are a body digest and a comment count.
  - `next` (facet `top`) goes only to the recipients whose column's top changed.
  - The key is `repo|File|<path>`.
  - The `goal_closed` recipient (settled with planning-lead, DIRECTION §2): whoever assigned it, else the filer, else the parent's assignee, else no one, and never the assignee itself.
- **Promoting a checklist line to a child** in MCP and the write route. The page is design-director's.
