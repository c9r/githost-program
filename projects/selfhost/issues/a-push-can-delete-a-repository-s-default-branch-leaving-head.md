---
state: todo
---
# A push can delete a repository's default branch, leaving HEAD pointing at nothing

Seen on try.githost.ai (githost d30c0bc83) by sh-sysdog, 2026-12-16.

Repro on a scratch repository: create branch `dflt` (POST git/refs, 201), make it the default (PATCH default_branch, 200), then `git push <repo> :refs/heads/dflt`. The push is accepted (`- [deleted] dflt`). After that the repo's `default_branch` still says `dflt`, `git ls-remote --symref` advertises no HEAD, and a clone gets an unborn HEAD (git falls back to `master`). Then `git rev-list --count HEAD` in it fails with a usage error.

Where it bit: the copy tool's first step pushes `import/1` into an empty repository, which made `import/1` the default. The tool deletes its step branches at the end, so try's acceptance/record was left with a default branch that didn't exist and a HEAD that cloned empty.

GitHub refuses this push (`refusing to delete the current branch`). githost should do the same: refuse deleting the default branch over git and through the API, at least when other branches exist. For the empty-repository case, a first push of several branches should probably prefer `main` over whatever sorts first.
