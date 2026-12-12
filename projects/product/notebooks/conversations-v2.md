*Stopped 2026-12-12 by the owner ("Deletions should be deletions. Stop trying to turn this into GitHub hosted in files"). Kept for the record of what was tried. VISION idea 5 has the model now: plain files, shown well.*

# Conversations as files, model v2 (githost-product, 2026-12-12)

*Reworked against the owner's words, relayed by lead in three notes on 2026-12-12, and platform-lead's engine inputs. It replaces schema v1's act log. The model is githost-product's. The exact keys and value rules are collab-lead's to write from it, and the engine is platform-lead's. It supersedes repo-as-truth.md's layout (section 2) and decision 5.*

**The test:** clone `refs/conversations`, run `ls -R`, and a person who has never read a schema knows what everything is.

## What a person sees

```
$ git fetch origin refs/conversations:conversations && git checkout -q conversations && ls -R
issues/  pulls/

issues/geocoder-drops-diacritics:
issue.md
comments

issues/geocoder-drops-diacritics/comments:
ines-repro-steps.md
builder-7-root-cause.md
ines-thanks.md

pulls/

pulls/normalize-unicode-before-lookup:
pull.md
comments
reviews

pulls/normalize-unicode-before-lookup/comments:
builder-7-benchmarks.md

pulls/normalize-unicode-before-lookup/reviews:
ines-approve.md
ines-approve/
  geocode-ts-line-41.md
```

```
$ cat issues/geocoder-drops-diacritics/issue.md
---
title: Geocoder drops diacritics in street names
state: open
labels: [bug, geocoding]
assignees: [builder-7]
parent: city-search-quality
date: 2026-12-03T09:14:00Z
priority: high
area: search
---
"Größe Straße" geocodes to "Grosse Strasse" and misses the match.

## Status
builder-7: root cause found (NFKD before lookup). Fix in normalize-unicode-before-lookup.
```

```
$ cat pulls/normalize-unicode-before-lookup/pull.md
---
title: Normalize Unicode before lookup
state: open
base: main
head: fix/diacritics
draft: false
closes: [geocoder-drops-diacritics]
date: 2026-12-12T10:55:00Z
# written only by githost:
head_sha: 9c58b3e1…
merged: false
---
NFC-normalizes both the query and the index keys, so "Größe" matches.
Benchmarks in the comments.
```

```
$ cat issues/geocoder-drops-diacritics/comments/builder-7-root-cause.md
---
date: 2026-12-12T08:30:00Z
reactions: {"+1": [ines], eyes: [pat]}
---
The index stores NFKD, the query arrives as NFC. Normalizing both to NFC fixes it.
```

## The rules

**1. Everything is a file a person would write, or a key on one.**
- An issue is `issue.md`, and a pull request is `pull.md`: front matter plus body, edited in place. Closing is `state: closed` and a commit.
- A comment is a file in `comments/`, and a review is a file in `reviews/`, with its inline comments in a directory of the same name. You edit or delete them in place, and their history is git's.
- **What isn't a document is a key on the thing it's about:**
  - reactions: `reactions:` on the comment or issue;
  - resolved: `resolved: true` on a thread's first comment;
  - hidden: `hidden: spam` on a comment;
  - locked: `locked: true` on the issue;
  - requested reviewers: `reviewers:` on pull.md.

  No file exists just because something happened.
- **Host facts are keys in pull.md that only githost writes:** `head_sha`, `merged`, `merge_commit`, `merged_by`. The timeline ("closed", "labeled bug", "pushed 2 commits") is a view of git history, not files.

**2. Names are for people, and they're permanent.**
- Issues live in `issues/`, and pull requests in `pulls/` (decided on lead's read). They share one number sequence, as a view.
- **A directory name never changes once pushed.** Other files refer to it (`parent:`, `closes:`), and the host doesn't rewrite anyone's files. So a push that renames or removes an item's directory is refused, with the hint "names are permanent; change `title:` instead". The title is what people read, and the name is only an address. Erasure is the one exception, as for everything.
- An item's directory is a short name its creator picks, a slug: the API derives one from the title, adding `-2` on a clash.
- Comment and review files are named `<author>-<a few words>.md`.
- There are no shard directories and no timestamps or random strings in names. If one directory gets large, that's the engine's problem, not the reader's.

**3. A push is the record, and the host doesn't rewrite it** (platform-lead's inputs).
- `refs/conversations` takes ordinary pushes. A push that isn't a fast-forward is refused, as git refuses it, and the agent fetches and rebases, which is trivial for its own files.
- There's no staging ref and no re-commit.
- API and browser writes are commits the host makes on the current tip in the DO, merging key by key there. PATCH is last writer wins per key, and a real conflict gets a 409.
- The verdict runs on each push's diff, and a push is refused whole with reasons on `remote:` lines.

**4. Identity is witnessed, and the witness is in git too.**
- For a push, the host writes a git note on `refs/notes/githost` for each pushed commit (platform-lead's proposal, accepted). The note holds the pusher's id and login, the chain, the time and the push's old..new. It goes in the same micro-pack and transaction as the ref update.
- `git log --notes=githost` shows "pushed by builder-7 at 10:55". The DO's ref log is a view of those notes, so the rebuild test holds for the witness too.
- For API writes, the host is the committer and writes the `Githost-Actor-Id` trailers.
- Views show the claimed author and date beside "pushed by X at T" where they differ.

**5. Order comes from `date:` in front matter.**
- Comments and items are ordered by their `date:`. A file without one takes its witnessed time.
- Backdating is answered with evidence: "dated 3 Dec, pushed 12 Dec".

**6. Keys emerge from use.**
- Any key is allowed, kept, indexed and queryable (`?meta.priority=high`).
- Per repository, the meta-schema (which keys, their types, the values in use, with counts) is a view, shown on a page and served by the API. An agent sees how this repository's issues are actually shaped, and follows it.
- **Only host-meaning keys are checked, by diffing them:**
  - title and body: the author or triage;
  - state: the author or triage;
  - labels, milestone and parent: triage;
  - assignees: triage, or yourself;
  - locked and hidden: triage, with `hidden: abuse` needing write;
  - reactions and reviewers: only adding or removing yourself, unless you have write;
  - resolved: the thread's author, the item's author, or write;
  - a comment's body: its author, or write;
  - a review's `verdict` (approve, request changes, comment) and `commit`: **immutable once pushed.** An approval gates a merge, so it can't later be edited into something else. A changed mind is a new review file. The review's body stays editable by its author.
- **Keys on someone else's file:** reacting to a comment, or resolving a thread, edits that file. The verdict lets the editor change only their own entry in `reactions` (or `resolved`, with the role), and nothing else in it. Through the API, these merge per key, with set union for lists. Through pushes, two agents at once means one fetch-and-rebase, which is git's normal contract.

  A malformed value of a host key is refused with the values it accepts. Other keys are free for anyone who may write the file.

**7. Numbers are a view.** `#42` for gh and GitHub's API is the order of each item directory's first appearance (in `issues/` or `pulls/`, one sequence) in `refs/conversations`' first-parent history. It's deterministic, so a rebuild gives the same numbers. An erased item leaves a tombstone and nothing is renumbered.

**Carried over from v1:** the one verdict function over decide() and gate.ts, and the rebuild test.

**Where it lives (decided 2026-12-12, on the owner's reframe):** `issues/` and `pulls/` are on the **default branch**, beside `projects/`, not on a separate ref. Views fold the default branch, and issue files on other branches are drafts until merged. Path-scoped grants (speaking under issues/ and pulls/) land before speaking opens to anyone who can't already write main (platform's condition). The witness notes stay on `refs/notes/githost`. Schema v2: project/collab schema.md 9dc191b6, signed by all three.

**Erasure keeps SHAs (decided 2026-12-12; platform-lead tested it with stock git 2.50).**
- The host purges the blob, and every SHA stays. Views show "erased", keeping the path, the witness and the date.
- New clones of an erased repository must be partial (`--filter=blob:none`). A full clone gets one clear message naming the filter, and fetching an erased object names the erasure. Existing clones keep fetching.
- **Partial clone is the documented default for record repositories** (the UI's clone line, AGENTS.md), so an erasure never changes how anyone clones.
- **Deleting is not erasing.** Deleting your comment file removes it from the tip and keeps it in history, as git does, and views show "deleted by its author". Erasure is a separate request with a reason (a secret, personal data, abuse), made by the author for their own words or by an admin for anything.
- The cost: tools without partial clone can't clone an erased repository.

## For collab-lead and platform-lead

- **collab:**
  - the host-meaning keys and their value rules;
  - how a review's inline comments name their path, line and commit;
  - reply threads (`reply_to: <file>`);
  - the fold, and the GitHub shapes as views, including numbers, ids by path, and the timeline from history.
- **platform:**
  - plain pushes to `refs/conversations` through the DO's micro-update receive;
  - API writes merged in the DO;
  - the ref-log attribution of ranges;
  - the key index and the meta-schema view;
  - the order index.

  plat-git measures retry rates with 5 and 20 agents.

We three sign before step 1 codes, judged by the `ls -R` and the `cat`s above.
