# Why a list asks who can read it

Some lists in githost name repositories that aren't the page's own: the repositories you watch, the ones you've muted. Each such page works out, every time it's read, which of those repositories you can read right now. It looks wasteful, and the obvious savings don't hold up. This page is why.

## The problem

Your inbox keeps a watch as a repository's id. The name is looked up in the directory when the page is shown, so a renamed repository shows its new name.

That also means the list outlives your access. Someone takes you off a private repository, it's later renamed, and a list that only looks up names would tell you the new one. Nothing failed and no one asked for the repository itself. A name is something a person can lose the right to see, so it needs the same check as the code does.

## How it works

`readableAmong` in `apps/repo/src/inbox/readable-ops.ts` takes a page's rows and:

1. asks the directory which owner each repository belongs to;
2. asks each of those owners' Tenant objects what role you have there, up to 20 repositories a call;
3. stops the page where an eleventh call would start.

A watch you can't read is left out. A mute stays on the list without its name, because it's yours and you may want to lift it.

A Worker may make only so many calls in one request, so the number can't grow with how many owners your watches span. Ending the page early keeps it fixed. The price is that a page can hold fewer rows than you asked for, so a client has to follow `next` until there is none, never stop at a short page.

If a Tenant doesn't answer, the page fails with a 503. A shorter list would look complete, and showing the name anyway is the mistake this exists to prevent.

## Why not keep the answer

Keeping "can read" beside each watch would make the page one read. But access changes in many places: someone is removed, a team loses a repository, an agent's grant is narrowed, a repository goes private or moves to another owner. Each would have to find and correct every inbox that kept an answer, and the first one anybody forgot would be a leak no test looks for. The Tenant holds every way to a role, so asking it is right by construction.

## When you add a list

- If a row can point at a repository other than the one in the URL, ask who can read it as the page is read.
- Decide what happens to a row that can't be named. Leave it out if it's only information. Keep it, unnamed, if the person has something to undo.
- Ask from the other side too. A private repository's list of watchers shows only people who can still read the repository (`readersAmong` in `apps/repo/src/subscriptions/subscriptions-ops.ts`).
- Test the change of access, not only the two states. `tests/system/access-removed.test.ts` takes someone's access away and reads the same list again, over REST, MCP and the settings pages.
