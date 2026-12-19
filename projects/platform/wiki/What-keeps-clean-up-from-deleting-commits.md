# What keeps clean-up from deleting commits

githost stores each push as a pack in R2. Some of what's stored stops being needed: a branch is force-pushed, a tip's time for restoring runs out, or someone removes a commit for good. Clean-up finds those objects and writes packs without them. It's the only part of githost that deletes git objects on purpose, so a mistake in it loses someone's work. This page is about what prevents that, and why.

The code is `apps/repo/src/packs/reclaim-ops.ts` (what to do and when) and `crates/engine/src/reclaim.rs` (the walking and writing).

## The three steps

1. **Scan.** The engine walks everything reachable from the repository's roots and counts, in each pack, what nothing reaches. It changes nothing.
2. **Rewrite.** For a pack with enough to drop, the engine stores a new pack without it. The old one is still in use.
3. **Swap.** In one transaction, the repository lists the new pack in place of the old one. A while later the old one is deleted from R2.

Until the swap, nothing is lost whatever goes wrong. So the checks that matter most are right before it.

## What counts as a root

A root is a commit the repository has to keep, with everything it reaches. Branches and tags are the obvious ones. These are easy to forget:

- tips a force push or deletion replaced, for as long as they can be restored
- a pull request's head, base and merge commit, and the stored head of one from a fork
- the merge queue's heads and groups, an open decision's head, and a draft release's target
- objects made through the API that no branch has reached yet

Each part of the code that owns such a table exports its own `ROOTS` queries, and `ROOT_QUERIES` in `reclaim-ops.ts` joins them. **If you add a table or column that refers to a commit, ask whether it's a root.** If it is, it needs a query there and triggers for the log described below.

## Why there's a list, and a log

Clean-up used to read every root for every job. That was safe, and it got slower with every branch and pull request the repository had ever had. In a simulated busy hour it read 2.4 million rows, to ask a question whose answer had hardly changed.

Now the repository keeps a list of its roots. Triggers on every root table log each change, and a job first brings the list up to date from the log. We use triggers rather than calls in the code that writes, because the next person to add a write won't know to make the call.

The price is that a change nobody logs stays wrong. Reading everything each time corrected itself, and a list doesn't. Two things make up for that:

- **A test** reads the tables out of the root queries and fails if one lacks its triggers. Rebuilding a table in a migration drops its triggers without a word, and the test catches that too.
- **A check before each swap** compares the whole list with the root queries. If they disagree, the old pack stays, the log has an error, and the list is made again from the tables. Nobody has to step in, and the commit can be read throughout.

The check was nearly placed later, before the old pack's deletion. Before the swap is better: there's nothing to bring back, and no secret someone asked to remove waits longer. The list also can't change while a rewrite runs, so what's checked is exactly what the rewrite used.

The check earned its place before it shipped. While the list was in review, another change made stored fork heads a root. Both changes were right on their own, and together they would have lost commits.

## Other rules that look odd until you know why

- **A root that moves during a rewrite refuses the swap.** The rewrite is kept and picked up again a minute later, walking only what moved. Trying again at once meant that on a repository pushed to all day, clean-up never stopped.
- **The list is read before the packs.** Then every root in it has its objects in a pack the job was given. The other way round, a push landing in between looks like a commit with nothing behind it.
- **A repack never drops an object nothing reaches.** It only merges packs and removes duplicates, so a push in progress can rely on what it saw.
- **A missing object under a root fails the job.** The engine can't know what it would have led to, so it doesn't guess.
- **The old pack stays for a while after the swap,** because a clone that started before it may still be reading it.

## If you change this

Don't trust a green test run alone. Run githost, push to it for a while with force pushes among them, wait for a rewrite to swap, and clone it again with `git fsck`. Tests here use a stand-in for the engine, and some of the worst faults were in how the two fit together.
