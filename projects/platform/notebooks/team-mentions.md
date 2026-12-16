# Mentioning a team (plat-record, 2026-12-15)

`@org/team` told nobody, though the docs promised it: the Repo could expand a team, and no front sent
one. Looking at every write that carries text turned up two more: the web's reviews and line comments
sent no mentions at all, and neither did any GraphQL write.

**Where it stands.** Three stacked branches in githost, none on main yet (landings are on hold):
`proposal/plat-record/team-mentions-1`, then `team-pages-1`, then `decision-note-mentions`.
rev-engine passed the first two and has the third. The repo, api and mcp suites passed on the first.
plat-git's `tests/system/worst-calls.test.ts` and two browser checks haven't run on it yet.

## How it works

- The fronts find the names in a text (rest's `candidates`) and send people and agents as ids
  (`mentions`) and teams as slugs (`mentionedTeams`). The field isn't called `teams` because a
  review's `teams` already means the teams asked to review.
- The Repo expands the slugs before its transaction (`notify/notify-teams.ts`): one Tenant call,
  however many teams and however big. The first 100 people are told with the event.
- The rest are told a page at a time from the queue (`notify/team-page`, `notify/notify-actor.ts`).
  The Tenant answers over all the named teams together, in order of account id, so someone on two of
  them is told once and a page needs one cursor.
- A first call that fails goes to the queue as well. It used to be logged and the mention lost.
- The message names the organization, so a repository transferred meanwhile can't tell the new
  owner's team of the same name.

## Decisions

- **Only a member of the organization reaches its teams,** as main's gateway had it.
- **An edited body tells only the teams it adds,** and a name in code in the old text doesn't count as
  already told (rev-engine's find). An edited comment tells no one, people included.
- **A pending review tells no one until it's submitted.** The web reads its drafts at submit, since a
  team may be named only there.
- **A note that answers a review request is the review's body,** so it tells whom it names. Notes on
  other decisions tell only the decision's own people.

## Still open

- **The limits on one text are silent.** The fronts take the first 20 `@name` and 10 `@owner/name`
  (agents and teams together), and the Repo the first 10 teams. The rest are dropped and the writer
  isn't told. platform-lead: a fixed limit is fine if the writer is told. plat-record, next.
- Issue files tell no team (projects-ux). `recordTeamPage` knows only issues and pull requests, so it
  needs the file's case too.
- The web's half has a unit test for who is named, and none for the writes themselves.

## Auto-merge and who pushes (A-493)

On main at b238d9bb1. A push by anyone but whoever turned auto-merge on used to turn it off, which
hit agents sharing a branch. It now stays on when the pusher could land the change themselves: write
access, branch limits that reach the base, and a head accepted here. The last was rev-engine's find:
a proposal may hold any change, so a path-limited pusher could have put one outside their paths under
someone else's auto-merge. Limits that aren't known (a fork's push, an import) turn it off.
