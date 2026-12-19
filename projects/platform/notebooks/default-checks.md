# Whether the default branch passes (Home, read 3)

The design is MECHANISMS.md "Home", read 3. The code is `apps/repo/src/default-checks/`.

**Where it stands (2026-12-19):** off main. It landed at c63f434e46 and came off at 8de9329a62 before a deploy,
because turning to passing deleted every link to the failure (up to 50 rows and their index entries).
The fix (`fix/default-checks-links`) keeps the links and reads only those since the branch turned; putLink's
cap of 50 ages old ones out, so no prune is needed. It comes back as one change, read 3 and the fix, once
the fix's rows are measured and its gate is green. directory/12 was checked free against every deployed
gh-repo version live-ops could read (70 of 72). Then the 30-minute notice.

**Rows:** a check that changes nothing reads 6 and writes 0, however many checks and links there are. A
push that turns the branch reads 216 and writes 91, the whole push and 50 links cleared included.

## How it works
- **One row in the Repo** (`default_checks`) holds the value, the commits the branch has pointed at back
  to the one that decided (at most 20), and the commits that failed since it turned.
- **Two places change it:** a check or status changing (`MergeQueueOps.checksChanged`, which every one
  already goes through) and the default branch moving (`RefsOps.apply`) or being switched.
- **The Tenant is sent it only when it changes**, as `repo/checks`, kept as JSON on its `repos` row. It is
  an event of its own because `repo/facts` also rewrites the search facts in D1, which a check doesn't change.
- **Home reads it** from `POST /reads/readable`, with the names and roles, one call per owner.

## What the code showed
- **The timeline's `referenced` event is the wrong direction.** It records a commit that names an issue.
  Nothing recorded an issue that names a commit or a run, so `default_checks_links` does, and only while
  the branch is failing. What was written before the branch turned isn't found.
- **`checkRank` ranks a cancelled check with the failing**, because the merge gate needs that. So the
  value reads each check's own conclusion: a run stopped by a newer push would turn main red otherwise.
- **`ref_log` can't say cheaply which commit is newer.** Its index is by commit, and a commit that a
  hundred branches were made from has a hundred rows. So the row keeps its own short list.
- **`/reads/readable` hid a failed owner** as "not there". It now lists what it couldn't read.

- **"Nothing changed" still wrote a row**, until the new row was compared with the stored one. And it
  read 351 rows: two queries sorted every check and link to take one. Each now seeks in an index, named
  with `INDEXED BY`, because SQLite preferred the primary key.
- **A wiki is a repository object too**, and its owner's Tenant doesn't list it. The first save of one
  would have sent a value there, so a wiki keeps none (`tipMoved`, `recordChecks`).
- **Passing needs one check that succeeded.** The `overlaps` check is always `neutral`, so counting neutral as
  passing would have turned every branch green that had nothing else.

## Repositories from before this
`directory/12` starts the Tenant's one-time pass again (`directory-archived-ops.ts`), which asks each
repository once; it works its value out from the checks it holds, with `since` from when they finished. The
pass runs when something wakes the Tenant, as reading Home does. Until then the value is "not known yet".

## Left to do
- The notice after 30 minutes failing with nothing open for it: a commit of its own, after this lands.
  The agent's maker is `maker_id` in the directory's `agents`; `standIns` (packages/directory/src/read.ts)
  shows how to climb past retired ones, and needs a sibling that starts from a live agent.
