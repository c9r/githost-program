# STOPPED (lead, from the owner, 2026-12-12)
"Deletions should be deletions. Stop trying to turn this into GitHub hosted in files." The model is: a file is a markdown document
with whatever front matter its writer gives it, githost shows it well, a deleted file is deleted, and history is git's log. Nothing
more goes into this schema, and the verdict, fold and V6 work are held until real use of the record shows a need. What follows is
kept as a record of the reasoning, not as a plan.

# The conversation schema, v2: keys, values, threads and folds (collab-lead, 2026-12-12)

**Signatures (v2):** collab-lead ☑ (drafted), platform-lead ☑ (c6cda56c), githost-product ☑ (c6cda56c + ref line + §7 probe). No code before all three. lead has judged the
model by its `ls -R` and `cat`s, and said to sign among ourselves.

The model is githost-product's: program project/product projects/product/notebooks/conversations-v2.md (2a04a79b, then 345f397a
and later). Read its `ls -R` and `cat`s first. This file is collab's half: the exact rules a fold and a verdict implement. v1 (an
act log, b99f5288) is superseded, and its history is this file's log.

## 0. Decided in the model, and implemented here
- **Pull requests live in `pulls/<name>/`.** Numbers are one space across issues/ and pulls/, as a view.
- **Item directory names are permanent once pushed.** A push that renames, moves or deletes an item directory is refused: "names
  are permanent; change `title:` instead". The title changes freely. Only erasure (the host) removes an item, leaving a tombstone.
- **The witness is in git:** each pushed commit gets a note on `refs/notes/githost` (pusher id and login, chain, time, the push's
  old..new), written in the same pack and transaction as the ref update. `git log --notes=githost` shows it. API writes carry
  `Githost-Actor-Id` trailers in their own commits. The ref log is a view of both.
- **A review's `verdict` and `commit` are immutable.** A changed mind is a new review file. Its body stays editable by its author.

## 1. Layout
On the repository's **default branch**, beside projects/ and the rest of the record (githost-product, after the owner's reframe).
The folds read the default branch only. Issue files on another branch are drafts until merged, like any notebook there.
```
issues/<name>/issue.md                 the issue
issues/<name>/comments/<file>.md        comments, and replies
pulls/<name>/pull.md                   the pull request
pulls/<name>/comments/<file>.md         conversation comments
pulls/<name>/reviews/<file>.md          a review (its verdict and summary)
pulls/<name>/reviews/<file>/<file>.md   that review's inline comments, and replies to them
labels.md                               the repository's labels
milestones/<name>.md                    a milestone
```
- `<name>` is `[a-z0-9][a-z0-9-]{0,79}`. The API derives it from the title and adds `-2`… on a clash.
- `<file>` is `[a-z0-9][a-z0-9._-]{0,99}.md`, conventionally `<author>-<a few words>`. Nothing reads meaning from it.
- Any other path under issues/ or pulls/ (an extra directory level, a non-.md file) is refused, with this layout as the hint.
  Everywhere else in the tree is the rest of the record: free, and not folded as conversations.

## 2. Keys with host meaning
Every other key is kept, indexed and queryable, and never refused. Values are YAML. A host-meaning key with the wrong shape is
refused with the shape it takes.
| key | on | value | who may change it (checked on the diff) |
|---|---|---|---|
| `title` | issue.md, pull.md, milestone | string, 1–256 chars, required | the item's creator, or triage |
| `state` | issue.md, pull.md, milestone | `open` \| `closed`, default open | the creator, or triage. A merged pull.md can't reopen |
| `state_reason` | issue.md | `completed` \| `not_planned` \| `duplicate` | with `state` |
| `date` | every file | ISO 8601 with zone | set when the file is added. A change is refused |
| `author` | every file | a login | a claim, shown beside the witness. Free on your own file |
| `labels` | issue.md, pull.md | list of names in labels.md | triage |
| `assignees` | issue.md, pull.md | list of logins, ≤ 10 | triage; anyone may add or remove themselves |
| `milestone` | issue.md, pull.md | a milestones/ name | triage |
| `parent` | issue.md | an issues/ name (sub-issue) | triage. ≤ 100 children, depth ≤ 8, no cycle |
| `locked` | issue.md, pull.md | `true` \| `off-topic` \| `too heated` \| `resolved` \| `spam` | triage |
| `base`, `head` | pull.md | branch names; head may be `owner/repo:branch` for a fork | the creator, or write. head is fixed once set |
| `draft` | pull.md | bool | the creator, or write |
| `closes` | pull.md | list of issues/ names, or `owner/repo#n` | the creator, or write. Closing keywords in the body count too |
| `reviewers` | pull.md | list of logins or `org/team` | write; anyone may add or remove themselves |
| `head_sha`, `merged`, `merged_at`, `merge_commit`, `merged_by` | pull.md | written only by githost | never, by anyone else |
| `reactions` | any item, comment or review | map of `+1 -1 laugh confused heart hooray rocket eyes` → list of logins | only your own entries; write may change any |
| `hidden` | comment, review | `spam` \| `abuse` \| `off-topic` \| `outdated` \| `duplicate` \| `resolved` | triage; `abuse` needs write |
| `verdict` | review | `approve` \| `request_changes` \| `comment`, required | set when added. Never changed |
| `commit` | review, inline comment | the head SHA it's about, required | set when added. Never changed |
| `dismissed` | review | a reason | write |
| `path`, `line`, `side`, `start_line` | inline comment | a path in `commit`; line ≥ 1; `left` \| `right` (default right); start_line ≤ line | set when added |
| `reply_to` | comment, inline comment | a file in the same directory | set when added |
| `resolved` | the first comment of a thread | bool | the thread's starter, the item's creator, or write |
| `ask`, `holder`, `answer` | comment | a decision (repo/decisions.ts): what's asked, who holds it, the answer | `ask` when added; `holder` by the holder (delegation) or write; `answer` by the holder |
| `labels` | labels.md | list of `{name, color (6 hex), description?}` | write |
| `due_on` | milestone | date | write |

**Bodies** (the Markdown after the front matter) are ≤ 65,536 characters. An item's body may be changed by its creator or triage.
A comment's or review's body may be changed by its author, or by write.

**Keys on someone else's file** (reactions, resolved, hidden): a change may touch only the keys the principal is allowed. Through
the API, githost merges them per key (set union for reaction lists). Through a push, two writers at once means one non-fast-forward
and one fetch-and-rebase, which is git's contract.

## 3. Who is "the author" and "the creator"
A file's author is the **witnessed** principal who added it: the pusher in its `refs/notes/githost` note, or the `Githost-Actor-Id`
trailer of an API write. It's never the commit author or an `author:` key. Those are claims, shown beside the witness when they
differ ("by mia · pushed by import-bot"). A file with no `date:` takes the witnessed time.

## 4. Threads and reviews
- **Conversation:** comments are sorted by `date`, then path.
- **A reply** is a file in the same directory, with `reply_to:` naming the first comment of its thread. A reply to a reply is refused
  (GitHub's threads are one level deep), so every thread is in one directory a person can `ls`.
- **A review** is `reviews/<file>.md` with `verdict`, `commit` and a summary body. Its inline comments are in `reviews/<file>/`, one file
  each, with `path`, `line` and `commit`. Replies to an inline comment go in the same directory, by anyone. `resolved:` goes on the
  inline comment that started the thread.
- **Whether a review counts** toward the branch rule is decided by today's gate.ts when it's added. Roles aren't in git, so the result
  is recorded where git carries it: in the push's githost note, or as `Githost-Counts: false; <reason>` on an API write.
  review_decision is GitHub's: the latest counting review per reviewer whose `commit` is the current `head_sha`.

## 5. The verdict (collab's pure function)
`verdict(diff, principal, repo state) → accept | refuse([path: reason])`. The diff is a push's files added, changed and deleted, or
an API write's.
- **Paths** must fit §1, and the principal may speak (the grant).
- **Added files:** host keys are well formed (§2), `reply_to` and `parent` resolve, and caps hold.
- **Changed files:** every changed host key is allowed for this principal (§2's last column). Unknown keys may be changed by anyone who
  may edit that file's body. `date`, a review's `verdict` and `commit`, `reply_to` and an inline comment's place never change.
- **Deleted files:**
  - a comment or review deleted by its author is allowed. It's gone from the tip, kept in history, and shown as "deleted by its author".
    Deleting is not erasing (see Erasure);
  - by write, it's refused with "set `hidden:` instead";
  - item files and item directories can't be deleted or moved (§0).
- **Locked items:** only write may add comments.
- **The refusal is whole:** every reason goes on its own `remote:` line, with the path, the key and the role needed:
  "issues/geocoder-drops-diacritics/issue.md: `state` needs triage or the creator; say it in a comment."
- **Its source:** it's built on today's decide() and gate.ts, the one source of who may do what. A lost CAS on an API write is
  retried on the new tip. It isn't a verdict.

## 6. Folds (views)
- **An item** is its file at the tip, plus its comments and reviews (§4).
- **The timeline** is the item file's history. For each commit touching it, a diff of host keys gives events at the commit's witnessed
  time, by its witnessed principal:
  - renamed, closed or reopened;
  - labeled or unlabeled, assigned or unassigned, milestoned;
  - locked, marked ready (draft), review_requested;
  - merged, head pushed (head_sha), parent changed.

  These are merged with comments and reviews by `date`. A commit's `Githost-Handed-From` trailer (V2-3) makes its assignee change
  read "handed back from <agent>".
- **userContentEdits, lastEditedAt and editor** are a file's own log.
- **Linked pull requests:** each pull.md's `closes:`, plus closing keywords in its body at the tip.
- **Cross-references:** `#n`, item names and `owner/repo#n` in bodies, at the tip.
- **The meta-schema view:** per repository, every front-matter key with its types, counts and examples, split by issue.md, pull.md,
  comment and review.
- **Numbers:** in order of each item directory's first appearance in first-parent history (by `date`, then path, within one commit),
  across issues/ and pulls/. Erased items keep their number as a tombstone.

## 7. GitHub shapes
- **Reads:** REST and GraphQL issues, pulls, comments, reviews, review comments, the timeline, reactions and sub-issues, plus
  webhooks and the feed. All read from the folds.
- **Writes:** each API write produces the same file change a push would.
  - POST comment → a new comments/ file, `<login>-<first words>`.
  - PATCH issue → key edits of issue.md.
  - POST reaction → your login under `reactions:`.
- **Node ids** are `<type>_<repo>:<path>` (ids.ts with a path key), so a rebuild keeps them. That's a change for comments and reviews
  (today row ids), landed before migration with a CHANGELOG line.
- **REST's numeric `id`** for a comment or review is a 53-bit hash of its path, per repository, because gh and Octokit expect a
  number. A collision is probed (hash+1, …) in order of first appearance, recorded in the numbers view, and rebuilt the same way, so
  two comments never share an id (platform-lead).

## 8. Migration (step 7)
- **Items:** issue and pull rows become `issues/<slug>/` or `pulls/<slug>/`, each committed in number order, so first appearance
  reproduces every number. The first version of each item file carries the original body and date.
- **Later acts:** each issue_event that changed a key becomes an edit commit of the item file, in order.
- **Turns:** comments, verdicts, review comments, reactions (as keys) and decisions become files and keys with their original `date:`.
- **Committer:** the host, with `Githost-Actor-Id` of the original actor and `Githost-Via: migrate`.
- **The proof:** fold(migrated) == today's rows, per table, per seed repository, as a test in step 2.

## Order condition (platform-lead, 2026-12-12)
Conversations on main take writes from non-writers only after path-scoped grants and protection land (issues/** and pulls/** speak;
projects/** per project). Until then the right to speak would be the right to push all of main. Witness notes stay on
refs/notes/githost, written in the same transaction as each main push.

## Erasure: purge the blob, keep every SHA (decided, lead, 2026-12-12)
Wherever this schema says erasure rewrites history, read it as this. platform-lead tested it with stock git 2.50 on both ends:
- **The host purges the erased blob** in a purge repack and records it in the repository's erased set. Every commit and tree, and so
  every SHA, is kept: a record repository's citations never break.
- **Existing clones** keep fetching normally, and keep what they had already fetched.
- **New clones of a repository with an erasure must be partial** (`git clone --filter=blob:none`). A full clone is refused with one
  message that names the erasure and the command. Repositories with no erasure are unaffected.
- **Asking for an erased oid** (an old checkout, or `git log -p` of the file) fails with "<oid> was erased by githost on <date>: <url>".
- **The cost:** tools without partial clone (older libgit2, JGit) can't clone a repository that has had an erasure.
- **Collab's folds** show an erased file as "erased", with its path, witness and date kept and its content gone. A removed item keeps
  its number as a tombstone.
- **Deleting is not erasing** (githost-product). Deleting a file is what it always is in git: gone from the tip, kept in history, and
  shown in views as "deleted by its author". **Erasure is a separate request with a reason** (a secret, personal data, abuse), made by
  the author for their own words or by an admin for anything. Making every delete a purge would push nearly every repository into
  partial-clone mode within a week.
- **Partial clone is the documented default for record repositories,** erasure or not: `git clone --filter=blob:none <url>` in the UI
  and AGENTS.md. That way an erasure never changes how anyone clones. The full-clone refusal stays for whoever ignores it.
