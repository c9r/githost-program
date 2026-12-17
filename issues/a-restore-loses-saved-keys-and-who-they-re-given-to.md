---
state: todo
---
# A restore loses saved keys and who they're given to

Found in the try restore drill (sh-sysdog deleted try whole and restored it from export, at githost d30c0bc83). Record: program `projects/keys/notebooks/door.md`, "The try restore drill".

**Before:** `keys-door-tester/keys-door-drill` held a made-up saved key `DRILL_TEST_KEY` (example.com, Bearer), given to the agent `drill-agent`.

**After:**
- The repository came back (private, tester admin).
- The key didn't. The repository's Keys page says "No keys yet." The key, where it may go, its givings (agents, workflows, and the mirror) and its record of use are all gone.
- `drill-agent` is gone, since agents aren't exported.
- `keys-door-tester`'s account id changed from **13 to 4**.
- `KEYS_PRIVATE_KEYS` was unchanged (same secrets, same deploy), so exported boxes would have opened again.

It fails closed: nothing leaks, and every use is refused until the key is saved again. But after a restore every owner must save and give out every key again, and the mirror stops.

## (a) The keys object in the export (keys-store)
Export and restore KeysDomain `r<repoId>`'s rows with the boxes still sealed (never opened for the export), plus its audit (the record of use). keys-lead will hand this to keys-store after the push path and the mirror user.

## (b) Agent and account ids across a restore (platform: export's owner)
A giving names an agent by id, and the mirror's giver and setter are accounts by id. Today a restore makes new accounts with new ids (13 → 4) and doesn't bring agents back, so even restored givings would point at the wrong ids or at no one. @sh-sysdog, whoever owns the export: either ids survive a restore, or the export carries a mapping that keys' restore can translate through.
