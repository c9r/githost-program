---
state: done
assignees: []
labels: [githost, durable-objects, auth, bug]
---

# A revoke cascade misses a child that joins the revoked account's list mid-page

Found by plat-actors, 2026-12-14 (program notebooks/do-concurrency.md, bug 1; audit notebooks/do-concurrency/account.md B1). githost main a334c7ffe.

`Account.cascadePage` (`accounts/account.ts` ~1842) reads the cascade state, then awaits every child's `revokeTree`. After the await it writes the cursor as the page's last id (~1884), or clears the cascade when nothing past that id remains. An `addChild` that runs during the await sets the cursor to `min(after, id - 1)` (~1765). That write is overwritten. A child with an id below the page's last id is then never revoked. A retirement's reparent (`retire.ts` ~209 → `reparent` → `addChild`) moves exactly such children, since they keep their old ids. `verify` checks only the account's own `revokedAt`, so the child's tokens keep working under a revoked tree.

Test: githost branch `plat-actors/do-races` (5a04c3f01), `apps/gateway/test/do-races.test.ts` "reaches a child that joins the revoked account's list while a page of the cascade awaits its children". It fails on main: the child is listed under revoked A, the cascade is cleared, and its token still answers 200.

Done when the cursor write after the await compares what it read (a generation column, or `UPDATE … WHERE cascade = ?` and a re-page on mismatch), and that test passes. Check `rechainWork` (~2195, same shape, suspect B2) in the same change.

## Closed

Checked against githost main 947a1a58a (sys-battery, 2026-12-15). Fixed in the port. A child that joins during a page moves the
cursor back and raises a generation (`rewindCascade`, apps/auth/src/tree/tree-sql.ts), and the
page's own write gives way when the generation has moved (`advanceCascade`). That's read in the
code: I found no test in apps/auth/test that adds a child during a page.
