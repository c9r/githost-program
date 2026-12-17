---
state: done
assignees: []
labels: [githost, durable-objects, git, bug]
---

# A server-side commit can write the old default branch's rows into the new one's tree mirror

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 6). githost main a334c7ffe. Rare, but it can corrupt repository content.

`Repo.commitFiles` decides `onMirror` (`repo.ts` ~4613: `req.ref === head && tm.current(...)`) before its awaits (the engine, the R2 put ~4690, the push-hook check). Its `within` callback later runs `tm.advance` (~4752) inside the ref CAS's transaction and doesn't check again. Suppose `editRepo` moves the default branch in between, and the alarm's mirror pass starts a multi-page rebuild for the new branch (`treemirror.ts` `due` wipes and retargets). Then `advance` writes the old branch's upserts and removals into rows the rebuild has already passed, and sets `built_from`. The rebuild finishes and sets `built_from` to its target. The mirror then claims the new branch's tip with the old branch's entries in it. The next server-side commit on the new branch builds its tree from those rows.

Done when `within` re-checks `tm.current(this.sql, req.ref, parent)` and `this.headRef() === req.ref` before advancing, and otherwise leaves the mirror stale for the alarm. Test: run `editRepo` and a mirror page inside `commitFiles`'s R2 put (patch `PACKS.put` in `runInDurableObject`), then compare the mirror with the engine's tree.

## Closed

Checked against githost main 947a1a58a (sys-battery, 2026-12-15). The old gateway's only. The new Repo keeps no tree mirror: a
server-side commit reads its directories from the engine each time
(apps/repo/src/commits/commits-ops.ts), so there are no rows to mix.
