# Hooks judge the write routes

hooks-push, 2026-12-13. Issue: issues/write-routes-judged.md.

## What moves a branch besides receive-pack (githost main 054b253d2)

Every ref write ends in `Repo.apply()`. The routes that get there:

| Route | Surfaces | Pack stored before the ref moves? |
|---|---|---|
| `Repo.commitFiles` / `commitNow` (its `preReceive` seam is a stub) | REST `/files` and `/contents`, MCP `commit_files` and the decision tools, web board and decisions, conversations (`conversationCommit`: issue and comment files, front matter, promote) | No: built in wasm, judged at the seam, then put to R2 |
| PR merge: `pulls/merge.ts mergePullNow`, then engine `/merge`, `addPack`, `Repo.merge` | REST `PUT /pulls/:n/merge`, GraphQL `mergePullRequest`, web merge box, auto-merge (consumer) | Yes (`addPack` before `merge`) |
| Merge queue: `queueLand` fast-forwards the base to the group head | consumer | Yes |
| `applySuggestions` moves a PR's head branch | REST, web | Yes |
| `deleteRef` (`code/branches.ts`) | REST `DELETE git/refs`, gh `--delete-branch` | No pack |
| `mergeUpstream` fast-forward (forks) | REST | Objects already here |
| imports, `initFork`, restore and PITR, releases (tags only) | admin and new repositories | (see Left out) |

Comments are only ever deleted through the generic `/files` `delete: true` and `DELETE /contents`. No conversation route deletes a file, and nothing writes `deleted: true` yet. So step 1 below alone closes collab-lead's keep-comments bypass.

## Design

**One judge for every route.** The engine computes the change list for any `(ref, old, new)` the way receive-pack does: a new engine call, `POST /repos/<key>/push-hooks`, taking `{packs, spec, wants, default_update}` and answering `pushhooks::Answer`. It is the same `wants`/`changes`/`githost` code receive-pack runs in its check. So there is one glob implementation (owners.rs) and one set of caps, and no TypeScript twin to drift. The gateway then runs the same `judge()` as `git.ts`: built-ins natively, one Loader call for whatever matched, refusal lines naming the hook, runs recorded, and the registration write staged into the same CAS (`push(..., pushHooks)`).

**Cost: the engine call is made only when something could match.** That means a hook's ref pattern matches one of the refs, keep-comments is on, or the default branch moves while the repository has (or is getting) a registration. A repository without hooks pays nothing. A write route judged costs +1 engine call, and +1 Loader call when a hook matched. Both are fixed per request, and the routes' ceilings in budget.ts move by those amounts.

**Order in commitFiles:** build the pack, put it to R2, judge (the engine reads the new commit from the stored pack), then push. A refusal deletes the pack, as a lost race already does. The seam becomes async. For merges and suggestions, judge between `addPack` and the CAS. A refused merge's pack is left for repack to drop, as a stale merge's is today.

**Who is an admin** is decided as in `git.ts`. The admin-only rule (register.ts, `builtins:`) holds on every route: a writer editing `.githost/register.ts` in the web is refused, as with git.

**Refusals reach the caller as git shows them:** the same lines, as `{error, status: 422}`. REST puts them in `message`, MCP's `failed()` carries the body, and the web shows `e.message`. Auto-merge has no caller, so a refusal is recorded on the pull request as a missed auto-merge with the hook's message (it is only logged today). The queue removes the entry with a reason.

**The skip option has no write-route form.** `-o githost.hooks=skip` is git-only. An admin recovers by pushing (the `.githost/`-only push) as before.

## Left out, and why

- **Imports:** a whole history at once, into a repository that has no registration until it lands. Judging would only trip the caps.
- **initFork, restore and PITR:** an empty repository, or an admin rewinding to a state the hooks already judged.
- **Tags (releases):** round 1 judges branches only.
- **refs/for:** moves `refs/reviews/<n>` only. The branch is judged when the pull request merges.
- **gh-readonly-queue group refs:** excluded as in round 1. Landing the group onto the base is judged.

## Steps

1. Engine `push-hooks` endpoint; a DO-side `judgeWrite` shared with git.ts's flow; commitFiles. This closes the keep-comments bypass. Tests: a writer deleting a comment via `/files` and via MCP is refused with keep-comments' line; a hook refusing a web board move; no engine or Loader call on a repository without hooks (counted).
2. Merges (REST, GraphQL, web, auto-merge, queue), suggestions, deleteRef, mergeUpstream.
