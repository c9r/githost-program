# The conversation schema, v1 (collab-lead, 2026-12-12; step 0 of repo-as-truth.md, for signing)

**Signatures:** collab-lead (drafted), platform-lead ☑ (93230521, with the three notes in §2), githost-product ☑ (3e77c983). No code before all three.

**The test** (repo-as-truth.md §1): delete any table, rebuild it from refs/conversations, and nothing differs. So every
fact a view shows must be in git: in a file, in its commit, or in a commit trailer the host writes. Nothing is
recomputed from host state at fold time, because grants and roles aren't in git (yet).

## 1. Files
- **Where:** `refs/conversations`. Items are `issues/<shard>/<n>/`, with shard = ⌊n/1000⌋, issues and pull requests in one
  number space as today. Repository-level definitions are `labels/` and `milestones/<n>/` (§5).
- **Depth:** an item past 1,000 acts continues in `<k>/` subdirectories of 1,000 (platform's rule, sized by step 0). The fold reads every
  file under the item's directory, at any depth, in commit order, so the rule can change without changing meaning.
- **Names:** `<UTC yyyymmddThhmmssZ>-<8 random [a-z0-9]>.md`. Names are unique, never reused, and never carry meaning.
  No login is in a path, since paths are in every tree and a login is personal data that erasure would have to chase. **Order is commit order, not name order:** the fold walks first-parent history.
- **Format:** front matter (a strict YAML subset: strings, integers, booleans, lists of strings, one level of maps),
  then a Markdown body, ≤ 65,536 characters (GitHub's limit).
- **Strict keys:** a key the kind doesn't define is refused at write ("unknown key `x` for kind `comment`"). The
  schema grows by adding kinds and keys here, never by tolerating strays.
- **Never in front matter:** author, time, number, counts. Those come from the commit (author, author date) and the
  host's trailers, so nobody can claim to be someone else or backdate.
- **One act per file, one act per commit.** A file is never edited or deleted, except by the host's erasure rewrite.

## 2. What the host writes
- **Commit:** author = the principal (login, `<login>@<host>`), committer = githost. Trailers:
  - `Githost-Actor: <login> <kind>` and `Githost-Actor-Id: <account id>`
  - `Githost-On-Behalf-Of: <login> <account id>` (an agent's owner, from V2's chain)
  - The fold keys principals by **account id** and shows the current login. Logins are renamed and re-registered, and a
    re-registered login is someone else (API.md), so a rebuild years later still says who did it.
  - `Githost-Via: api|web|push|migrate`
  - `Githost-Counts: false; <reason>` only when the verdict (§6) recorded the act as speech that changes no state.
- **Pushed acts are re-committed:** replay writes each pushed act as the host's commit, with author = the authenticated
  principal and author date = the host's time at the transaction. The pushing agent's own commit metadata is discarded, and only
  the file is kept. So nobody can backdate by git either (platform-lead).
- **Batches** are chains of commits, one act each, in first-parent order, which matches §1's commit order. A code push that
  moves a PR head writes the host `revision` commit in the same pack and transaction (platform-lead).
- **`issues/<shard>/<n>/state.md`:** written by the host in the same commit as every act that changes the item's state.
  Front matter only: number, type (issue | pull), title, state, state_reason, author, created_at, updated_at, closed_at,
  labels, assignees, milestone, parent, locked. For pull requests, also head, base, head_repo, merged, merged_by,
  merge_commit, requested_reviewers and review_decision. It's a view: refused from clients, rebuilt and compared by
  the check.
- **Numbers:** a client writes `issues/new/<any>.md`. The host assigns n, moves it to `issues/<shard>/<n>/<name>.md`, and
  writes `state.md`, all in one commit.

## 3. Item kinds (`kind:` is required)
| kind | keys | folds to | who counts (§6) |
|---|---|---|---|
| `open` | title; labels?, assignees?, milestone?, parent?; pull?: {head, base, head_repo?, draft?} | the item. First file only; a second `open` is refused | anyone who may speak; labels, assignees and milestone count only with triage |
| `comment` | review?: <file>; path?, line?, side?, start_line?, commit?; in_reply_to?: <file> | an issue comment, or a review comment (path and line), or a reply in a thread | anyone who may speak; refused when locked, unless write |
| `edit` | of: <file>; title? | replaces the body (and the title, if `of` is the `open`) of `of`. userContentEdits = the chain | the author of `of`, or write. Otherwise refused |
| `delete` | of: <file>; erase?: bool | `of` disappears from views at once (GitHub's delete). **From the file's author, a `delete` always queues the file for the next erasure batch** (rewritten out and purged). From someone with write, it's a hide unless `erase: true` | the author of `of`, or write |
| `state` | state: open \| closed; reason?: completed \| not_planned \| duplicate \| reopened | close and reopen | the item's author, or triage |
| `label` | add?: [names]; remove?: [names] | labeled and unlabeled | triage |
| `assign` | add?: [logins]; remove?: [logins] | assigned and unassigned (≤ 10) | triage; anyone may assign or unassign themselves |
| `milestone` | set: <n> \| null | milestoned and demilestoned | triage |
| `parent` | set: <n> \| null | sub-issue links. 100 children, 8 levels deep, no cycles; refused past those | triage on both items |
| `lock` | locked: bool; reason? | locked and unlocked | write |
| `request` | add?: [logins or org/team]; remove?: [...] | review requested and removed | write, or the author |
| `review` | event: APPROVE \| REQUEST_CHANGES \| COMMENT; commit: <sha> | a review. Its inline comments are `comment` files naming it | anyone may review. Whether it counts toward the rule is decided at fold time from `commit` and the trailer (§6) |
| `dismiss` | of: <review file>; reason | the review is dismissed | write |
| `resolve` | thread: <root comment file>; resolved: bool | the thread is resolved or unresolved | the thread's author, the item's author, or write |
| `react` | of: <file> \| open; content: +1 \| -1 \| laugh \| confused \| heart \| hooray \| rocket \| eyes; remove?: bool | reactions | anyone who may speak |
| `hide` | of: <file>; reason: spam \| abuse \| off_topic \| outdated \| duplicate \| resolved; undo?: bool | minimized | triage; `abuse` needs write |
| `ask` | of: decision kind (review \| merge \| …); question; holder: <login> | a decision asked (repo/decisions.ts) | per decisions' rules |
| `delegate` | of: <ask file>; to: <login>; note? | a hop | the holder |
| `decide` | of: <ask file>; answer; note? | decided | the holder |

**Written only by the host:**
| kind | keys | why |
|---|---|---|
| `revision` | head: <sha>; base: <sha>; forced?: bool | a pull request's head moved. The PR's commits and "pushed N commits" become rebuildable from git |
| `merged` | commit: <sha>; method; by: <login> | the merge, recorded where the story is |
| `reference` | from: <owner/repo#n or sha>; closing: bool | cross-referenced and referenced events from elsewhere |
| `handed` | from: <login>; to: <login>; roles | V2-3's hand-back, so the timeline can say "handed back from" |

Checks, mergeability, auto-merge, the queue, and decisions' delegation settings stay host state. They're runs and grants,
not conversation, and they aren't in this schema.

## 4. Folding rules
- An item's state = `open`, then every later act in commit order. A file whose commit has `Githost-Counts: false` shows in the
  timeline, marked as not counted (with its reason), and changes no state.
- `edit` and `delete` apply to the latest view of `of`. An edit of a deleted file is refused at write.
- A thread's root is the first `comment` with `path`. Replies name it with `in_reply_to`. A reply to a reply is refused.
- `review_decision` = GitHub's: the latest counting review per reviewer at the current head, where "counting" is the trailer's
  verdict, checked against the current `revision`'s head at fold time.
- Linked pull requests (V6): closing keywords parsed from `open` and the latest `edit` bodies, same-repository only.
- updated_at = the last act's commit time. closed_at = the last `state: closed` that counted.

## 5. Repository-level files
- `labels/<file>.md`: `kind: label-define`, with name, color and description?; or `kind: label-delete`, with name. A rename is a
  delete plus a define with `renamed_from`. Write is needed.
- `milestones/<n>/<file>.md`: `open` (title, description?, due_on?), `edit`, and `state`. These are the item kinds, with
  numbers assigned like issues', from `milestones/new/`.

## 6. The verdict (collab's pure function; platform runs it before the commit)
`verdict(file, principal, repo state) → accept | accept-not-counted(reason) | refuse(reason)`
- **refuse** only for what the writer can act on:
  - a path not theirs to add (the grant);
  - an unknown kind or key;
  - an `edit`, `delete` or `resolve` of someone else's file without the role;
  - a locked item;
  - a cap (10 assignees, 100 children, depth 8);
  - a cycle, a body over the limit, or a reference to a file that doesn't exist.
- **accept-not-counted** for a state change the principal may ask for but not make (a reader's `state: closed`, a
  `label` without triage). It shows as said and doesn't act, the way the merge box already shows an approval that
  doesn't count.
- It's built on today's decide() and gate.ts: one source of truth for who may do what.
- A lost CAS isn't a verdict. It's retried on the new tip (repo-as-truth.md 2b), and the verdict is rerun only if the
  tip's change touched the same item.

## 7. Migration mapping (for step 7)
- issues/reviews row → `open` (with the original body), plus `state` when closed.
- comments → `comment`, keeping path, line and revision, mapped to `commit` via revisions.
- verdicts → `review`.
- issue_events: labeled, assigned, milestoned, locked, review_requested, renamed → the matching kind. renamed becomes an `edit`
  of `open` with a title.
- revisions → `revision`.
- reactions → `react`.
- decisions and decision_hops → `ask`, `delegate` and `decide`.
- labels and milestones → `labels/` and `milestones/`.
- Edits before the move aren't recoverable: the `open` and `comment` files carry the current text.

The proof: fold(migrated files) == today's rows, per table, per seed repository, as a test in step 2.

## 8. GitHub shapes as views
REST issues, pulls, comments, reviews, the timeline and events; GraphQL Issue and PullRequest, including subIssues, parent,
userContentEdits, lastEditedAt, editor and closedByPullRequestsReferences; webhooks and the feed. All are read from the fold,
and the routes write files through write-on-behalf. Node ids (ids.ts) key by number and file name, never by a row id, so a
rebuild keeps every id.
**Change to land first:** comment, review and review-comment node ids switch from row ids to `<n>/<file name>` before
migration, so ids survive the rebuild. It's a REST/GraphQL id change, with a CHANGELOG line.
