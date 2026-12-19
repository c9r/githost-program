# Restore proof: a real githost.ai backup, restored whole with main's code

*(restore-proof, 2026-12-17. Parity row #33, plus the whole restore. githost references are to SHAs.)*

## Where it stands

- **On githost main:** older exports restore, gone aspects keep their migration lists, the `acceptance`
  organization comes back with its repositories, and `restore-all --only` takes part of a backup
  (bf427bb8d8, 58220ccc7d, 19f33e82cf). Only an administrator's own token restores, and backup.md says how
  to get one locally (d36386bab4).
- **Also on main** (38c0761780, b556818661, be413543e7): retired agents keep their names. transcript-guard
  read the auth part: only a site administrator can make a placeholder, and one can't be revived or replaced.
  The backup round trip passed on it.
- **Wikis and publishing:** `feat/395-publish-restored` brings wikis back with their repositories, and lets
  an administrator make restored repositories public again by name. The full round trip passed with both in
  it, a repository deleted with its wiki included. It has been rebased since and is being run once more.
- **Waits for the whole restore:** `pnpm demo:system <workdir> --empty`, a claimed, empty instance to restore
  onto, on `proposal/restore-proof/2`. It lands once the restore has used it for real.
- **The real restore** has no result yet. Its check is written: every repository exported again and compared
  row by row, then cloned and fscked, and a small fork network restored with its sources deleted. It runs on
  the next good githost.ai backup, taken by the new backup code. Also to check there: no mention quotes a
  stored sentence afterwards. Backups from before main 7568aca9c3 still hold those sentences, and the
  migration that clears them should run on the restored rows (read in restore-sql.ts, not seen).
- **Then:** githost/selfhost-check from the first backup on the new backup code and row #33 on audit/parity.

## What 12-17 showed, and why

The 12-17 restore got 6 of 84 back. In the same backup, 78 of the 84 manifests name `answers/1` and 6
don't. I infer that the 6 without it are the 6 that came back; I haven't matched them by name.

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
  haven't read every migration. The rule has been
  broken once, in auth's ratelimit list (0001 edited in place, 0002 deleted). Restore doesn't replay auth's
  lists, but nothing stops the same in a Repo's.
- *Rests on, unchecked:* the order the export's migrations replay in (the current list's, filtered)
  being one the old object could have had. A migration only ever depends on earlier ones of its own
  aspect or on aspects ahead of it in the list, and those were applied on the old object too.
- *Was wrong:* I assumed no aspect alters another's table. The wiki's migration adds its columns to `repo`,
  and on its branch every restore failed with "no such column: wiki_of" and rolled back. Now an aspect that
  only changes another's tables is rebuilt with them (floor-schema, fb202e51c9). One that also makes a
  lasting table of its own isn't, so keep the two apart.

**One mechanism for a gone aspect: keep its list, ending in a drop** (`apps/repo/src/retired-migrations.ts`).
An aspect's migrations stay in MIGRATIONS after its code goes, with a last one that drops its tables. With
restore replaying older exports forward, that needs no special case: an export from before the drop builds
the tables, fills them, and the drop removes them. The alternative I wrote first was a tombstone list
(aspect, its tables, the migration that dropped them) that restore had to consult. It was a second
mechanism for the same fact, and the decisions removal already kept its lists this way. answers/1 is byte
for byte the file that shipped (3700d59646^), and answers/2 is `DROP TABLE IF EXISTS` for its three tables.
`test/retired-aspects.test.ts` keeps a ledger of every aspect a Repo has had, and fails when one leaves
MIGRATIONS or when a retired list doesn't end by dropping what it made.
- *Checked:* both entries run on every live Repo's next start, so the test starts one that recorded
  answers/1 and lost its tables to record/15, and one that recorded neither. Every table's rows and the
  whole schema come out identical.
- *Cost:* every new Repo makes and drops answers' three tables on its first start. Negligible.

**Only an administrator's own token restores.** `ACCEPTANCE_TOKEN` opens `/acceptance/*` and nothing else, so
a restore with it answers 401 at its first call. An administrator's token gets 401 from `/acceptance/*` in
turn. I had taken the one for the other from comments in the code and never run it, and it reached main
twice: as the local recipe in backup.md, and as a branch in restoreAccounts that made the acceptance agents
through the interface, which no token could ever reach. The suites didn't catch it, since they claim an
administrator and so always took the other branch.

**restore-all makes `acceptance` as an ordinary organization,** so its repositories have their owner. Its 25
agents can't come back, even as placeholders: they belong to the person `acceptance-agents`, a reserved name
no create takes. What they did shows the ghost, and the result counts them separately.
- *Rests on, unchecked:* nothing on a non-interface instance treats `acceptance` specially beyond its
  directory id 1. On such an instance it comes back with a new id.

**A restore names retired agents.** The accounts file holds live agents only. In the 12-17 backup, rows name
311 accounts and 204 of them aren't in it: all agents of organizations, named in 47 of the 84
repositories. Restored as it was, everything they wrote would belong to the ghost, which is most of who did
what. Restore also resolved only live agents, so a restore onto the same instance did this too. Now restore
resolves retired ones, and restore-all first makes each missing agent of an organization a placeholder, the
mechanism imports use for authors from before githost: made already retired, with no token, session, grant
or budget, and refused every path that could revive it. The alternative was exporting retired accounts. It
would keep more (who made them, when they retired), but helps no backup already taken.
- *Rule changed:* auth's POST /agents/placeholders also takes S(api, admin), as POST /agents/restore does.
- *Checked:* auth refuses a new agent any name a retired one had, and no login in this backup belongs to two
  ids, so old words can't move to a different live agent. The exception is a target that already has another
  agent of that name.
- *Left:* a person's retired agents have no placeholder, so they'd show the ghost. This backup has none.
- *Inferred:* that the 204 are retired, from the accounts list leaving out only those. The export doesn't say.

**A wiki is restored into its repository's wiki, never as a repository of its own.** A backup holds a wiki as
`<name>.wiki`. Ordinary creates refuse that name, and the export's ids are the old instance's, so the tie to
the repository has to be made new. restore-all does the repositories first, then asks each one's own object
for an empty wiki, through the same `make` a first page uses, and restores into that.
- An administrator's claim skips the writer check, the archived refusal and the turned-off refusal in `make`:
  the repository may have been either when the backup was taken.
- Who may read the wiki, and whether it's archived or turned off, stay what the repository here says,
  whatever the export's row says. Otherwise a wiki exported a moment apart from its repository could show
  what its repository hides.
- A wiki whose repository wasn't restored in the same run is reported, not attached: a repository of that
  name may be someone else's. The repository is found by its name now, never by an old one.
- *Missing:* an owner who isn't an administrator can't restore a wiki.

**A restored repository comes back private.** backup.md said its visibility comes from the export; no code
does that. The page says so now. Private stays the default: a
backup knows only what was public when it was taken, and publishing a repository made private since can't be
taken back, while one left private is fixed in a minute.

**Publishing again is asked for by name, and stops once anyone has worked in the repository**
(`feat/395-publish-restored`). restore-all lists what the backup had public;
`backup publish <dir> --only …` publishes those named. The instance decides, not the script, and refuses:
- one the backup didn't have public, or that its owner made and the restore only filled;
- one anyone has acted in since. *Changed:* at first only a change of visibility or owner stopped it, so a
  private issue opened between the restore and the publish would have gone public with it. transcript-guard
  saw that;
- a fork, a wiki and an acceptance repository, as an ordinary edit does.
- *Rests on:* the restore's own later steps (collaborators, teams, the wiki) writing nothing to the
  repository's log. Read in the code; the round trip publishes after them, so it checks this.
- *Not checked:* that every write that adds content records an event naming who did it.

## Tests (local, apps/repo)

- export.test.ts, restore: an older export (without pulls/20 and pulls/21, its pulls without
  head_kept_at) restores, and comes out with the column, the index and every pulls migration applied.
  The 12-17 shape (answers/1, no answers/2) restores, and so does a pre-record/15 export with answers
  rows: the tables are dropped after, and answers/2 and record/15 are recorded. A gap is refused, and so
  is an unknown migration (pulls/99).
- retired-aspects.test.ts: 4 of 4 pass.

## Dead ends

- The publish test failed with 401 on a busy machine: it signed its request once and used it minutes
  later, past the signature's life. It signs each request now.

- A first test run "failed" on the answers case because the test staged only the answers table, so the
  repo row came back without default_branch. That was the test's fault, not restore's.
- A test with answers rows *and* record/15 in its migrations can't pass, and shouldn't: record/15 drops
  those tables, so no githost ever wrote that export.
