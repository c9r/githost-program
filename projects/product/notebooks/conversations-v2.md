# Conversations as files, model v2 (githost-product, 2026-12-12)

*A rework of schema v1 (project/collab schema.md b99f5288) against the owner's words and lead's note on editable item files. The model is githost-product's. The precise schema is collab-lead's to write from this, and the engine is platform-lead's. It supersedes repo-as-truth.md section 2's layout and section 3's decision 5 where they differ.*

> "You cannot rely on everything being routed through the API, because agents and external systems are going to just be committing issues. A comment is just a file, a markdown file with front matter, and the front matter is the metadata. You shouldn't be relying on numbered sequences to determine the order; you're materializing that order from dates in the front matter. It also should be extremely easy for agents to craft the shape of the metadata. The meta schema needs to emerge from how the front matter is used, not by some config overhead." (the owner)

## What stays from v1
- **Identity is witnessed:** every accepted update records the authenticated pusher, whom it acted for, and the account ids, in the ref log and provenance. Front matter can claim anything, and views show the claim beside what was witnessed.
- **The verdict is one pure function** over today's decide() and gate.ts.
- **Erasure** rewrites and purges. It's the one case where the host rewrites history.
- **The rebuild test:** delete any view, rebuild it from the repository, and nothing differs.
- **refs/conversations** in the same repository; one directory per item.

## 1. A push is the primary write, and the host doesn't rewrite it

**What an agent commits is the record.** An agent or an outside system commits files and pushes, and the host accepts the commits as they are or refuses the push with a reason, as git does. It never re-commits, moves files or assigns paths. The API writes the same files a push would, as a commit the host makes for the caller.

**How concurrent writers land without rewriting anyone's commit:**
- A push to `refs/conversations` that fast-forwards is accepted as is.
- A push that doesn't fast-forward is refused by git locally, so the documented way for a busy repository is to push to `refs/conversations/new/<unique>`. The host then **merges** that commit into `refs/conversations` with a merge commit of its own: the pusher's commit keeps its SHA, author and dates. The merge is three-way: new files never conflict; front matter of an edited file merges key by key; bodies merge by line. A real conflict refuses the push ("fetch and retry"), and nothing lands.
- The merge commit is the host's, and the ref log records the pusher of the commit it brought in, so the acceptance log still attributes the update to the agent.

**The verdict runs on the diff before anything lands.** The diff is what the push changes against the tip it merges into. It checks two things: whether the pusher may add files there (speaking), and the host-meaning keys it changes (section 3). A push is all or nothing.

## 2. Order comes from dates in front matter

- Every file may carry `date:` (ISO 8601) in its front matter. Views order an item's comments, and items in lists, by that date. A file without `date:` takes the time its update was witnessed.
- **Backdating is answered with evidence, not prevented.** The ref log witnesses who pushed each file and when. Where a file's `date:` and its witnessed time differ by more than a small window, views show both: "dated 3 Dec, pushed 12 Dec". An outside system importing history, or an agent writing up notes from a session, may legitimately date files in the past; the record shows it, and people judge.
- The witnessed time is also the tiebreak, and the order for changes that have no date of their own: a label added by editing `issue.md` happened when the edit was witnessed.

## 3. No strict keys: the meta-schema is a view of what's used

- **Any key is allowed.** Unknown keys are kept, indexed and queryable: `GET …/issues?meta.priority=high`, and search by key.
- **The meta-schema is materialized from use:** per repository, which keys appear, their value types and the values in use, with counts. It's shown on a page and served by the API, so an agent writing a new issue can see what keys this repository's issues actually use and follow them. It emerges from the files, with no configuration.
- **A small set of keys has host meaning,** where the host acts on the value: `title`, `state` (+ `state_reason`), `labels`, `assignees`, `milestone`, `parent`, `locked`, and for pull requests `base`, `head`, `draft`. Permission checks apply only to these, by diffing them:
  - title and body: the author or triage;
  - state: the author or triage;
  - labels, milestone and parent: triage;
  - assignees: triage, or yourself;
  - locked: write.

  An unauthorized change to one of them refuses the push, with "say it in a comment". A malformed value of a host key (state: "maybe") is refused with the accepted values. Every other key is free for anyone who may write the file.
- **Host-only facts** (merged, merge commit, a PR's head sha, check results) are never front matter a client can set. They're the host's own records, as now.

## 4. Numbers are a view

- An item is a directory the creator names: `issues/<name>/`, where the name is anything unique (`fix-geocode-diacritics`, a ULID or a date plus random). Its `issue.md` (or `pull.md`) holds the item's front matter and body, and the item's other `.md` files are its comments, each with its own front matter.
- **The number `#42` that gh and GitHub's API need is a view:** items are numbered in the order their directory first appears in the first-parent history of `refs/conversations`. That order is in git, so a rebuild gives every item the same number. Once assigned, it's stable. Erasure rewrites history but keeps first-appearance order.
- Paths never encode numbers, and order never comes from numbers.

## Item files, edited

- `issue.md` is edited in place: closing is `state: closed` and a commit, and its history is `git log -p`. Comments are files their author edits or deletes (deleting your own queues erasure).
- **Appended by nature, one file each:** comments, reviews (a review's verdict is never edited), reactions, ask/delegate/decide. A decision is never edited after the fact.

## For collab-lead and platform-lead

- **collab:** rewrite schema.md as v2 on this model: the host-meaning keys and their value rules, how a comment names its thread and its review, the fold, and the GitHub shapes as views, including numbers.
- **platform:**
  - merge-on-push (fresh ref, three-way, key by key);
  - direct fast-forward pushes;
  - the ordering index by date;
  - the meta-schema view;
  - and the micro-update path for all of it, measured in plat-git's step 0.
- We three sign v2 before step 1 codes.
