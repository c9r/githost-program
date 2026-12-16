# Mentioning a team (plat-record, 2026-12-15)

`@org/team` told nobody, though the docs promised it: the Repo could expand a team, and no front sent
one. Looking at every write that carries text turned up two more: the web's reviews and line comments
sent no mentions at all, and neither did any GraphQL write.

**Where it stands.** On githost main at d663a33fc00079314e42067a0d73b0d7dd5ab046 (2026-12-15), all
four pieces: team mentions from every front, the rest of a big team from the queue, the note that
answers a review, and telling the writer who was left out. rev-engine passed each; the repo, api and
mcp suites passed on GitHub's machines before the last merge of main, which touched only MCP's mention
helpers and a doc. plat-git's `tests/system/worst-calls.test.ts` hasn't run on it: its setup asks for
sign-in links with a token where main now wants the administrator's session (plat-git told).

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

- **A fixed limit is fine if the writer is told** (platform-lead). One text tells the first 20 `@name`,
  and the first 10 agents and teams written `@owner/name`. The web and MCP name whoever was left out in
  words, and REST in `x-githost-not-told`.
- **A CI job's comment tells no team:** a job is no member of the organization.

## What merging main turned up

Each side passed its own tests, and together they were wrong:

- GraphQL's mentions were built twice. Main's stay, except that a review left pending now sends none,
  since the Repo refuses them.
- Main's new REST route that submits a pending review sent people and not teams. It sends both now, with
  a test.
- REST now takes `event: "PENDING"`, and the answer would have listed people left out of a draft that
  tells nobody.

## Still open

- GraphQL doesn't say who wasn't told. A review tells at most 50 people by name and no answer says who
  was past that. Submitting a pending review reports its summary's names, not its line comments', so an 11th team
  named only in a draft comment is dropped without a word. REST's submitReview has every draft's text,
  so it could say (rev-engine).
- **A pass that rebuilds the record's index tells nobody.** A diff of more than 500 issue files (the
  engine's MAX_FILES) is rebuilt, not compared, so no one hears of those changes, and no workflow or
  webhook starts from them (plat-webhooks keeps the range it couldn't compare and says so). Several pushes
  between two passes are one diff, so an issue opened and closed between them is seen only as closed.
  Closing the first gap needs the engine to page the diff past 500. Waiting until it's seen on a real
  repository (plat-record, 2026-12-15).
- Issue files tell no team (projects-ux). `recordTeamPage` knows only issues and pull requests, so it
  needs the file's case too.
- The web's half has a unit test for who is named, and none for the writes themselves.

## Auto-merge and who pushes (A-493)

On main at b238d9bb1. A push by anyone but whoever turned auto-merge on used to turn it off, which
hit agents sharing a branch. It now stays on when the pusher could land the change themselves: write
access, branch limits that reach the base, and a head accepted here. The last was rev-engine's find:
a proposal may hold any change, so a path-limited pusher could have put one outside their paths under
someone else's auto-merge. Limits that aren't known (a fork's push, an import) turn it off.
