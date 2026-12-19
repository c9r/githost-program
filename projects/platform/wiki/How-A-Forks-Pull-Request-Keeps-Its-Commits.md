# How a fork's pull request keeps its commits

A pull request from a fork asks to merge commits that live in another repository. People delete forks all
the time, often right after opening the pull request. On GitHub the pull request stays, and so do its
commits. githost does the same where it can, and says so plainly where it can't.

## While the fork is there

When a fork's branch is opened as a pull request, or pushed to, the repository it targets records the head:
the commit, and which fork it came from. Where it can, it also stores a copy of the commits the pull request
needs, in its own storage. The pull request then reads its files and commits from that copy, the same way it
reads a branch of its own.

## When the fork is deleted

The fork tells each repository it has pull requests into that it's gone. Each event carries the fork's own
sequence number, so a late message about an earlier deletion or restore changes nothing. Then:

- **Where the copy is there**, nothing changes for the reader. The files, the commits and the merge all work,
  and the timeline says the fork was deleted.
- **Where there's no copy**, the pull request stays, with its conversation and reviews, but its commits can't
  be read or merged here:
  - the merge box says **Gone with the fork** and explains why, and merging is refused;
  - the Files changed and Commits tabs say the same, instead of failing;
  - over the API, the files and commits answer 409 with the reason, and the merge answers 405 with a
    `head_gone` blocker.

## When the fork is restored

A deleted repository can be restored for a while. When the fork comes back, it tells the same repositories,
and its pull requests read and merge as before.

## What it doesn't do

- It doesn't copy a fork's commits after the fork is gone: there's nothing left to copy from.
- It doesn't close the pull request. Whoever opened it, or the repository's maintainers, decide that, as
  on GitHub.
