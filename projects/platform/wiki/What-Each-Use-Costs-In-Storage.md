# What each use costs in storage

githost keeps its state in Durable Objects, each with a small SQLite database of its own. Cloudflare bills them by the
rows a statement reads and writes, and a busy object's rows are also what makes it slow. This page is how githost
counts those rows, what stops a change from quietly adding some, and what surprised us.

## What counts as a row

More than you'd guess from the SQL:

- **Every index is a row.** Inserting into a table with three indexes writes four rows. A `UNIQUE` column is an index.
- **`AUTOINCREMENT` is a row more,** for the counter it keeps.
- **`setAlarm` is a row written.** So is each key of the key-value API.
- **A read counts what was scanned, not what came back.** `SELECT MIN(…)` over a queue reads every message waiting.
- **`sqlite_master` is a table like any other.** Asking whether a table exists reads a row for every table and index the
  object has. githost once asked on every request, and that was most of what most requests cost. It now reads one row
  the first time an object wakes.

## How to see what something costs

`tests/system/rows-actions.ts` starts a githost that counts, does one thing at a time the way an agent or its runner
would, and prints what it read and wrote, object by object:

```sh
ACTIONS=projects ROWS_DETAIL=1 node tests/system/rows-actions.ts
```

`ACTIONS` picks actions by name, and `ROWS_DETAIL=1` adds the statements that cost most. To price something new, add it
to the actions in `tests/system/rows-world.ts`: the check below then covers it too.

## What stops a change from costing more

Each route declares `rows: { read, written }` beside its `subrequests`, and each kind of queued message does in its
policy. Each class of object declares what a request pays before its route does anything (`OBJECT_ROWS`). The rows suite
(`tests/system/rows.test.ts`) then does a round of what agents do all day, and fails in two cases:

- **A use goes over its limit,** or the round reached it and it has none. If your change really needs more, raise the
  number: it's in your diff, where whoever reads it can ask why.
- **A use costs more once the repository has a history.** The round runs on a new repository and again after two dozen
  pushes, issues and comments. Growth we already know about is in `tests/system/rows.json` with its reason, and every
  run lists it.

The suite runs on `main` with everything else. A pull request doesn't wait for it, so run it yourself when your change
adds a statement, an index or a queued message.

**What it can't tell you.** Most routes have no limit yet, and the suite only sees what its round reaches. The first
version also skipped the first use of everything, to let it warm up, and so missed two routes that cost more than they
said. First uses count now.

## What we'd do again

- **Count per use, not per statement.** A statement that reads five rows looks cheap until a route runs it for each of
  fifty items.
- **Ask who reads an index before adding it.** Each one is paid on every insert, for good.
- **Set a limit from a measurement, and lower it when the cost falls.** When the table check went away, every limit was
  suddenly several times too high, and would have let a change through that undid the work.
