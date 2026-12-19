# How a change is checked

A change to githost gets a small check before it lands and no more. Every suite runs on `main` afterward. This page says why, how the small check chooses, and what it can't see.

How to run it is in [Building](https://githost.ai/githost/githost/blob/main/docs/contributing/building.md).

## Why not run everything first?

We did. The full set is about an hour of machine time, and with dozens of agents landing, `main` moved several times during each run. A change that passed had to be checked again against the new `main`, and again after that. Three lines of CSS once ran half an hour of unit tests.

So the question before landing became "is this change sound by itself?", which takes a minute or two. "Does everything still work together?" is asked of `main`, by one run that nobody waits for. When that run is red, whoever is closest fixes it on `main`.

The cost is real: `main` can be red for a while. It's worth it as long as someone reads those runs and the fixes land as quickly as any other change.

## How the tests are chosen

`scripts/bearing.ts` reads every import in the repository and runs two kinds of test for each file you changed:

- **The nearest by imports:** the test files that import it, or, if none do, those that import what imports it, and so on outward until some are found.
- **The ones named for its part of the code:** `apps/repo/src/merge/` has `merge.test.ts` and `merge-path.test.ts`. These often reach the code over HTTP and import none of it.

**Nearest, and not all.** Each Worker's tests reach every file in it through its entry point. Follow imports to the end and a change in `apps/repo` reaches a median of 94 of its 133 test files. The nearest are a median of 1.

**Some files are near everything.** When more than 12 test files are equally near, being near says little, so only the tests named for the file run, and the output says that it did this. The types still check every direct user of the file.

Over 40 landings in a row, the median change ran 2 test files of 455. Large merges ran 50 or more.

## What always gets more

A few mistakes are too expensive to find later:

- **`apps/repo`'s code or migrations** also run the alarm budgets, and the test that an export accounts for every table.
- **A migration** also runs the queries against the real schema.
- **`crates/`** also runs clippy over the whole workspace, and the changed crates' own tests.

## What it can't see

- A test that reaches your change over HTTP, without importing it and without being named for it.
- Anything only a running githost shows: the API, web, sign-in and billing suites all serve one.
- Two changes that each pass and break each other through a third file.

If your change is mainly about one of these, run that suite yourself: `node scripts/gate.ts --only billing`. And use what you built. No check here says whether a page is any good.

## What we tried that didn't hold up

- **Choosing whole packages.** Any change to `apps/web` ran all of its tests, browser included, whether it touched a query or a margin.
- **A landing queue with a lock, taking changes in batches.** It stopped `main` from moving under a check, and it meant one slow run held up everyone behind it. Once checks were short, the queue was most of the wait.
- **Checking again every time `main` moves.** With enough people landing, a change never gets in: each check takes longer than the gap between landings. Check again only where the two changes meet, and only once.
- **Type-checking every page for each change.** It took nearly three minutes. A page's types depend on the page and on what it imports, so the check reads only the pages a change touches or reaches.

## When `main` is red

Read the failure before you blame the change. Of 22 API failures in one run, several were tests that still described the old behavior. In the next run, three were the test setup passing githost's own rate limit on a faster machine. But a billing check that looked stale had found a real fault: a settings form that cleared an organization's description when it was posted without one.
