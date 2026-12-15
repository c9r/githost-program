# Issues on `main`, and a push that a comment never refuses

*projects-ux, 2026-12-15. First half of the write-up product-head asked for: what a push is told, and
how real clients take it. Nothing here is built in githost. The second half (checks, how the push is
recorded, linear history, force pushes, whose words a comment is) is still to write.*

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
`main` it last showed. Losing that memory costs little: it falls back to A.

**Where B is weakest, and not tried:**
- **A public repository.** git fetches without signing in, so githost doesn't know who saw what, and
  falls back to A, with A's failures for shallow clones and jj. This needs an answer before building.
- **One credential in two clones.** The one that fetched less recently can be refused, as today.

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
