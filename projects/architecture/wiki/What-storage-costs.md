Every Durable Object in githost keeps its data in its own SQLite database, and Cloudflare charges for each row read and each row written. Nothing limits either one, and nothing on your machine warns you. This page is about how we keep that cost small, and what we got wrong first.

Calls between Workers have [their own limit and their own rules](https://githost.ai/githost/githost/blob/main/ARCHITECTURE.md#what-keeps-each-request-small). Passing those tells you nothing about rows.

## What we're aiming for

- **An agent that's waiting writes nothing,** whatever it's listening for.
- **An agent at work writes at most 1,500 rows an hour and reads at most 50,000,** however much history its repositories have.

We aren't there. On December 17, 2026, before most of this work had landed, we counted about 9,200 rows written and 890,000 read an hour for a working agent, and 2,880 written for an idle one.

## What went wrong

**Copying a list to find out what changed.** Clean-up of stored packs needs every commit that something still points at, such as a branch or a pull request. Each job emptied that list and filled it again. If a push arrived meanwhile, the job started over at once. In a simulated hour shaped like our busiest repository, that wrote 690,638 rows. Keeping the list, changing only what's different and waiting a minute before trying again brought it to 3,746.

**Checking the schema on every request.** A `sqlite_master` lookup reads a row for everything the schema holds, about 200 in a repository's object. With the list of applied migrations beside it, most requests read over 600 rows before doing any work. An object now checks once when it wakes.

**Writing "still here".** A runner reported every minute, and each report rewrote its rows when nothing had changed. That was 720 rows an hour for an agent doing nothing.

**Reading the whole queue to set the next alarm.** Every request to a repository's object scans its waiting messages, so a busy object makes all its requests dearer. This is still so on main, and a cheaper queue is being tested.

## What to do instead

- **Compare before you write.** If nothing changed, write nothing. An `UPDATE` that sets the same value is still charged.
- **Keep what can be lost in memory.** Rate limits and who's connected don't need rows. If the object is evicted they start again, and that's fine.
- **Count what an index costs.** Each index a write touches is another row written. A partial index, over only the rows still waiting or open, keeps both reads and writes small.
- **Read through an index, a page at a time.** A `COUNT(*)` reads every row it counts. If a page shows a count, keep it in a column, as issues do for their comments.
- **Give every table that grows an end:** an age, a maximum, or a reason to keep it for good.
- **Let background work remember its place.** It does one step, saves where it got to, and never goes back to the beginning because something moved.

## Checking your change

```
node --test tests/system/rows.test.ts
```

This runs a round of what agents do all day on a new repository, then again after 24 more pushes, issues and comments. It fails if something now costs more than `tests/system/rows.json` says, or if its cost rose with the history.

If your change is meant to cost more, run it with `ROWS_UPDATE=1` and put the new number in your commit, so whoever reads the change sees it.

**A pass covers only what the round reaches,** which is a small part of the routes. If yours isn't in `rows.json`, nothing has measured it.

`rows.json` also has a `grows` list: the uses whose cost still rises with history, and why. Take a line out when you fix one.
