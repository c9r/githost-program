# Why an object checks its schema once per wake

Every repository, account, inbox and tenant in githost is a Durable Object with a SQLite database of its own. There is no moment when someone migrates "the database": there are as many databases as there are objects, and most are asleep. So each object brings its own tables up to date when it next wakes.

This page is about what that costs, how it's kept cheap, and what has gone wrong. The rules for writing a migration are in [Upgrading](https://githost.ai/githost/githost/blob/main/docs/selfhost/upgrading.md).

## How it works

An object's tables belong to *aspects* (refs, issues, wiki and so on). Each aspect has its own numbered list of migrations, and the object's class joins those lists into one. Two small tables keep track:

- `_migrations` has a row for every migration the object has applied.
- `_schema` has one row: a hash of the whole list, as it was when the object was last brought up to date.

`Schema` in `packages/lib/src/migrate.ts` uses them like this:

1. On the first request after a wake, `built()` reads the one `_schema` row and compares it with the hash of the list in the running code.
2. If they match, it remembers that in memory. Later requests read nothing for the schema.
3. If they differ, it reads `_migrations`, applies what's missing, and stores the new hash.

Remembering is safe because a deploy restarts every object, so new code always begins with a fresh check.

## Why not check on every request

It used to. Each request read every row of `_migrations`, and that list grows with every migration anyone adds. Nobody saw it, because each read was fast and every test passed. It showed only when we counted the rows each request reads:

| Request | Rows read before | After |
| --- | --- | --- |
| A repository's statuses | 640 | 25 |
| Listing a wiki's pages | 680 | 62 |
| Making a wiki | 635 | 24 |

Reads are billed by the row, and a cost that grows with the project's age never goes down by itself. `tests/system/rows.test.ts` now counts rows for each kind of request and fails when one rises. If it fails on your change, look for a read that grows before you raise the number.

## An object nobody made

Any id can be turned into an address for a Durable Object, so a mistyped or guessed id still reaches one. If that object builds its tables just by being asked, every wrong id leaves a database behind.

So `built()` only answers whether the object was ever made. If it wasn't, it writes nothing and the caller answers 404. Only the request that really creates the thing calls `build()`.

## Traps

**After wiping an object, call `schema.forget()`.** `deleteAll()` removes the tables, but the object still remembers that they're up to date. The next request then fails on a missing table instead of answering 404. Every place githost really deletes an object does this. Tests that wipe one by hand have to do it too, and it's easy to miss: one such test got a 503 from a wiki, because the wiki took its wiped repository's error to mean "can't be asked right now".

**Don't call `build()` inside a transaction you might roll back.** The rollback removes the tables and leaves the memory. If you can't avoid it, call `forget()` afterward.

**A number is taken once it has run anywhere.** An object skips a migration if it has already recorded that aspect and number, and it doesn't compare names. So reusing a number doesn't fail. The change is quietly skipped, and the first query for the missing column fails later. Two branches that each add "the next number" to the same aspect meet the same problem.

**To change another aspect's table, a small aspect of its own is often simplest.** It starts at 1, is named for what it adds, and sits right after the aspect that owns the table. `cancel-why` is an example. No two branches then compete for a number. Keep each to one other aspect's tables: restoring a backup rebuilds an aspect together with the ones that change its tables, and that only works if each belongs to a single owner.

**Restoring a backup replays migrations.** A restore makes the tables as they were when the backup was taken, puts the rows in, then applies everything newer. A migration that updates or deletes rows therefore runs again on old data, so write it to be right there too.

## Before you add a migration

- Try it on data written by the version before it. Starting the old code, making some data, then starting the new code on it finds what unit tests can't, because tests usually begin with an empty object.
- Keep its work within the object's own rows. Anything that asks another object belongs in a queue, a page at a time.
- A one-time job queued on wake reaches only the objects something wakes. If you need to visit every one, drive it from outside with a list.
