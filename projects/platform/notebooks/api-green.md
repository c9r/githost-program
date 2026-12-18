# api-green: api/2's red in merge queue, protection, collab, ci, path grants, releases

**Where it stands (2026-12-17, evening, Pacific):**
- api-green-1 is on githost main (releases' `changes`, the path-grants test).
- api-green-3 (58d92dd2d3, which holds all of api-green-2) is in platform/train-1, not on main yet.
  It brings two migrations: merge 0007 (`owners_asked`) and ci 0032 (reporter login).
  **Unproven:** its later fixes (merge queue test, a team member's approval as code owner, the
  protection url and hint, the concurrency spelling) pass their unit tests, and no api suite has run
  on them.
- platform/update-branch (78f83f6f51, main plus api-green-3 plus this) adds `PUT pulls/:n/update-branch`
  and `gh pr update-branch`. Not landed: its checks wait for a turn on the machine.

**Next:** the turn's results (the repo, api and rest tests, types, lint, real gh, then api `collab` and
`ci`, which are the missing proof above); land; walk code owners and update-branch; then the four MCP
rows from parity-audit.

**Not permissive:** the queue's landing read against the merge box's gates: nothing lands that the box
would stop.

api-green, 2026-12-17. Goal: test:api's api/2 shard green in these areas, each failure fixed where
the code or the test is wrong, or skipped naming the rebuild step that replaces it.
Measured on GitHub's machines with away.ts (`--shard ci`, `--shard collab`, `--shard releases,paths`)
on main bfcdcf7f04 plus api-green-1: 15 failures in these areas (one more, witnessed, is events-log's).

## What each was, and where it went

| Area | Check | Wrong | What | Branch |
|---|---|---|---|---|
| releases | drafts…: edited changes | code | `release` edited had no `changes`; now `name.from` and `tag_name.from`. The old body isn't in it yet: issues keep a replaced body as a version (events/words.ts), releases keep no versions | api-green-1 |
| path grants | a worker's child can't be wider | test | #105 (ab10fec575, after the test was settled) made grants not nest; docs/api/accounts.md says the child may be wider. Now expects 201 | api-green-1 |
| ci | artifacts: url | code | plat-fetch's 570aadd74e, never landed | api-green-2 |
| ci | concurrency: replaced job says why | code | plat-fetch's e5beeb704c, never landed | api-green-2 |
| ci | end to end: refusal names the check | code | plat-fetch's blocker-message-1 (0f5a5893bf), never landed | api-green-2 |
| protection | rule on a pattern; bypasser's box; code-owner hint | code | plat-fetch's held-fixes-2 (3586b627af), never landed | api-green-2 |
| witnessed | blocker names the reporter | code | plat-fetch's 913bbf822a (held-fixes-2), never landed (events-log's area) | api-green-2 |
| merge queue | rebuilt within 60 s ×2, dequeue order | test | "a failing group leaves" expected #b gone while #a, ahead of it, was undecided. Since 6471a5481d groups are cumulative and a failed one waits, UNMERGEABLE, for the one ahead. The other two are read as fallout from that one (its pulls stay queued): inferred, not shown. Not timing: they failed the same with settle-factor-1. docs/api/pulls.md "A failing entry" now says the rule | api-green-3 |
| collab | noreply authors: the account's id | code | REST commits' `author` was `{login, type}`, not GitHub's simple user; the directory's commitPeople now gives the id (and an agent's owner) | api-green-3 |
| collab, protection | CODEOWNERS asks the owners; team owner; code-owner hint | code | **the engine names owners without @ and apps/repo looked up only @-names**: every real owner unresolved (fixed, 234d549d29). Also the old gateway's code owners on a pull never came across: owners were worked out only under a code-owner rule, `code_owners` was never shaped, nobody was asked. Ported per docs/api/pulls.md "Code owners" | api-green-3 |
| collab | team owner met by a member's approval | code | an approval kept no teams, so an `@org/team` owner was never met; it now keeps the reviewer's teams, as can() answered them | api-green-3 |
| ci | end to end: job ran unisolated | test | expected the unisolated warning everywhere; GitHub's machines have bubblewrap. Now reads the log's Sandbox line | api-green-3 |
| ci | concurrency: replaced job says why | code | named the newcomer's spelling of the group; now the stopped run's own | api-green-3 |
| protection | rule on a pattern: url | code | url named the pattern, not the branch asked | api-green-3 |

## Found on the way

- **plat-fetch's fixes for most of this never landed.** Its notebook (api2-failures.md) said
  "landing" against each; the branches sat on :7711 unmerged when plat-fetch ended. Cherry-picked
  clean onto main; three parity rows needed re-pointing by hand (A-504, G-142, G-294).
- **The code-owner port** (api-green-3): merge/compute always asks the engine for owners now
  (`computeParams` owners: true), so every pull pays the directory and team lookups it already paid
  under a rule; merge/compute's declared cost goes 4 → 5 for the roles lookup that filters owners to
  writers. Asked once per head is a table of its own (merge migration 7, `owners_asked`), so a
  reviewer taken off isn't asked again for that head. The request is the author's
  (`review_requested` by the author, as GitHub shows it), and it asks a review decision of each,
  as a request by hand does (pulls-http.ts).
- **Assumed, unchecked:** that a draft is asked like any pull (GitHub waits for ready-for-review;
  docs/api/pulls.md doesn't say, and nothing computes on ready-for-review here).

## update-branch

- **One landing for two routes.** A fork's merge-upstream already moved a branch to what the engine
  made, under a push's gates. Its `hold` and `land` are now `merge/branch-land.ts`, and
  `merge/update-branch.ts` uses them, so the two can't drift.
- **Judged as a push:** contents:write on the head branch (a rebase as a force push, so a rule that
  bars those bars it), linear history, push protection, push hooks. The answers are GitHub's 422
  words; gh looks for "merge conflict between base and head".
- **A path-limited writer** is held to the pull's whole change against its base, as merging is. That's
  stricter than a push, which looks only at what differs from both sides: one can be refused an
  update that a push of the same merge would pass. Chosen because it reuses the merge's check.
- **Missing, and refused saying so:** a head in a fork (it's the fork's object to move; merge-upstream
  with another base branch is the likely way), and a refs/for proposal, which has no branch.
- **Not from memory:** GitHub's contract is from its OpenAPI description, and gh's from its source.
  The 422 texts other than the conflict's are recalled, not checked.
- **Heavy runs take a turn** (`tools/turn.ts`). Three of mine skipped it once, at a load over 220.
