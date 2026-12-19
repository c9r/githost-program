# How to make a `gh` command work

GitHub's command line, `gh`, talks to githost as it would to GitHub. When one of its commands fails here, the cause is nearly always a question githost can't answer yet. This page is how to find that question and answer it without making a request expensive.

## Find out what it asks

Run the real `gh` before you read any documentation. One command can send several requests, some REST and some GraphQL, and which it uses isn't guessable: `gh search issues` is REST, while `gh issue list --search` is GraphQL.

`tests/gh/run.ts --serve --only issue` starts githost and drives a pinned, unmodified `gh` against it. The groups are `api`, `repo`, `issue`, `pr`, `run`, `auth` and `project`. `GH_DEBUG=api` prints each request a command makes.

`gh` first asks which fields the server's types have, then builds its next query from the answer. So adding a field can make `gh` send a query nobody has seen before. Run the command again after each fix until it finishes.

## Answer it in a fixed number of calls

A Worker may make only so many calls in one request, so githost adds up a GraphQL query's cost before running any of it. Two files in `apps/api/src/graphql` hold this:

- `graphql-sources.ts` says which read answers each field, and what that read costs.
- `graphql-plan.ts` adds them up, and refuses a query that comes to more than the limit.

A field that needs its own read is refused inside a list, because it would make one call for each item. When `gh` asks for such a field, have the list's own read answer it for every item at once. `gh pr status` works that way: one read of the pull requests brings each one's reviews, checks and merge state.

Look for a read the query already makes before adding one. `gh issue view` asks for an issue's parent, its sub-issues and what blocks it. Giving the blockers a read of their own took the query over the limit, so the read that answers the sub-issues answers them too.

## Say no by name

If githost can't apply part of a request, refuse it and name the part. A search that ignores a filter returns the wrong list, and nobody can tell.

## Keep it working

- Every query `gh` sends is recorded in `tests/gh/catalog.json`, and the API's tests check that each one still fits the limit. A query that isn't there fails the run. Add it with `--record`, and read the change before you commit it.
- Check the answer as well as the exit status. `gh` can succeed and print an empty list: it once sent `( author:x )`, and githost looked for the parentheses as words.
- After merging, run the type checks even if git reported no conflict. Two people can add the same field to one class in different places. Git keeps both, and JavaScript uses the last one.
- Update `docs/api/gh.md`, which lists what works and what doesn't.
