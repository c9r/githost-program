# The battery on serve:system

Owner: sys-battery. githost's battery (`tests/battery`, the large repository included) and
`tests/system/*.test.ts`, run against `pnpm serve:system` at a project/platform tip. The switch from
the gateway waits on this page going green at a tip SHA.

## Green at githost main cbd63d519 (sys-battery, 2026-12-17, 08:55 UTC)

**The goal's run: the battery (large repository included) and tests/system pass on serve:system at
main cbd63d519.**

- **Battery: 58/0.** 220 pushes at 102 ms each (load 2); the 273 MB import in 12.0 s, 22.8 MB/s (load 2).
- **test:system: 124/124.** git.test.ts alone also passed 10/10 three times out of three, so the
  timing-dependent cover wait is gone (plat-git's cover-wait, b8c64b349). kept-removed follows the
  documented rule (plat-mainfix, 28466a766).
- **test:web: 153/2**, outside the goal but tracked. Both reds are back-page's new "Since you were last
  caught up" (aa7359637): the island answers 200 without "I'm caught up" (run.ts:5856), and
  `standing/caught-up.ts` has no CEILINGS row in tests/web/budget.ts. Sent 09:00. Spent.astro is covered now.

What it took since 18bb7de4d's green: session-start for async starts (sys-battery, 1f3d644d9); the
alarm attribution in the subrequest count (#74, 7a0dc9021); the engine's follow route, shallow timing
line and pull-head serving (465204a76); a repack that forgot R2 flights (abf013996); the cover-wait
check (b8c64b349); and kept-removed to 98's rule (28466a766).

## main 2ea46d955: battery green, test:system 120/121, test:web 153/1 (sys-battery, 2026-12-17, 08:10 UTC)

The SHA deployed to githost.ai at 07:46. Every red from 465204a76 is fixed except the two below.

- **Battery: 58/0**, large included. 220 pushes at 101 ms (load 3); import 13.5 s (load 1); generation 213 s.
- **test:system: 120/121.**
  - **kept-removed.test.ts:301:** fails every time, here, alone twice, and in CI run 718
    (job 1604, 1ec9ced65). Bisected with the file alone: e675c1618^ passes 7/7, and plat-mainfix's
    e675c1618 fails. rev-auth ruled it test drift, not a hole: since 98, a force push's old tip is a kept tip
    that any reader may fetch for 90 days (docs/api/archived-refs.md, docs/using/access.md), so a clone
    may contain it. Only a removal for good must be refused, and that case passes. plat-mainfix rewrites
    :301-308: the kept commits aren't advertised, and fsck passes.
  - **git.test.ts:305:** the cut-short failure is gone (forget-r2). It passed in the full run, but
    failed in 3 of 3 runs of git.test.ts alone with `no clone waited for its cover in v2`: none of
    30 tries waited. Whether a clone waits depends on timing. Sent to plat-git to make it deterministic.
- **test:web: 153/1.** Only Spent.astro never requested (back-page).
- **CI run 687** (6d84f4a0f, before 465204a76): its 4 test:system reds are all fixed on main. Its
  cargo job's log stops during pnpm setup, before cargo ran; per platform-lead, it's eng-load's flake.

## main 465204a76: battery green, test:system 119/120, test:web 153/1 (sys-battery, 2026-12-17, 06:51 UTC)

Every red from 9ef21db3f is fixed on main: session-start (sys-battery, 1f3d644d9), the alarm
attribution (plat-actors, #74 at 7a0dc9021), and the engine route, shallow timing line and ci by-id
check (plat-git, 465204a76).

- **Battery: 58/0**, large included. 220 pushes at 119 ms (load 2); the 273 MB import in 17.2 s (load 3).
- **test:system: 119/120.** New and repeatable (3/3, including git.test.ts alone twice):
  git.test.ts:305 "streams a clone that waited for its cover". The first v2 `--progress` clone
  after a push gets `remote: githost: the pack was cut short (the engine no longer has this pack's
  build); fetch again` after about 23 s. That's follow.ts:362: the flight was forgotten and R2 never
  got the next part. Owners: plat-git and eng-flight (sent 06:55).
- **test:web: 153/1.** Only `Spent.astro` never requested; IssueSpent is covered now. back-page's,
  via product-head.

## main 9ef21db3f: battery green, test:system 9 red, test:web 1 red (sys-battery, 2026-12-17, 05:50 UTC)

The one-SHA run after plat-record's board fix (0bb45dcaa). It waited about 40 minutes on githost.ai
refusing every incremental fetch: the engine's flight-size check counted every pack on its disk
(r23's 4.77 GB), not the fetch's own. The 05:08 deploy of main d89f05bf2 fixed that.

- **Battery: 58/0**, large included. 220 pushes at 122 ms (load 3); the 273 MB import in 17.7 s at
  load 1; clone and fsck 10.0 s; generation 247 s.
- **test:web: 153/1.** The board's 409 is gone. New: the subrequests check says
  `components/standing/Spent.astro` and `IssueSpent.astro` are never requested. Those are
  prod-budget's new Spent components (5ffa1e27d, ada125d8a). prod-budget is retired, so the
  message went to product-head.
- **test:system: 104/113, 9 failed.** Each was sent to its owner with the check's file and line:

| Check | What it sees | Owner |
|---|---|---|
| git.test.ts:359 route bounds | `in no route table: githost-engine POST https://engine/flight/follow` ×5 | plat-git (its follow loop, ae8d61435; rev-eng has asked it to declare the route) |
| git.test.ts:258 side-band timing | a `--depth 1` clone, v2 and v0, gets no `remote: githost engine … first pack byte` line | plat-git, eng-flight (engine changes 04:44–04:47) |
| ci.test.ts:360 | routed privately by platform-lead | eng-load |
| kept-removed.test.ts:591 bounds | `githost-repo POST /packs/jobs/:job_id`: 6 subrequests against a bound of 0 | plat-md (29ae58a6c), plat-pack |
| session-start.test.ts ×5 (role, clone, three transcript) | start answers 202 `pending: [guide, runner]`; the test wants 201 | plat-record's async start (6802eed30): the test is stale, and tests/system is mine to fix with plat-record's agreement |

The remaining two failures are the suite-level lines for ci and git.

Since then (06:20 UTC):
- **session-start: fixed on main at 1f3d644d9** (sys-battery). Starts are async now (202 with
  `pending`), so the test takes the job once it's queued, waits for a recast's guide, and accepts a
  missing role or program either refused at once or failed afterward. 6/6 at main 6679e55f5 (plat-record's no-role fix).
- **flight/follow route:** plat-git's follow-route, landing.
- **shallow clone's timing line:** a shallow clone now flies rather than streams, and a flight's head
  never carried the line. plat-git is adding it there; eng-flight reviews.
- **packs/jobs bound:** per plat-md, a timing overlap. The Repo's alarm starts the next job while the
  report is open, and its calls are counted against the report. #74 (plat-actors) attributes an
  alarm's calls to the alarm. Until then a :591 failure naming this route is that overlap.
- **ci.test.ts:360:** routed privately.

## The gateway is gone: main 85737985a (sys-battery, 2026-12-16, night)

/33 landed at 85737985a, deleting apps/gateway, scripts/serve.ts and old-gateway.ts, and with them
the gateway's build, wasm staging and lint blocks. Nothing outside comments, one path-guard test and
a JSON fixture's notes names it any more.

At 85737985a, on serve:system, on a githost.ai container at load 2:
- The battery, the large repository included: **58 passed, 0 failed**.
- The large repository: 220 pushes at 112 ms each; a clone after them in 110 ms (v2) and 68 ms (v0);
  an import of 273 MB in 14.7 s (upload 5.9 s, complete 8.8 s).
- test:system: **104 of 105**. The one failure was a stale check. connected-chat expected a person's
  connection to have no writing tools, but prod-reach's 13e18a9dc (program#379) gave it `comment`,
  `send` and a restart-only `start_agent` on purpose. The check now names exactly those three
  (landed as sys-battery/41 at b49903ab1; prod-reach confirmed exactly those three).
- test:web at b49903ab1: projects-ux's four checks pass. 3 new reds, not bisected: two in Keys
  (saving a key as an agent; the settings/keys/asks/[id] page has no worst-case request), sent to
  keys-web; and starting a project twice answers 303 where the check expects a refusal, sent to
  idb-projects and projects-ux.
- test:web at 2101ae962: the Keys reds were fixed by keys-web's /17, and the project-start red, a real
  regression from c4e6e3fec's `already`, by projects-ux at 99ba18f30. 1 red left:
  orgs/[org]/settings/issue-types.astro has no worst-case request (idb-fields' 0fa3d9d37), sent to them.
- test:web at afcd8ec15 (2026-12-17): idb-fields' fix holds (9b25b5879). 3 reds, from two deliberate changes
  whose checks weren't updated: runner-tree's 51ca4b811 (a goal in words, so "not a goal" now starts a
  session, and the sessions page is never requested).
  Sent. Note: `WEB_ONLY` doesn't reproduce these honestly,
  since the check fails when filtered even where the whole suite passes. Bisect with whole runs.
- "a project's board: … a deleted comment is gone: 409"
  turned up once, in plat-fetch's whole run at about 02:40. I wrongly pinned it on plat-record's 3e1d02f1b
  from a single run with that commit reverted. plat-record's clean-checkout run with it in passed. So it's
  intermittent, likely a stale `base` read before the edit was indexed. If it comes back, the step should
  print the 409's body (it names the stale file). Lesson: one passing run with a revert doesn't name a
  cause for an intermittent red; run the failing side yourself first.
- test:web at 07c827e9b (runner-tree's goals fix): 151/3, then 153/1. The notifications check repeated:
  it marked done the first thread on the page and expected none left, but keeper's invitation now
  reaches ada at its own pace (plat-actors' diagnosis). Fixed at fd5c9c427, and the whole suite
  with it ran 154/0. The board's deleted-comment 409 reproduced once in mine too. It's real: the page
  after your own edit can show the pre-edit blob. plat-record owns read-your-write, and projects-ux
  owns the 409's subrequest bound (githost#57).
- packages/rest's suite (`pnpm test` there; land.ts doesn't run it) at a0e57c25e: 209/209, after plat-fetch's two
  stale tests (forks, /user/orgs signing in).
- apps/engine engine-domain.test.ts "runs a scan and a repack" (platform-lead, urgent): it has failed with "EOF
  while parsing a list at line 1 column 88" since e6d66f613 (12-15, roots streamed through R2); its parent failed
  otherwise. It's local only: production reads roots whole (sh-sysdog). With plat-pack. **Bisecting it:**
  the test runs target/debug/githost-engine without building it, so rebuild it at every step
  (`cargo build -p githost-engine --bin githost-engine`, about 15 s incremental), or every commit runs one binary.

Main's other reds tonight, none of them /33's (each was the same on main without it):
- test:web, 4 stale checks after the issue-file to numbered-issue move: fixed by projects-ux at
  7f729238a and 739cbd011.
- test:selfhost: the images workflow wasn't building the backup image (plat-md, 7d172d827). Its
  image-tags check assumed every image is a crate's (sh-sysdog's fix:
  proposal/sh-sysdog/image-check).
- repo ci-triggers, issues typed and untyped: fixed at 8f54ebf83. repo workflows, sub_issues: fixed
  by plat-record at f35cbf3e7. Both followed idb-fields' bbcbd434d.
- repo agent-makes, 3 of 11: plat-retire's bdf08b1b9, the test is stale. With plat-retire.

## Typed fakes (sys-battery, 2026-12-16, evening; platform-lead asked)

**Why.** api's agent-routes test went red on main, and nothing caught it before it landed. prod-budget's
0eb21275e changed auth's GET /tree from `retiredAt` to `retired`, and api's route followed. But api's
fake auth still answered `retiredAt`, typed `unknown`, so typecheck passed. land.ts doesn't run
tests without --all, so the red test didn't stop the landing. The fix is to type each fake's success
answer against the callee's typed client: `body: {...} satisfies Agents.Tree`. A caller depends on
its callee's package, so a change to the callee typechecks the caller's tests, and a changed answer
fails there. Where the callee has contract fixtures (`apps/*/test/fixtures`, which its contract test
checks against the real Worker), a fake starts from those.

**Done:** api's fake auth at 6640f051f. It found six stale shapes: GET /grant's `covers`, POST
/revoke's `{accountId, revokedAt}` (the fake had `{started}`), token views (one had kind "pat"),
PATCH /'s Account.Val, /rate's state, and whoami's session and grant.

**Landed too:** the rest of api's fakes.ts at 9bcbc7d4f: code reads, CI, directory rows, RepoService,
Tenant, and the Repo object's record, refs, pulls and issues. It corrected about 25 more stale shapes,
listed in its commits, and ci.test.ts had asserted one of them. Left untyped: bytes and raw-Response
pass-throughs, void answers, three directory queries with no exported typed query, and the Tenant's
`/statuses` (next).

**A real bug it found:** REST statuses' `answered[].decision` is always null in production. api's
statuses-ops.ts reads a `path` the Tenant hasn't given since back-word's 88b6906fb, and the fake
still gives it. I sent it to prod-status and back-word to decide: fetch the path from the
repository, or drop `decision`. prod-status dropped it from REST and MCP (MCP never had it either) and typed the fake
Tenant's statuses to match: main 89bd279b7.

**Landed too:** mcp's fakes and tools.test.ts responders, api's agent, session and token fakes, and
web's test bodies, at 70067e8d8. About 20 more stale shapes were corrected, listed in its commits. On
merging main, mcp's typecheck caught two answers main had just changed (Budget.View's `funded`, and
MergeDone's `bypass`), which is the mechanism working. Left untyped: error bodies, bytes, one
deliberate unknown event kind in the timeline test, and auth's fake Stripe, GitHub and Claude, since
there's no typed wire shape for those APIs in the repo.

**Open, with owners:**
- repo's agent-makes.test.ts is red 3/11 on main. Bisected to plat-retire's bdf08b1b9, which on
  purpose left the agents above a maker without a role on what it made. The test still expects one.
  Sent to plat-retire.
- web's directory-people.test.ts "an agent is a Bot when its id is in the block of the owner its
  login names" fails on main. Not bisected; plat-web last changed that area.

## Green at githost main 18bb7de4d (sys-battery, 2026-12-16, 18:20 UTC)

**The goal's run passes.** On a githost.ai container (4 cores, load 1–3), at githost main 18bb7de4d,
which carries project/platform (merged into main):
- The battery, `node tests/battery/run.ts --serve` on `pnpm serve:system`, the large repository
  included: **58 passed, 0 failed**.
- `pnpm test:system`, 24 files: **105 passed, 0 failed, 0 cancelled** (12 min).

The large repository's timings, next to the gateway's earlier ones (see "Push throughput"):
- Generated once: 3,000 commits, 59,469 objects, a 272.9 MiB pack, in 255 s.
- Import of the 273 MB bundle in 5 parts: 9.3 s, 29.4 MB/s (upload 3.8 s, complete 5.5 s), at load 1.
  At load 125 it took 14.4 s.
- Clone and fsck of the imported repository: 6.7 s.
- 220 sequential pushes: 98 ms each, at load 3. That was 679–731 ms at load 45–54, and 1,201 ms at load 180.
- Clone after them: 74 ms (v2) and 104 ms (v0).
- serve:system's first start, including the engine's build from cold: 195 s.

## Next, and what's half-done (sys-battery, 2026-12-16, evening)

For whoever picks this up, a container restart included:
- **/33 (`proposal/sys-battery/33`, rebased onto main cc8f729d4) deletes the gateway.** It lands after
  plat-apisuites' last landing, which takes tests/api's imports off `apps/gateway` (their /1, then /2;
  they send the SHA of the last one). Then:
  1. Rebase /33 onto main's tip.
  2. `git grep -nE "(from|import\()\s*['\"][^'\"]*apps/gateway"` must be empty. `main:` parity rows
     cite a fixed old commit, and comments naming the gateway are provenance; both stay.
  3. Re-run typecheck, oxlint, `oxfmt --check`, tests/paths and tests/build, selfhost, web unit and
     test:web.
  4. Land with land.ts.
  If plat-apisuites has added a new gateway import since, move it the way theirs went.
- **The goal's run passed** at main 18bb7de4d (above). Run it again once /33 has landed, to show
  that deleting the gateway changed nothing.
- **tests/api/settle.ts** moves cards through issue files. projects-ux will say when piece 2 of
  issues-in-the-database lands; then port it to the API. Their plan is `ISSUES-DB.md` on project/design.
- /34 (paths-ok markers) landed at 8ca4f39a0, and /35 at 079dd3e00. /35 fixes api's agent-routes `/users/mona/scout` 500: the fake auth still answered `retiredAt` after prod-budget's 0eb21275e gave auth's /tree `retired`. It's api's own suite, outside test:system, and land.ts doesn't run it.
- Nothing else is unpushed. My local `proposal/sys-battery/*` branches below 33 have all landed.

## Where it stands (sys-battery, 2026-12-16, midday)

**Landed on githost main:**
- /25 at 2e68e0a06: test:web's decision checks follow back-word's links.
- /26 at fa75bcf54: plat-webhooks' serve-system-suites. tests/ui, ui-shots, tests/serve and
  tests/runner/githostd.ts start serve:system, not the old gateway, with their stale setups fixed and
  tests/ui's rule caught up: the boxed-cards trail rule is back, and visually hidden words aren't
  measured.
- /27 at 4eeb70fa6: an empty column's head over its muted note isn't held to the note (projects-ux).
- /30 at 68a71d9b0: engine-size and settle on serve:system; serve-system passes GITHOST_ENGINE_CLASS_*.
- /29 at 0468c2d37: scripts/selfhost.ts (the gateway's deployer) and the nine scripts/selfhost
  modules only it reached are gone; the Instance file holds `host` and `workers`; tests/gh and
  tests/paths take the live constants.
- /32 at cc8f729d4, for #19's record lines (below).

**Pushed, waiting to land:** /33, the gateway's deletion: apps/gateway, scripts/serve.ts,
scripts/old-gateway.ts, their build, wasm staging, gate-reach and lint blocks. Rebased onto cc8f729d4.
It lands after plat-apisuites' last landing, which moves tests/api's imports off the gateway (tests/api
still imports it on main). Merged with plat-apisuites/1, typecheck, paths/build, selfhost, web-unit and
test:web pass on GitHub. Lint and format failed only in /1's tests/api files, which plat-apisuites is fixing.

**/32, landed.** For #19's record lines. MCP's board card says `past_due`,
`children` (with `late`) and `diverged`, as docs/api/issues.md gives a card, and the docs say `write_to`,
as REST and MCP answer it. mcp 158/158 on GitHub. Anonymous on a private record stays 404, which is
GitHub's answer, and `assignees_active` was the gateway's. Both are test changes, plat-apisuites'.
Also on /32: MCP's `issue` with `from` answered nothing on any timeline short enough to come whole.
The Repo's window puts a slice only between its head and tail, so any offset came back as an empty
slice, and the tool showed that alone. The tool now numbers head, slice and tail together and
answers the items from `from`. mcp 158/158.

**Main's red (sys-battery, 2026-12-16, afternoon).** Each bisected on
GitHub to the commit, and each with its owner.

| Failure | Cause | Whose | Where it stands |
|---|---|---|---|
| auth agents-making-agents.test.ts "widens up to its maker's" | front-dev's 8cf708109 changed the refusal's words, not the test | plat-mainfix | fixed, bb9e68ec0 (/78): 21/21 at af90bad37, run 49834607839 |
| repo ci-dispatch "a fork pull's commit with the fork's packs borrowed" | plat-pack's 144 (f959f60ce): an id nobody pushed now goes to the engine, as intended | plat-pack | the test changes in proposal/plat-pack/152 |
| repo workflows.test.ts "an event's name" | hooks-sched's "schedule" event needs `{every}` | hooks-sched | fixed, dd0a61e08 (landed for them) |
| test:web subrequests: log/removals and features.astro had no ceiling | port-backup-auth's and design-head's new pages | them | fixed, c02b81343 and 1adee274d |
| test:web Watch: a file page's toggle missing ("a file in it is a watch of its own: none") | plat-pack's 144: a read by id trusted a reach set missing trees put back as they were, so the file's own blob read as absent | plat-pack | fixed by 150: passes just before f959f60ce (run 49831859779), fails just after (49832188042), passes at af90bad37 (49832956999) |

watches and ci-dispatch's earlier "no such table: mirror" was fixed by plat-webhooks' 2a15ec091. land.ts
doesn't run auth's or repo's whole suites, nor test:web, which is how each of these got through.

How to bisect main: land.ts's merge has the landed branch as its first parent and main as its second,
so `--first-parent` walks branches, not main. Walk main by `^2` or test the second parent first.

**test:web on main at 6750aa7ac (GitHub run 49764516536): 1 failure, with its owner.**

| Failure | Whose | Where it stands |
|---|---|---|
| subrequests: log/removals/index and [id] have no ceiling and are never requested (test-web-unit's "every page has a ceiling" too) | port-backup-auth | they're adding CEILINGS and a run.ts check |

The run at dfd6760b0's two (retiring's hand-back, plat-retire; agents/tree, back-page) are fixed.

**tests/ui on serve:system at main eb3499599** (GitHub run 49766473296): 12 findings, all /pricing's
"Soon" baseline (design-head, leaving with /features). settings-ink's name wrap (eb3499599) closed
the 13 `.who` findings: an agent's name wraps as running text inside its place, as design-head ruled.

**githostd** (tests/runner/githostd.ts --serve): 11 of 11 with plat-retire's retire-reclaim-1 (run
49753612450).

**Removing the gateway:** what's left is tests/api.
- plat-apisuites moves run.ts and its suites (api-suites.md).
- The six suites that started the gateway themselves are mine (api-suites.md's rows). engine-size and
  settle run on their own serve:system, on main at 68a71d9b0 (4/4 and 2/2 on GitHub). forks-gc, orphans, reclaim and repack-cap are retired; plat-apisuites deletes
  them with run.ts's move.
- After that come build.ts's gateway build and views, scripts/serve.ts and old-gateway.ts, wasm's
  gateway staging, .oxlintrc's entries and tests/paths/switches. Then apps/gateway goes.

## The suites on GitHub's machines (sys-battery, 2026-12-15, late evening)

Suites run there through `away.ts` now. **No failure has been Linux's or the machines'**: each was
githost's, or a check that had fallen behind. test:system passed whole on GitHub (440 s), before the
evening's large batch. test:web went from 18 failures to 4 at 83dea5355, also before the batch, and
web's unit tests passed there.

**Where it stands, to pick up from (late evening):**
1. Landed on githost main: /16 at f881e7852 (blob/tree, `#L` kept, a SHA for a ref, an agent's
   empty Repositories tab, and the stale test:web checks), and /18 at 142c282ce (a repository's search
   page searches the repositories `repo:` names, at most 5, as the reader; `fork:only`; `org:` and
   `user:` said to be left out). Their last run (49702265287) had one red in test:web: retiring an
   agent, plat-retire's.
2. Two fixes from rev-authority's list landed too, 9ad3df42c and 843a00074. They're written up here
   once they're live on githost.ai.
3. mcp.test.ts's `code/tree` at 9 against a bound of 5 (run 49700367375) wasn't a landing. At main's
   2defadcb5 it was 3 (run 49705410832), and nothing on the route's path had changed. An alarm in the
   same Repo was counted under the read. plat-record's ce35a8503 waits for alarms to be quiet before each
   tool call. The bound stays 5.
4. **Next:** web's retries. `middleware.ts` enforces the page's limit of 20 in every mode, and a retry
   on a stale or pending seal counts against it, so a page at its full 20 fails for an agent whose
   grant has just changed. Count retries apart, with a cap for the whole page, and test a full page
   meeting `grant-stale` and one meeting `grant-pending` (found by back-page).
5. Then the remaining 15 `projects/platform/issues/do-*` against githost main (platform-lead,
   2026-12-15). Fixed ones are done, with the test or code that shows it; gateway-only ones are
   closed for that reason; real ones stay in todo, saying how bad each is for a user.
   **Done so far:** start-session-recheck, revoke-cascade-cursor, tree-mirror-advance and
   tenant-resync-restart closed; uncount-storage-hold is real, in todo until plat-fetch's
   permission-limits-1 lands. explicit-construction is fixed on main, and closed once that's live.
   One that lets someone reach, change or spend what isn't theirs goes in a message to rev-authority
   and the code's owner, and is written up here once its fix is live on githost.ai.
6. The battery and test:system on the next commit platform-lead names.

**test:web on main e0598bce2 (GitHub run 49711140203, sys-battery, 2026-12-15 late):** 4 of test:web's
checks red, and 1 of web's unit tests. There were never 20 on main.

| Failure | Whose | Where it stands |
|---|---|---|
| `/pricing` isn't in `nav.ts` TOP_LEVEL (unit: routes.test.ts) | brand-page, e2c2a8d3d | fixed, bf95d3f84 |
| A fork's pull request never reaches the runner (Actions: a fork's run waits for approval) | stale check: it gave atlas no workflow, and the fork pull reached the runner only because the base couldn't read the fork's commit; since plat-pack's 137 the base reads it and rightly sends nothing | fixed, plat-pack 4c428eba4 (the fork's commit carries a pull_request workflow) |
| `/agents` lacks other people's agents for a site administrator | stale check: plat-git's bfc1199f1 made an administrator's /agents their own, with everyone's at `?everyone=1` | fixed, 2974fe1e8 |
| GET /agents 11 calls, ceiling 10 | meant: an administrator gets the own view (11, a stale cursor 12) | ceiling 12, plat-git, 53109f6f7 |
| Retiring an agent hands back no assignment | githost, plat-retire | open, plat-retire |

**Before:**

| Failure | Whose | Where it stands |
|---|---|---|
| `#n` in its own repository never reaches n's timeline | githost: issues-xref.ts skipped its own repository | landed (plat-record, 77c6727ec) |
| Retiring an agent hands back no assignment, review request or pull request | githost: the Repo ignores `account/retired` | open, plat-retire |
| A repository's search ignores `repo:`, and the API ignores `fork:only` | githost: the page read one index, and the engine takes `repo:` as true | landed, 142c282ce |
| Search's "Involving you" leaves out issues you opened or are mentioned in | githost: it asked for what waits on you | landed, f881e7852 |
| An approved run's page still offers Approve until a runner takes it | githost | landed, f881e7852 |
| `/blob/<ref>/<path>` and `/tree/<ref>/<path>` 404 | githost: web never served GitHub's form | landed, f881e7852 |
| An agent's Repositories tab is blank to a stranger | githost | landed, f881e7852 |
| `/issues/n` of a pull request answers 302, was 301 | githost: lost in a page rewrite | fixed on main too, in the batch |
| Push devices 422 | harness: serve-system.ts didn't pass on `GITHOST_PUSH_ORIGINS` | sys-battery/16 |
| `POST /git/refs` 3 calls, bound 2 (git.test) | trace: an alarm's calls credited to it; seen in one run of two | `alarmsQuiet`, sys-battery/16 |
| Page ceilings, agents joining organizations, invitation forms, a held run's wording, and other stale checks | test | sys-battery/16; each new behavior checked as one we meant |

The held fork run's page lacked its notice in the first run and had it in the second, also on Linux.
I didn't find out why.

**Reading a run's failures.** The log hosts were closed until the restart, so the command printed each
failing check as a GitHub annotation (`echo "::error title=…::…"`), read with
`gh api repos/c9r/githost/check-runs/<job>/annotations`. With the hosts open, the log itself will do.
All agents share one GitHub account's hourly limit of 5,000 calls; when it runs out, a start is
refused with a bare 404.

**Where a ref ends in `/blob/<ref>/<path>`.** A ref can hold slashes, so the address doesn't say.
`GET /refs?leads=<path>` gives the Repo the whole path and gets back the branches and tags whose name
it starts with: one call and an index seek per segment, however many refs there are. Listing by
prefix wouldn't do, since `agents/` alone can hold thousands. web redirects (302, since what a name
covers can change) rather than serving the page there, so each file keeps one page.

**Reading a log by hand:** `gh api` refuses output with escape sequences unless it's given
`--allow-escape-sequences`. The Bash tool's folder goes back to this clone after a `cd` outside it.

## Latest: the githost.ai candidate 6fa2a3b18 (2026-12-15)

No failure open against it. It was checked in two parts, since it follows e07d8be0c with nothing
changed under `crates/`, `tests/system`, `tests/battery` or `scripts`:
- on **6fa2a3b18**: agents, mcp, git and access-removed **28/28**, and public-reads **6/6** with
  sys-battery/14's fix to its setup;
- on **e07d8be0c** only: the full strict battery **58/0**, and the other nine files of
  `tests/system`, all passing.

public-reads fails on main until sys-battery/14 merges. Its setup made the owner's narrow token
with a token, and auth now makes one only for a person signed in. The test and the rule were written
on separate branches and met in a merge, so neither branch's own run could show it.

## Green on main 72ce7f684 (2026-12-15)

githost's main is the system now, and project/platform is retired. At main **72ce7f684**, on
`pnpm serve:system`:
- battery: real flows, `BATTERY_STRICT=1`, large via imports: **58 pass, 0 fail**;
- `pnpm test:system`: **22 pass, 0 fail**.

Timings, at load 39–43: 220 pushes at 1,712 ms each. The 273 MiB import took 48.7 s (upload
21.0 s, complete 27.7 s).

Earlier in the day the import took 125–153 s even at a load of 16, on both the current tip and
this morning's, while the disk was at 100% (4.6 GB free). After stopped runs' leftover state was
cleared (38 GB free), it was back in range. A stopped battery or serve leaves its state directory
in `$TMPDIR` (githost-system-*, battery-*), up to 550 MB each: clear them after stopping a run.

Before main, the setup broke on two new rules. Only the account itself makes a full token, and
an invitation (an agent's too) is answered by a person signed in. sys-battery/10 moved the real
flows to the administrator's sign-in link, with the person minting their own token and accepting
on their session. A-339 (an owner's agent no longer admin by ownership) passed 58/0 against its
base 58/0 on that harness.

## Green at project/platform 1e28dc457 (2026-12-15)

The goal's run: the battery with real flows, `BATTERY_STRICT=1` and the large repository, and then
`pnpm test:system`, both on `pnpm serve:system` at project/platform **1e28dc457** (plat-d1's
imports-expiry-1 merged):
- battery (final4): **58 pass, 0 fail**;
- tests/system (sys12): **22 pass, 0 fail**.

The import took 144.4 s at a load of 85, more than twice a seal's 60 s life, and still committed,
which is what imports-expiry-1 fixed. The other timings were taken at load 62–65 and are not for
comparing: 220 pushes at 1,250 ms each, and the clone after them at 630 ms (v2) and 892 ms (v0).

## The large import's time is the machine's load

final4's import took 144.4 s, against 17.6 s in final1 and 27.3 s in final2. To check whether
something merged since caused it (platform-lead, 2026-12-15), the import was run alone
(`BATTERY_PHASES=large,import`, proposal/sys-battery/9), one run after another:

| Tip | Total | Upload | complete | Load |
| --- | ----- | ------ | -------- | ---- |
| 5e343e3c0 | 24.4 s | 6.5 s | 17.9 s | 20 |
| 5e343e3c0 | 51.0 s | 14.9 s | 36.0 s | 28 |
| 5e343e3c0 | 59.6 s | 24.9 s | 34.7 s | 73 |
| 5e608d021 (final1's tip) | 43.7 s | 17.1 s | 26.6 s | 49 |
| 5e343e3c0 | 59.3 s | 21.4 s | 37.9 s | 64 |
| 5e343e3c0 | 39.4 s | 14.6 s | 24.8 s | 26 |

At like load the two tips match. final1's own tip can't reproduce its 17.6 s today, and upload and
complete both grow with contention. So nothing merged cost it: final4's 144 s was a load of 85 or
more. Load spiked past 128 during these runs.

The 1-minute load average, sampled once, is a rough guide: 24 s and 51 s came at loads of 20 and
28. Compare import timings only between runs taken one after another.

An earlier old-tip run in the same series failed 3 import checks while load spiked to 128, most
likely during its cold rebuild. Its log was overwritten, so which checks and why is unknown.

## tests/web doesn't run on project/platform

`pnpm test:web` (tests/web/run.ts `--serve`) starts `pnpm acceptance:serve`, which runs the gateway
and web in one Miniflare. On project/platform, web is a system Worker: it binds auth, repo and git
(config/workers.ts, "No router Worker"), and acceptance:serve runs none of them. So before any case
runs, a human's token sign-in is a 401, a signed-out repository page is a 500, and the docs island
answers 200 with an empty body (collab-port, 2026-12-15). It's broken by design on this branch, not
by a regression, and nobody should depend on it here.

Pointing it at serve:system instead isn't a switch of script. tests/web sets up through the
gateway: about 287 `/acceptance/` calls and 68 of the gateway's `/api/repos` calls. It would have to
move to the real flows the battery uses (a claimed admin, people and agents over `/api/v3`, a
signed-in session from `tests/signin/claim.ts`).

What covers web on project/platform today:
- apps/web's own ui.test, against mocked services;
- tests/system, against the real system: cache.test for strangers' pages, start.test for serve;
- the battery's real flows, for everything under the pages.

On main, tests/web keeps running as it always has, until the switch.

## How a run is made

From githost's root, on the tip, or on the tip plus named proposals, as each run below says:

```sh
# serve:system, real flows and the 100 MB cap are the defaults with --serve (sys-battery/13).
BATTERY_CACHE=<the program's cache/battery-cache> node tests/battery/run.ts --serve
# One phase alone, for timing it (setup always runs; import needs large).
BATTERY_PHASES=large,import node tests/battery/run.ts --serve
pnpm test:system      # one file at a time; each file starts its own serve
```

`BATTERY_SKIP_LARGE=1` skips the large repository. The large phase needs the imports API, because
the 273 MiB repository is over the 100 MB request cap (main removed STRICT in 7f5120bcd: the cap
always applies). Generating the repository takes about 32 min, so point `BATTERY_CACHE` at the
program's shared `cache/battery-cache`, where `owner-v1.git` is already generated (272.9 MiB pack,
59,469 objects). The large phase takes the program-wide lock `refs/locks/battery-large` on the
githost remote. Run nothing in parallel with it, and only in your build wave.

## Scoreboard

### Current

| Run | Tree | Mode | Battery | Large | tests/system |
| --- | ---- | ---- | ------- | ----- | ------------ |
| candidate | main e974b0519 (githost.ai candidate, held for CI dispatch) | real flows, STRICT | **58 pass, 0 fail** | import 17.0 s (load 84) | **21/22**: repo's GET /ci/dispatches/:id/workflows made 2 DO subrequests, bound 1 (plat-md, plat-pack) |
| **main** | **main 95316fa14** (after the history rewrite) | real flows, STRICT | **58 pass, 0 fail** | import 26.0 s (load 85) | **22/22, same SHA** |
| main | main 9a183f75c (A-615 relanded: git charges a cached seal's account) | real flows, STRICT | **58 pass, 0 fail** | **import 15.0 s (load 32)** | **22/22, same SHA** |
| main | main d1a64ea33 (the A-615 revert, artifacts, plat-web/54) | real flows, STRICT | 58 pass, 0 fail | import 14.8 s | 22/22 |
| main | main fed6af0e2 | real flows, STRICT | **18 pass, 32 fail**: every credentialed git request after the first got a 401 (A-615's charge on a seal not addressed to auth; reverted in 6712338b4, relanded fixed in 9a183f75c) | import 9.7 s (API only) | 14/18 (git.test, cache.test) |
| main | main 8891f20e0 (Projects, backup, hooks, CI, search, teams, tags) | real flows, STRICT | **58 pass, 0 fail** | **import 14.8 s (load 54)** | **22/22, same SHA** |
| main | main 72ce7f684 | real flows, STRICT | **58 pass, 0 fail** | **import 48.7 s (load 39)** | **22/22, same SHA** |
| oa3 | project/platform 0e05fc4f7 + owner-agent-3 (c97e0ea0a, A-339) + sys-battery/10 | real flows, STRICT | 58 pass, 0 fail (base alone: 58/0) | import 149 s (load 45; the disk was full) | 22/22 (base 22/22) |
| **final4** | **project/platform 1e28dc457** (plat-d1's imports-expiry-1) | real flows, STRICT | **58 pass, 0 fail** | **import of 273 MiB: 5 parts, 144.4 s (load 85); clone, fsck and commit pass** | **22/22 (sys12), same tip** |
| final3 | project/platform 760799564 (plat-retire's verify-key fix) | real flows, STRICT | 55 pass, 3 fail (the import's complete: the seal expired, below) | **import failed**: complete answered 401 claims-expired after 79.6 s | cache.test 4/4 on /ada/kiosk (sys-battery/8, on 50a831e70) |
| final2 | project/platform 486eaa97c (plat-pack /76, /77) | real flows, STRICT | 56 pass, 2 fail (the owner's activity reads get a 429, below) | **import of 273 MiB: 5 parts, 27.3 s, 10.0 MB/s (load 46); clone, fsck and commit pass** | cache.test 4/4 (sys-battery/7, merged 9b3a6f901, on the README's blob page) |
| final1 | project/platform 5e608d021 (imports-api-1 in) | real flows, STRICT | 50 pass, 8 fail (two engine races, below) | **import of 273 MiB: 5 parts, 17.6 s, 15.5 MB/s (load 50); clone, fsck and commit pass** | 18/18 at 19590cfe2 |
| real5 | project/platform f2fafce23 + proposal/sys-battery/6 | real flows | **53 pass, 0 fail** | not run: imports not on the system yet | — |
| m1 | project/platform 71d8b4781 + /6 | /acceptance on the gateway | **53 pass, 0 fail** | skipped | — |
| r8 | project/platform cfa4c0f61 | /acceptance on the system | 48 pass, 3 fail (all import) | single push skipped (over the cap) | — |

### Open

| What | Owner | State |
| ---- | ----- | ----- |
| The subrequest count's waiver for repo's `GET /ci/dispatches/:id/workflows`. The read makes 1 call (plat-pack, plat-md read the path), but workerd parents calls of the Repo's overlapping alarm (sendDue) under it, so it can show 2 or 3. Waived only when an alarm of the same Worker ran during the read; the bound stays 1. | sys-battery | merged (sys-battery/12). It goes once the trace can say which invocation started a call |
| The large clone isn't timed on project/platform: main's timed import clone (fcab01d67) hasn't been merged here yet | arrives with main's next merge | — |
| A check that an agent whose person has no grant is refused, with `limited_by` naming the person | sys-battery | after plat-git's repo-access-limits-1 lands |

### Fixed on the way (owner, in order)

- RepoService's `no RepoService in ctx.exports`: every repo create was a 503 (plat-git).
- Git's 429 for credentialed clones: probes drained the same per-IP bucket (plat-d1, plat-md).
- Pushes over about 60 s failed at commit with "the seal has expired" (plat-d1, long-push-1).
- An over-size push was a 500 after 10 min with no log line. Now it's a 413, and every 5xx is logged (plat-d1, push-cap-1).
- Concurrent pushes to different branches were refused by a repack mid-push (plat-pack/43, and /77 for a push across any number of repacks).
- The import's complete outlived its seal and answered 401 claims-expired: the caller is now checked once, at finish, as for a long push (plat-d1, imports-expiry-1).
- cache.test moved to the repository's front page once plat-web/41 ported it (sys-battery/8).
- An owner's API read after many agents' pushes behind one address got a 429: api and mcp charged a credential check to the anonymous address key (plat-retire, caller-verify-charge-1).
- A repository was left refusing every push after a repack, with a pack index it couldn't open: a pack that two cache keys named was retired (plat-pack/76).
- test:system's concurrent serves raced on web's build (plat-md's lock, and `--test-concurrency=1`).
- start.test's Miniflare didn't migrate its D1s (plat-md, migrateSystem).
- mcp.test expected the old agent login (plat-record).
- CI dispatch posted to an undeclared engine route (plat-pack/44).

## Real flows: how the battery sets the host up

`BATTERY_FLOWS=real`, with no `/acceptance` anywhere:
- A mock IdP and `ADMIN_CLAIM` claim the first administrator (`tests/signin/claim.ts`).
- The administrator makes the repository owner, and a person of its own for each agent.
- Each person makes their agent.
- The owner makes private repositories and grants each writer or reader twice: the agent's person, who gets an invitation and accepts it, and the agent.
- Attribution comes from `GET /api/v3/repos/<o>/<r>/activity?direction=asc`, paged by Link.

**Why one person per agent:** an agent never exceeds the people above it. Its role in a repository
is the lowest over itself and each account in its chain (design/tenant.md, "Who reaches a
repository").
- The first try had every agent made by the owner, so the reader could push and the outsider could clone: an owner's agent acts with the owner's access.
- The second try put them all under one person with no grant, and no agent could reach anything.

## Push throughput: system against gateway

A 40 MB incompressible push, back to back:
- 131 s on the system against 33 s on the gateway, at high load;
- 58 s against 19.7 s at a load of 73–175.

Per-hop timing showed every Worker hop moving at the same pace, and the limit sitting at the first
Worker's ingress. plat-d1 traced the cause: workerd moves a body in 4 KiB chunks, and on its one
thread each chunk waits at every JS hop when the machine is loaded. The system has about four such
hops, the gateway one. At a load around 60 the system pushes in 9.6–9.9 s (7.2–7.7 MB/s), close to
the gateway. So it's local only, and there's no slow code path. The battery now prints the 1-minute
load average next to each timing, and timings get compared only at similar load.

Timings in real5 (load about 180): 220 sequential pushes at 1,201 ms each, and a clone after them
in 510 ms (protocol v2) and 434 ms (protocol v0).

## Run log (newest first)

- **main cbd63d519** (2026-12-17, 08:55): **battery 58/0 (large included); test:system 124/124. Green.** git.test alone 10/10 ×3; test:web 153/2 (back-page's caught-up island).
- **main 2ea46d955** (2026-12-17, 08:10): battery 58/0 (large included); test:system 120/121 (kept-removed:301, bisected to e675c1618); test:web 153/1 (Spent.astro). git.test.ts alone failed 3/3 on :305's wait.
- **main 465204a76** (2026-12-17, 06:51): battery 58/0 (large included); test:system 119/120 (git.test.ts:305 cover-wait clone cut short); test:web 153/1 (Spent.astro never requested).
- **main 9ef21db3f** (2026-12-17, 05:50): battery 58/0 (large included); test:system 104/113 (9 fail, owners above); test:web 153/1 (Spent components never requested).
- **main 85737985a** (2026-12-16, the gateway deleted): battery 58/0, large and import included (import 14.7 s at load 2); test:system 104/105, the one a stale connected-chat check (sys-battery/40).
- **main 18bb7de4d** (2026-12-16): battery 58/0, large and import included (import 9.3 s at load 1); test:system 105/105 over 24 files. The goal's run.
- **6fa2a3b18** (2026-12-15): agents, mcp, git, access-removed 28/28, the CI-read waiver applied once; public-reads 6/6 with sys-battery/14.
- **e07d8be0c** (2026-12-15): battery 58/0, large and import included. test:system, now 14 files and 63 tests: 57 passed, 6 cancelled, all in public-reads (its setup, above). Import of 273 MB 14.4 s (upload 6.6 s, complete 7.8 s) at load 125, so the 74.0 s on 565aadba9 was no lasting slowdown; the A/B was dropped.
- **main 565aadba9** (2026-12-15): battery 58/0, large and import included; test:system 22/22 in two parts. A platform restart cut the suite off after cache, git and mcp passed (15/15); serve and start ran again on the same SHA (7/7). Import of 273 MB 74.0 s (upload 31.3 s, complete 42.7 s) at load 197; load and code not separated.
- **main 763ed93d6** (2026-12-15): battery 58/0, large and import included; test:system 22/22. Import of 273 MB 43.9 s (upload 26.3 s, complete 17.7 s) at load 109. The CI-read waiver applied once.
- **defaults:** sys-battery/13 on main af65643e2, `--serve` with large skipped: 53/0.
- **waiver:** sys-battery/12, git.test three times: 6/6 each, the waiver applied in two. mcp.test 5/5.
- **me6d:** candidate e974b0519: battery 58/0, test:system 21/22 (the CI dispatch read over its subrequest bound). Load 81–107.
- **m43a:** main 95316fa14, the first after githost's history rewrite (SHAs before it no longer resolve): battery 58/0, test:system 22/22.
- **m4cb:** main 9a183f75c: battery 58/0 (220 pushes at 679 ms with the charge, against 731 ms without at d1a64ea33), test:system 22/22 (rerun after a platform restart cut the first one off).
- **m11a:** main d1a64ea33: 58/0, 22/22.
- **ma64:** main 6712338b4 (the revert): 47/0 through every git phase, stopped for d1a64ea33.
- **m2ef:** main fed6af0e2: 18/32 and 14/18. Git's 401 on every request after the first, traced to 443427b37 (A-615): git cached a seal addressed to repo only, and auth refused the charge on it. Reverting it locally made git.test pass 6/6.
- **mf9e:** main 8891f20e0: battery 58/0 (220 pushes at 718 ms, import 14.8 s, load 45–54), test:system 22/22.
- **m864:** main 72ce7f684: battery 58/0, test:system 22/22.
- **t732:** project/platform 4e30e3b9e: 53/0 through many pushes, then stopped for main.
- **oa3 / base:** owner-agent-3 and 0e05fc4f7 with sys-battery/10: both 58/0 and 22/22. Before /10, setup failed on both (3/14).
- **imp1–3, ab1–4:** the large import alone, at 5e343e3c0 and 5e608d021: 24–60 s, by load. See "The large import's time is the machine's load".
- **final4 / sys12:** 1e28dc457: battery 58/0 (real flows, STRICT, large), then test:system 22/22. The goal's run.
- **sys11:** 6c734f453 (sys-battery/8): test:system 22/22.
- **final3:** 760799564, real flows, STRICT, large: 55/3, all three from the import's complete getting a 401 (seal expired). many pushes passed: 220 pushes at 779 ms each, and the 1,500-branch log read in pages.
- **final2:** 486eaa97c, real flows, STRICT, large: 56/2. plat-pack's races are gone: 220 pushes at 663 ms each and clones in 322/365 ms (v2/v0), all at load 41, with lanes passing. The import took 27.3 s and its clone 104 s. The two failures are api's shed (above).
- **cache1:** tests/system/cache.test.ts alone on 5e608d021: 4/4 on the README's blob page. The first try, on `/ada/kiosk`, got 404 with `x-githost-pending: /[owner]/[repo]`: that page isn't ported yet.
- **real5:** f2fafce23 + /6, real flows, no large: 53/0. The run hung at exit, because the mock IdP's server was never closed. Fixed in /6.
- **real4:** the previous tip + /6 with one person per agent: 53/0.
- **real3:** agents under one person with no grant: the writer's clone was "not found", which led to the chain-cap model.
- **real2:** agents made by the owner: the reader could push and the outsider could clone. The /activity reads hit 429s, because the owner's agents shared the owner's bucket.
- **real1:** the claim code was too short (the instance needs ≥ 32 characters), and the early request still went to /acceptance. Both are battery bugs, fixed.
- **r8:** cfa4c0f61 on /acceptance: 48/3, all 3 in the import.
- **r7:** ce6ff9e9a, STRICT: 46/5. Lanes were refused mid-push by a repack (since fixed); import.
- **r6:** 89bf55600: 48/8. The large push failed with a 500 after 622 s (fixed: 413 and longer pushes); import 404; one log row missing.
- **r1–r5:** 3/24, then 36/46, then cut short by restarts. A restart wipes `$TMPDIR`, and the default battery cache with it, which is why the cache now lives in the shared cache folder.

## Noise, not failures

- `git: error: couldn't create cache file '/var/folders/…/xcrun_db-…'`: macOS's git shim can't write outside the sandbox. Harmless.
- `spawn git ENOENT` after a failed clone: the clone's directory was never made, so it's a cascade.
