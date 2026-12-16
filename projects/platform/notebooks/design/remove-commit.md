# Removing a commit for good (design)

port-backup-auth, 2026-12-15. For rev-authority and platform-lead to read before anything is built.

## What it's for

Someone pushed a secret, changed it at whoever issued it, and rewrote history without it. They want the
old commit gone. They know one SHA. They can't be expected to know what keeps a commit in githost, so
they say "remove this commit", and githost lets go of it everywhere it can and names what it can't.

Today they can only remove kept tips. That isn't enough: reclaim keeps all of these (`ROOTS` in each
aspect's `-sql.ts`; `reclaim.test.ts` "A root of every aspect that owns one" checks each):

| What holds it | Until | What removal does |
|---|---|---|
| A branch or tag | it moves | **Names it.** Only a person decides what a branch should be. |
| A kept tip | 90 days, or removed | Removes it. |
| An open pull's head or base | it's pushed to, or closed | **Names it.** Force its branch, or close it. |
| A closed or merged pull's head, base, merge | never | Lets go (below). |
| A merge queue entry | it lands or leaves | **Names it,** with its pull. |
| An open decision's head | it's decided | **Names it.** |
| A draft release at a commit | published or deleted | **Names it.** |
| A fork that has it | the fork lets go | **Says a fork has it,** and how many. It names only forks the person can read. |

## The shape

1. **Ask.** `POST …/commit-removals {sha}`, and a page in settings. It starts one engine job and answers
   202 with the removal's id.
2. **Look.** The job gets every root, each with what it belongs to, and answers which of them reach the
   commit. One walk over the commit graph marks the commit's descendants, so it doesn't cost a walk a
   root. The roots and the answer are R2 objects, as reclaim's are: no list of them is held in the object
   or crosses a request.
3. **Show.** The page lists what will be let go and what's in the way. Nothing has changed yet. While a
   branch, tag, open pull, queue entry, decision or draft holds it, the button isn't offered: letting go
   of a hundred merged pulls while `main` still has the secret costs their diffs and gains nothing.
4. **Confirm.** `POST …/commit-removals/:id/confirm`. A queue step lets go of a fixed number of pulls and
   kept tips at a time, in the foreground, then asks for reclaim (`askReclaim`).
5. **Check.** When reclaim settles, the same job runs again. The removal ends **gone**, or **still held**
   with by what: something may have been pushed meanwhile. It never says gone without looking.

Every request and step makes a fixed number of calls, whatever the repository's size.

## The same secret under another SHA (platform-lead's case)

A rebase or a cherry-pick leaves a second commit, no descendant of the first, with the same file. So the
look also asks about content, and "gone" is about that too:

- It takes the files the commit brought in: each blob in its diff from its parents, with its path.
- It walks from the roots that *don't* reach the commit, and says which of those blobs they still hold,
  by path, with one holder of each ("`config/prod.env`, also in pull request #41"). That's one walk of
  all objects, about what a scan costs.
- **It tells, and doesn't decide.** A history rewritten properly still has every harmless file the commit
  brought in, so finding one isn't a failure. The person knows which file had the secret. The page asks
  them to look for it in the list, and each holder links to removing that commit too.
- The check after reclaim asks the same, so the removal ends with both answers: the commit is gone, and
  which of its files are still here.
- **What it can't see:** the secret in a file that differs by even one byte is another blob. The page says
  so: "We looked for exact copies of these files, not for the secret itself."
- A commit that brought in more files than a fixed most (to be set when measured) is checked up to that
  many, and the page says how many it didn't check.

## A pull that has let go

It keeps its title, conversation, reviews, and who merged it and when. `commits_removed_at` is set, it
stops being a root, and its Commits and Files tabs say its commits were removed, by whom and when. Its
branch can't be restored, and it can't be reopened. Its SHAs are left out for who can't write.

**Review comments hold copies.** `diff_hunk` on a comment is the diff's own text, so it can be the secret
itself. Letting go of a pull clears the hunks of its comments too.

## Who may

An administrator of the repository, in a session they signed in to. Never an agent or a token: it can't
be undone (rev-authority). It's recorded as a kept tip's removal is, with who and when. The record can't
say which SHA, so it says how many pulls and tips let go. The removal's own row holds the SHA while it
runs, readable by administrators, and drops it when it ends.

## What it doesn't reach, and the page says so first

- **Anyone who already fetched it.** Change the secret where it was issued. That comes before all of this.
- **Words people wrote:** a title, a comment, a merge message, an issue that quotes it. They can edit those.
- **CI logs and artifacts** that printed it. They're deleted by run.
- **Forks.** A fork's owner removes it there. While a fork lists the old pack, the bytes stay stored, but
  the base stops serving them.

## Not checked, and would change this

- That marking descendants over the whole graph is cheap enough on our largest repository. The scan
  already walks every object, so I expect this to cost less than a scan. The look for copies is a walk of its
  own, about a scan's cost. Both to be measured first.
- That a route can tell a signed-in session from a token at the Repo. If not, the api front must.
- That the base stops serving an object once its own packs are rewritten while a fork still lists the old
  one. It follows from reclaim-ops.ts's comment on forks; there's no test I know of.
- Whether review versions, the search index or the read caches keep hunks or file text past the rewrite.

## Order

The engine's job, with its measurement on the full-size copy. Then the removal in Repo with its tests.
Then the page and docs. The engine part needs a new image, so it should share one with plat-pack's work
on what clones carry.

**Dropped:** letting a kept tip's removal also let go of pulls. It would take away merged pulls' diffs as
a side effect of something people do for other reasons.
