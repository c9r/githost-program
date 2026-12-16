# Issues on `main`, and a push that a comment never refuses

*projects-ux, 2026-12-15. What a push is told, tried with real clients, and then what happens to it in
githost, worked out from the code at 34ee57354. None of it is built.*

## What to tell a push

Before git sends a push it asks the server where `main` is, and compares that with what it has. That
question is separate from a fetch's, so githost can answer it differently. I tried two answers.

**A. The newest commit that isn't an issue's.** This is what I proposed first. **It doesn't hold up:**
- **A shallow clone can't push** once a comment is newest. It has only the comment's commit, so the
  code's commit is unknown to it: "fetch first". Agents and CI often clone this way.
- **jj can't push**, before or after fetching. It always says what it expects `main` to be, and the
  answer never matches: "stale info". Fetching again doesn't help.
- `git push --force-with-lease` fails the same way after a fetch.

**B. `main` as this credential last saw it, when only issue commits have come since.** "Saw" is its
last fetch, or its own last push. If anything else has come since, the answer is the real `main`, and
the push is refused as today. **This is the one I'd build.**

| | A: the code's tip | B: what you last saw |
|---|---|---|
| git, a comment landed, never fetched | goes through | goes through |
| git, again without pulling | goes through | goes through |
| git, comment fetched but not merged | goes through | refused; goes through after `git pull` |
| git, pulled (merge or rebase) | goes through | goes through |
| git, somebody else's code is ahead | refused, rightly | refused, rightly |
| git `--force-with-lease`, comment fetched | refused | goes through |
| git, shallow clone, then again after another comment | refused | goes through, twice |
| jj 0.48, never fetched, then again | refused | goes through, twice |
| jj, fetched and built on the comment | refused | goes through |
| isomorphic-git, never fetched, then again | goes through | goes through, twice |

After every push `main` held every comment and every push that had gone through.

**So what a person would be told is: if you haven't fetched since, a comment never refuses your push.**
The one refusal left is when you already have the comment and haven't merged it, and `git pull`, which
git suggests, settles it.

**What B needs that A doesn't:** githost has to remember, for each credential and repository, the
`main` it last showed. It only chooses what to tell the push, and never decides whether the push is
allowed. Where githost isn't sure (no record, a fetch without signing in, a first push), it shows the
real `main`, so the worst is today's refusal. (Decided with product-head and rev-authority. My first
draft fell back to A, which would have brought back A's failures for shallow clones and jj.)

**rev-authority's conditions for building it:**
- The branch is read again inside the transaction. Only issue commits may have come since, judged by
  what they change and not only by their mark. Path limits, checks and hooks judge the joined result.
- A force push can't drop a comment, with its own test in githost.
- One credential on several machines ends at worst in an ordinary refusal that a pull fixes.
- One row per credential, repository and branch, written only when it changes, and removed with the
  credential.
- The push's answer says that githost joined it, and to which commit.

**Where B is weakest:**
- **A public repository.** git fetches without signing in, so githost doesn't know who saw what, and a
  comment can still refuse a push there. git's `http.proactiveAuth` makes it sign in from the start, and
  githostd and the clone command could set it. It's in git 2.50's manual. Not tried, and I haven't
  checked which version brought it.
- **One credential in two clones.** Tried: the clone that fetched less recently can be refused with
  "fetch first". A pull and a push then work, and nothing is lost.

**`option new-oid`** (platform-lead's idea: the server says where the branch ended up). With git
2.50.1 it makes things worse: git tries to point `origin/main` at a commit it doesn't have, prints an
error, and leaves it behind. It should stay out.

## How it was tried

`server.ts` stands in for githost over HTTP: two bare repositories, one for fetches and one for
pushes, and a list of which commits are issues'. `clients.sh` runs the cases. Each client has its own
credential. git 2.50.1 (Apple), jj 0.48.0, isomorphic-git. GitHub Desktop and editors run git, so I
expect git's rows for them, but didn't try them. libgit2 wasn't tried, and gix hasn't been looked at.

## Reading the history

The pushed commit is the join's first parent. `git log --first-parent` then shows the code, the joins,
and any comment somebody built on. It leaves out comments that were joined.


# The commit you pushed is the one that counts

product-head's condition: it has to count for builds, checks, watches and the push's answer. **I think it
can.** Every ref write goes through one function (`RefsOps.apply`), and checks are read through one file
(`ci-sql.ts`). This comes from reading the code, not from a trial.

In what follows, you last saw `main` at **B**. Comments have moved it to **T**. You push **P**, and githost
makes **J**, the join of P and T, and moves `main` from T to J.

## One rule for checks: an issue commit has the checks of the code under it

githost keeps, for each commit it writes for an issue and each join, the code commit it stands for: J
stands for P, and a comment on top of P stands for P too. Checks are read and written through that. So
`main` shows P's checks whatever is said on an issue afterward, and a status reported on J lands on P.

**This is needed even without joining, and it should be built first.** githost starts no builds for a
comment it commits for someone who can't push. From reading the code, that does this today:
- **On `main`**, the newest commit has no checks once somebody comments.
- **On a branch with an open pull request** (an issue on a project's branch, from issue-branch-2), one
  comment gives the pull request a head with no checks, and none will start. Required checks then
  block the merge until somebody pushes. It also drops approvals where the rule dismisses stale ones (the
  default for a migrated rule), turns off auto-merge if somebody else turned it on, and takes the pull
  request out of the merge queue.
- **With a merge queue**, a comment on `main` rebuilds every group.
- **With "branches must be up to date"**, a comment on `main` puts every pull request behind.

The rule settles the checks. For the rest, a move that only brings issue commits has to be a quiet one:
the pull request's head follows, and its approvals, auto-merge and place in the queue stay. The
queue and "up to date" compare code commits. **For rev-authority to judge:** an approval would then stand
for a head holding a comment the reviewer didn't see.

## What each thing is told

| | Told |
|---|---|
| Builds (`github.sha`, `event.before`) | P, and B |
| The `push` webhook | `before` B, `after` P: your commits, and no comments. A new field names J |
| A `push` mod, and path limits | B to P, which is what you changed. The mod doesn't judge the joined comments |
| Watches, the feed, overlapping work | One push, by you, B to P |
| Comments that were joined | Nothing new: each was heard when it was written |
| "Fixes #14" | Your commits only, as today |
| The ref log | One entry, by you: T to J, naming P |
| The push's answer | That githost joined N comments, and J |
| The repository page's newest commit | P |

**Where it still shows:** `GET /branches/main` and `git ls-remote` give J. A tool that compares what it
deployed with `main`'s tip sees a difference after every comment. Issues on `main` already do that
without joining.

## Where the join is made

The engine makes it while it checks the push, since that needs the objects. The commit then reads `main`
again in its transaction. If only another comment came, it joins once more. After that the push is told
to push again. That adds at most two engine calls to a push, a fixed number. A push that changed the same
issue file as a waiting commit is refused, as today. A new comment is a new file, so it can't
conflict.

## Two decisions

- **Require linear history: the rule keeps its meaning, so nothing is joined.** A join is a merge commit,
  and the rule says there are none. Replaying the comments on top of P would avoid the merge, but it
  drops commits people already fetched. So under this rule a comment can still refuse a push, and the
  setting should say so. It's off by default. *(For product-head: this is the one exception to the
  promise.)*
- **A force push keeps every comment you hadn't seen**, joined the same way. What you had seen and left
  out is your doing, as today. Where githost isn't sure what you saw, it keeps them all. Taking words out
  for good is what erasing is for.

## Order

1. Checks through the code commit, and quiet moves. It fixes the problem above on its own.
2. What each credential last saw, and the answer to a push (with plat-d1).
3. The join, the record of it, and force pushes.

**What this rests on that I haven't checked:** that the engine's merge can join only issue files at a
push's speed on a large repository.

## Agreed since (2026-12-15)

**product-head:** linear history joins nothing, and the setting says "With this on, a new comment can refuse a push until
you pull." A force push keeps comments you hadn't seen, and its answer says it kept them.

**rev-authority, for what leaves checks and approvals alone:** githost made the commit through an issue route and recorded
that as it made it; its paths were checked then; and every commit between the approved head and the new one is like that.
Never by message or author, and never for a pushed commit.

**plat-d1, for the join:**
- The first join happens inside the receive-pack engine call, at no extra cost. A second is one more engine call and one
  more commit: at most 8 of 16 calls. `POST /git/receive` declares 4 and its comment says 6; rev-git corrects it.
- The commit must be able to answer "join again" without using up the receive, with a grant that includes the new comment's
  pack. The join's objects must be in a pack recorded in the same transaction.
- The client's old value is B, not the real tip. Check that B is what we showed this credential and that only issue commits
  lie between, swap against the real tip, and keep B for builds and webhooks.
- Mods that judge only B→P disagree with rev-authority's "hooks judge the joined result". Settle that with them first.
- Decide what a push of several refs does. Perhaps only the default branch joins.
- Answer `ok refs/heads/main`, with a `remote:` line naming the join and the number of comments.
- Count the writes "last seen" costs on fetches of a busy repository before building it.
