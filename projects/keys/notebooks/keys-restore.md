# Saved keys through export and restore (program#364 (a))

keys-run, 2026-12-16. The issue: the try restore drill brought a repository back, but none of its saved keys, givings or record of use. keys-lead put (a), the keys object's part, after #375.

## Design (agreed with rev-auth and keys-lead, 18:10 UTC)

A box is bound to its key id `r<repoId>.<n>` (lib's key-place.ts `boxContext`). A restore makes a new repository id, so an exported box would not open under the new id, even on the same instance.

**A, chosen: `sealed_as`.** keys migration 10 adds `keys_saved.sealed_as`.
- It is null for a key saved here. For a restored key, it is the key id the box was sealed under.
- The use verdict carries it as `sealedAs`, inside the verdict object, and the engine opens with `sealedAs ?? question.key`. The engine still checks the hosts and headers in the binding.
- Saving the value again seals the key under the live id and clears `sealed_as`. That is an UPDATE that sets `sealed_as = iif(box IS new box, sealed_as, NULL)`, so a change that keeps the box (about, calls) keeps it.

**B, rejected: an engine route that reseals at restore.** rev-auth: it is no stronger, because whoever may call it could rebind any box to any id. It would also add a Container route that opens boxes outside egress.

**What makes A safe (rev-auth's conditions):**
1. **Only the restore writes `sealed_as`.** It is written only by the keys object's `POST /restore/keys`, on Repo's `keys-restore` claim. Repo mints that claim only in export-keys.ts, after `ExportOps.admin`. Reads that carry boxes out take a separate `keys-export` claim. A test checks that saving, giving, workflows and asks leave it null.
2. **It names the source in the manifest, never in the rows.** The keys object writes `r<source>.<number>`, and Repo takes `source` from the restore's own manifest (`RestoreSql.select(...).manifest.repo.id`). A row carrying `source` or `sealedAs` is ignored; a test sends both.
3. **The owner must match.** Keys come back only into a repository whose owner is the export's owner, by login: 409 `keys-elsewhere` otherwise. One directory read resolves the source owner together with the page's logins.
4. **Givings go by login to the same agents.** One whose agent has no account of that login here is dropped and listed, never given to someone the restorer picks.
5. **Every restored key is audited.** Its "saved" entry gets `restoredFrom: r<source>.<n>`, with the administrator as actor (the audit trigger in migration 10).

**The limit, said plainly (rev-auth).** `source` still comes from what the export says it was. A site administrator holding Y's export can restore Y as a new repository, and Y's keys go with it, under Y's owner, to Y's agents. That is what a restore is for. If a restore can ever place a repository under a different owner, the keys don't come along (rule 3).

## What travels

keys.json holds:
- `keys`: every key with its box, place, shape, version, savers and giving to workflows;
- `users`: givings to agents, paged 500 at a time;
- `used`: the record of use, paged 500. Jobs keep their ids, since the restored CI keeps its in-repository ids.

Accounts are by login.

What stays out:
- asks, since an agent asks again;
- jobs in flight;
- the audit log, which stays with the source and the owner's Tenant, as Repo's does.

**A key an agent saved stays out (keys-store's /27, and rev-auth's hardening at b050a102b1).** The
restore leaves out a key marked `byAgent`. It also leaves out any key whose `savedBy` is an agent, by login
or by its id here, so a hand-edited export can't turn an agent's key into a person's. Its saver saves it
again.

**The mirror stays out, on purpose (keys-lead).** Repo's `mirror` table and the giving of a key to the
mirror aren't exported. A restore that re-armed publishing to GitHub would publish without its giver's
own act. A restored repository's mirror waits for its giver to give the key again, and that's the right
failure. No follow-up.

A key restored and not saved again is marked `restored: true` in the next export and left out of the restore after that, since its box opens only under the repository it was first saved in.

## Another instance

Its boxes don't open there, so the restore fails closed. The key page says it "came back with this repository from a backup, still sealed. It works only on the githost it was saved on: if its uses are refused here, replace it with the key itself" (`Keys.View.restored`).

Not done: telling another instance apart up front. A box names its kid, but kids are often generic ("k1"), so comparing them would mislead.

## Where it is

On githost main at b0dbda045 (landed 2026-12-16, passed by rev-auth):
- **Keys object:** keys-export.ts and keys-export-sql.ts, plus the routes.
- **Repo:** export/export-keys.ts. The routes are `GET /export/:id/keys/:part` and `POST /export-restore/:id/keys/:part`.
- **api:** `…/export/:id/keys/:part` and `…/restore/:id/keys/:part`, each CALLER_CALLS + 2.
- **Elsewhere:** the engine's verdictOf and key-egress, `scripts/backup.ts` (keys.json, verify, restore before commit), the key page note, and docs/selfhost/backup.md.

Tests:
- repo keys-domain.test.ts "a repository's export and restore": opens under sealedAs, clearing, 409s, claims;
- repo export-keys.test.ts: by login, the source from the manifest, owner match, dropped agents;
- engine key-egress and agent-keys;
- api routes bounds.

## Still to do

- The backup round trip (tests/backup/run.ts) now seeds a saved key on upa, given to bot-a and to
  its workflows, and checks that both copies (same instance, another instance) bring it back, saying
  restored. **Passed** (152 s; on main as 9875fc5a7). In the whole-instance backup, upa-copy's key was
  left out as designed, since it was restored once and not saved again, and the backup said so.
- **Not shown: an engine container opening a restored key after a real restore.** keys-lead judged it
  unnecessary for now. The workerd tests show openBox opening under sealedAs and failing under the new
  id, and the round trip shows the rows and givings come back. Showing it end to end would take a CI
  run on the restored copy that uses the key, through the door.
- #364 (b), ids across a restore, is platform's. With givings by login, (a) no longer needs ids to survive.

## A miss: the scheduled backup's reads (keys-run, 2026-12-17)

backup.ts started reading each repository's `export/<id>/keys/{keys,users,used}` with #364 (a), but api's instance-export.ts EXPORT_READS didn't list those paths. So every repository in a scheduled backup, or in an instance_export token's run, failed with a 403. port-backup-auth found it with tests/backup/scheduled.ts and fixed it in proposal/port-backup-auth/export-keys-read: the three GET paths, and nothing else under keys/. tests/backup/run.ts didn't catch it because it runs with an admin's token. Lesson: a new read in backup.ts also needs a line in EXPORT_READS, and should be run through scheduled.ts.
