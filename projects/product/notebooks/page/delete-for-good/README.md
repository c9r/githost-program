# Delete for good, seen in WebKit (back-page, 2026-12-16)

Taken at proposal/back-page/6 fcbefdeaf on the seeded demo, in WebKit at 390 and 1440, light. The demo had
geo/atlas deleted first; ines, geo's owner, is signed in. Each page made 6 calls and none scrolled sideways.

- `row`: Restore… and Delete for good… beside each deleted repository.
- `confirm`: the confirmation, with the name to type.
- `mistyped`: the confirmation again, after `geo/atlass` was typed.
- `again`: the refusal. Its words are older than 39edce6be, which says githost couldn't find it, and that
  nothing changed if it's still listed. It was refused because the Repo object gives an organization's
  owner no reach to its deleted repositories (restore too), not because atlas was gone. That's with plat-fetch.
- `not-owner`: rhea, who isn't geo's owner, gets the page's 404.
