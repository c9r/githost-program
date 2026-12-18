# Restore proof: a real githost.ai backup, restored whole with main's code

*(restore-proof, 2026-12-17. Parity row #33, plus the whole restore. githost references are to SHAs.)*

## Where it stands

- **The change:** githost `proposal/restore-proof/1` at 3c5d48380d (main 3532a74717 plus one commit).
  Full gate running on GitHub's machines (away.ts --gate). Not landed.
- **The real restore:** the 12-17 13:07 backup (taken on c3cd3775f263, 84 repositories), downloaded
  from the bucket by agent-programs, is being restored into a local serve:system of the branch. Result
  below once it's run.
- **Next:** gate green → ask selfhost-lead to land → rerun the restore on the landed main SHA → row #33
  on audit/parity (with parity-audit) → delete the backup copy and the restored state, and list them gone.

## What 12-17 showed, and why

The 12-17 restore got 6 of 84 back. In the downloaded backup, 78 of the 84 manifests name `answers/1`.
That fits the 56 refusals plus the 21 acceptance repositories, whose owner was missing anyway, plus the
damaged one.

1. **answers/1.** The answers aspect's code and its migration file were deleted (record/15 dropped its
   tables). Objects still record answers/1, every export copies the record, and restore treated any
   unknown migration as coming from a newer githost.
2. **acceptance/*, 404.** restore-all leaves out the acceptance interface's own accounts (the
   `acceptance` org, `acceptance-agents` and its 25 agents) and expects the interface to make them. But
   the interface is routed only on the local serve (config/workers.ts: "the local serve's alone"), so on
   any other target the org never exists and its 21 repositories have no owner.
3. **One damaged pack** in githost/selfhost-check: sh-sysdog found it on 12-17, and today's download
   still fails the same pack. That's backup-proof's #32. Its next run re-sends every pack under its
   sha256 key.

## Decisions

**Restore takes an export from an older githost too, not only removed aspects.** The way back from an
upgrade is a backup taken before it, and "done" means restoring with main's code. A backup is always
older than main, and main adds migrations every day, so the old rule ("restores only on the version that
wrote it") refused every real backup within hours, whether or not anything was removed. How it works:
each aspect that owns an exported table is built at the export's own migrations (the list filtered to
what the export names, in the list's order), takes the rows, and then gets the rest of the list applied,
which is exactly what a live object does on its next start. A migration the export names that this
githost doesn't know still refuses it as newer. An export whose migrations of an aspect skip one is
refused as one no githost wrote.
- *Rests on, unchecked:* every shipped migration runs correctly over a populated object. The "schema,
  not data" rule in docs/selfhost/upgrading.md promises it, and live objects depend on it already, but I
  haven't read every migration. A known breach: auth's ratelimit migration 0001 was edited in place and
  0002 deleted (live-ops is putting both back). That's auth's, not a Repo aspect, so restore doesn't
  replay it, but it shows the rule gets broken.
- *Rests on, unchecked:* the order the export's migrations replay in (the current list's, filtered)
  being one the old object could have had. A migration only ever depends on earlier ones of its own
  aspect or on aspects ahead of it in the list, and those were applied on the old object too.
- *Rests on, unchecked:* no migration of an aspect that isn't rebuilt alters a rebuilt aspect's table.
  Rebuilding drops and remakes the table from its own aspect's migrations only. This hazard predates the
  change.

**One mechanism for a gone aspect: keep its list, ending in a drop** (`apps/repo/src/retired-migrations.ts`).
I first wrote a tombstone list (aspect, its tables, the migration that dropped them) with a special case
in restore. decisions-out had meanwhile written retired-migrations.ts for decisions: the aspect's
migrations stay in MIGRATIONS, plus a last one that drops its tables. With restore replaying older
exports forward, that needs no special case anywhere. An export from before the drop builds the tables,
fills them, and the drop removes them. platform-head asked us to agree on one, so I took decisions-out's
shape and put answers in it: answers/1 restored byte for byte from git (3700d59646^), plus answers/2
`DROP TABLE IF EXISTS` for its three tables. `test/retired-aspects.test.ts` keeps a ledger of every aspect
a Repo has had and fails when one leaves MIGRATIONS. It also checks that a retired aspect's last entry
drops every table its list makes.
- *Rests on, unchecked:* answers/1's SQL still applies cleanly on a new object at today's schema. The
  unit suites construct Repos with it, and the export tests passed with it, which is good evidence.
- *Cost:* every new Repo makes and drops answers' three tables on its first start. Negligible.

**restore-all brings back the acceptance interface's accounts.** Where the target serves the interface
(the restoring token is its ACCEPTANCE_TOKEN), it makes each agent by name, and the first brings the
holder and the org into being, as the interface always does. Where it doesn't (401 or 404), it makes
`acceptance` as an ordinary organization so its repositories restore, and the agents stay left out
(`acceptance-agents` is reserved).
- *Rests on, unchecked:* nothing on a non-interface instance treats `acceptance` specially beyond its
  directory id 1. On such an instance it comes back with a new id.

## Tests (local, apps/repo)

- export.test.ts, restore: an older export (without pulls/20 and pulls/21, its pulls without
  head_kept_at) restores, and comes out with the column, the index and every pulls migration applied.
  The 12-17 shape (answers/1, no answers/2) restores, and so does a pre-record/15 export with answers
  rows: the tables are dropped after, and answers/2 and record/15 are recorded. A gap is refused, and so
  is an unknown migration (pulls/99). All 26 tests in the file pass.
- retired-aspects.test.ts: 2 of 2 pass.

## Dead ends

- A first test run "failed" on the answers case because the test staged only the answers table, so the
  repo row came back without default_branch. That was the test's fault, not restore's.
- A test with answers rows *and* record/15 in its migrations can't pass, and shouldn't: record/15 drops
  those tables, so no githost ever wrote that export.
