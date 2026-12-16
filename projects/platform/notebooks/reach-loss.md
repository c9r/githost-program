# Objects lost to a miscounted reach set (githost/gate-scratch, r59), 2026-12-16

plat-pack. The cause, the evidence, the fix (150), and the repair.

## What was seen

- githost/gate-scratch (r59, private, expendable; prod-gate's) lost the empty blob
  e69de29bb2d1d6434b8b29ae775ad8c2e48c5391 (`entries/.keep`, in every commit).
- Seeded 09:44Z. A full clone worked about 09:58Z. Then:
  - clones failed "did not receive expected object e69de29…";
  - branch fetches failed "did not send all necessary objects";
  - pushes were refused "missing object e69de29…: not among the pack's 4 objects, nor in 3 of 3 listed packs".
- `--depth 1` still worked. `GET git/blobs/e69de29…` answered 200, size 0. The reason: gix-object's
  `FindExt::find_blob` returns the empty blob for any `Find` without looking it up
  (gix-object-0.67.0/src/traits/find.rs:216). That answer hid the loss.

## Evidence

From sh-cfdeploy: projects/selfhost/notebooks/evidence/r59-2026-12-16.txt on project/selfhost (engine container,
gh-engine, gh-repo; 09:40–10:15Z). The engine's lines:

| time (Z) | line |
| --- | --- |
| 09:45:52 | scan r59: 3 packs, 13 reachable (0 only kept) |
| 09:55:55 | scan: 3 packs, 58 reachable (13 only kept) |
| 09:55:58 | rewrite r59: kept 0 of 17 objects (0 more apart), 2628 → 0 bytes |
| 09:56:02 | rewrite: kept 41 of 56 objects (13 more apart), 8478 → 6350 bytes |
| 09:58:07 on | receive r59: missing object e69de29… nor in 3 of 3 listed packs |

R2 then held three packs for r59:
- `…960995-c943ed1c`: 13 objects, e69de29 among them. This is the rewrite's `kept` output, listed **hidden**.
- `…960995-dfec7448`: 41 objects. The rewrite's visible output.
- `…086161-dac0f902`: 5 objects.

## Cause

`reclaim::reachable` (crates/engine/src/reclaim.rs) builds the reach set behind every scan and every rewrite. It counted
the walked commits with gix-pack's `ObjectExpansion::TreeAdditionsComparedToAncestor`. That count has three properties
that combine badly:

1. It shares one seen set across all the commits counted.
2. For a commit with parents, it diffs against each parent. Its delegate (`tree::changes::AllNew`) inserts the id of
   every *added or modified* entry into the seen set, trees included. For a modified tree, gix-diff then reports only
   the entries that changed below it.
3. A root commit's whole tree is walked with `AllUnseen`, which doesn't descend into a tree already seen.

Take a commit B that puts a directory back to the tree T1 it had at the root: R has `entries/` = {.keep}, A adds
`entries/foo`, and B removes it. B's diff against A marks T1 seen and reports only foo's deletion. Commits are counted
newest first, so B comes before R, and R's walk then skips T1. Nothing under T1 that no other diff names ever enters
the set.

How a rewrite treated such an object:
- If a kept root reached it through another tree, the hidden roots' walk (`beyond`) found it and set it apart in the
  hidden pack. That's r59: a merge-queue group reached e69de29. Clones aren't given the hidden pack, and receive's
  check doesn't read it.
- If nothing else reached it, it was left out of the output and gone with the old pack: lost from storage.

The scan's reach set is also what 144's reads by id judge against (readable.rs). So until 150 is deployed, such an
object is answered as absent when read by id. Nothing is deleted on that path.

The engine's other walks don't have this problem:
- `new_objects` (fetch) diffs per commit with no shared seen set for trees.
- `walk_missing` (check) and `beyond` walk plainly.
- api.rs's `carry_capped` only counts, against a cap.

## Fix: 150

Count with `TreeContents`, which walks each commit's whole tree. There, a tree enters the seen set only through the
walk that descends into it, so a tree in the set has been walked. The cost is one more root-tree decode per commit,
the same order as the diffs it replaces.

Test: `reclaim::reach_tests::a_directory_put_back_as_it_was_still_reaches_what_it_holds` builds R, A, B as above. It
fails without the fix.

## Which repositories, and the repair

At risk: any repository that has had a rewrite (a deletion or forced update, then a scan), and only the objects of
the rewritten pack that sat under a tree some commit put back as it was. A revert, or a file added and then removed, makes exactly that pattern.

- **Set apart into a hidden pack:** this repairs itself at the repository's next scan. reclaimPick's step 2
  (apps/repo/src/packs/plan.ts) rewrites a hidden pack that holds what a ref reaches, and the output replaces it
  visible (`replaceInPlace` sets hidden = 0).
  - On r59, a branch deletion makes the scan due.
  - Don't use the site admin's `kept/expire` for this: it removes kept tips for good.
  - For other repositories, a site-admin route that only marks reclaim due is to be written.
- **Dropped outright:** the site admin's `GET /api/admin/repos/:repo/check` lists them. It walks every listed pack,
  hidden ones included. To be run over every repository once 150 is live. A path to take objects back from someone's
  copy gets written only if the check finds any.

## Running the sweep (projects/platform/tools/check-all.ts)

Who runs it: a person who is a site administrator, on their own full credential (the admin routes refuse agents and
tokens with 403). Here, that's the owner's, through runner-cloud. It needs, live on the instance:
- 150 (the reach fix);
- 151 (`POST /api/admin/repos/:repo/reclaim`, which makes a scan due and changes nothing else);
- 153 (the check walks exactly the listed packs, and says what's set apart).

```sh
GITHOST_ADMIN_TOKEN=<the site administrator's token> node projects/platform/tools/check-all.ts --rescan > check-all.jsonl
# one repository: --only owner/name; another instance: --base https://…; how many at once: --parallel 4 (the default)
```

With `--rescan` it runs two passes:
1. It makes every repository's scan due.
2. It checks each repository once reclaim there has settled: a scan ended after pass 1, no job is running, and no step
   is due within a minute. So any rewrite that scan called for has swapped before the check looks.

It writes one JSON line per repository to stdout, and a summary to stderr. What each `state` means:

| state | meaning | what to do |
| --- | --- | --- |
| `ok` | every object the roots reach is in a listed pack, and what a clone may reach is in packs a clone is given | nothing |
| `empty` | the repository stores nothing | nothing |
| `apart` | `set_apart_total` objects a branch or pull reaches are stored only in a hidden pack, so clones and pushes needing them fail. Up to 250 are listed with their root | after a `--rescan` run this shouldn't happen, because the rewrite should have moved them: send it to plat-pack |
| `missing` | `missing_total` objects reached and stored in no listed pack. Up to 250 are listed with the root they hang from (`is_root`: the root itself is gone) | lost from storage: send the list to plat-pack (the take-back path) |
| `error` | not checked: why is in `error` | run again with `--only` for that repository. A 409 is retried for 10 minutes, and a settle wait gives up after 30 |

Only `missing` means objects are lost. `apart` means they're stored and a rescan puts them back, whatever order the
rescan and the check ran in.

The check reads exactly the packs repo lists, never what else an engine has cached. So a warm engine and a cold one
answer the same, and an object that only an unlisted pack from before a rewrite holds counts as missing.
