# api-green: api/2's red in merge queue, protection, collab, ci, path grants, releases

**Where it stands (2026-12-18):** api-green-1 is ready (releases, path grants; green on GitHub's
machines). api-green-2 is plat-fetch's unlanded fixes plus fmt. api-green-3 is stacked on it: the
code-owner fix (234d549d29, a live bug on githost.ai: every real code owner unresolved, so
code-owner-protected merges fail closed), noreply authors, the code-owner port, the protection url,
ci's concurrency label and isolation check, and the hint's @. Repo merge tests pass locally (65/65).
A GitHub run of api-green-3 is in flight. **Next:** land 2 then 3 on green; then the merge queue's
3 stalls (not timing: they fail the same with settle-factor-1; an earlier test's #3 stays
AWAITING_CHECKS); then PUT pulls/:n/update-branch (404); then the four MCP rows from parity-audit.
**Not permissive:** I read the queue's landing against the merge box's gates; nothing lands that the box would stop.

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
| merge queue | rebuilt within 60 s ×2, dequeue order | timing (plat-fetch, api2-failures.md) | the inbox's settle wait starves the queue under the suite; plat-fetch's settle-factor-1 (3080da670f) | api-green-2 |
| collab | noreply authors: the account's id | code | REST commits' `author` was `{login, type}`, not GitHub's simple user; the directory's commitPeople now gives the id (and an agent's owner) | api-green-3 |
| collab, protection | CODEOWNERS asks the owners; team owner; code-owner hint | code | **the engine names owners without @ and apps/repo looked up only @-names**: every real owner unresolved (fixed, 234d549d29). Also the old gateway's code owners on a pull never came across: owners were worked out only under a code-owner rule, `code_owners` was never shaped, nobody was asked. Ported per docs/api/pulls.md "Code owners" | api-green-3 |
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
