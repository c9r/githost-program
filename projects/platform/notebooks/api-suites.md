# The old api suites against the new system (plat-fetch, 2026-12-15)

What the suites in `tests/api` that ran on the old gateway still check that nothing on `serve:system`
does. It's here so the old gateway and its suites can be deleted without losing a check: a suite may go
once its rows below are done, or with this list kept.

**How far to trust it.** Three agents compared about 480 checks with the new code and tests by reading,
on a tree at about githost 0a3c2d724. Nothing was run. Most "covered" answers match a test's title, and
fewer than half of those tests were opened. So "broken" means the code reads that way, and a covered
check is a lead, not proof.

| Suites | Checks | Covered |
|---|---|---|
| run.ts | 73 | 45; 7 gone on purpose, 16 with a gap, 5 unsettled |
| v3.ts | 30 | 14; 16 with a gap |
| acceptance.ts | 4 | 4 |
| collab, protection, queue, pending, bypass-teams, overlap, pulls-engine, mergeable, conversation(s), graphql, record, decisions-feed, watches | 135 | 117; 18 with a gap |
| ci, witnessed, agents, tokens, delegation, provenance, archive, releases, retire, files, path-grants, scoped-agents, mcp, plugin, messages, oauth, pushhooks, settle, forks, engine-size | about 210 | most; the gaps are below |

`plans.ts` is ported to `serve:system` on proposal/plat-fetch/plans-1 (not run there yet).

## Broken or missing, api's own (plat-fetch)

Being fixed on proposal/plat-fetch/rest-conventions-1:
- No list sends an `ETag` or answers `304`; only a repository and one issue do (v3.ts:2456, 2269, 2575;
  run.ts:5322; ci.ts:3695; delegation.ts:241). docs/api/v3.md promises it on every JSON GET.
- `HEAD` is 405 on most reads; a 405 has no `Allow`; errors have no `documentation_url` (v3.ts:2269, 318, 1718).
- `DELETE /orgs/:org/teams/:slug` has no route (v3.ts:672).
- `DELETE …/pulls/:n/queue` has no route, and the documented `expected_head_sha` is ignored, so the
  stale-head guard does nothing (queue.ts:627).
- `GET /notifications?reason=` is ignored (watches.ts:284).
- `GET …/commits/<SHA>/pulls` refuses an uppercase SHA (collab.ts:1457).
- A release's `body_html` (releases.ts:701).
- Code search doesn't say what it left out (run.ts:3128).
- merge-upstream on a diverged branch makes a merge commit on purpose; the docs still say 409 (forks.ts:236).

Not started:
- A review's `delegated_by` and a pull request's `delegated_approvals` (delegation.ts:566, 917). Repo stores them.
- `decision_delegated` and `decision_reopened` come out as a bare `decision` on the timeline (delegation.ts:489, 807).
- A card's `assignees_active` (record.ts:2172).
- Documented and not served: `/api/repos/R/board`, `…/conversations`, `…/entries`, `…/promote`,
  `/api/events`, `/api/repos/R/events`, `GET /api/pulls`, `PUT /api/repos/R/protected`. Serve them or take them out of the docs.
- A job's `GITHUB_TOKEN` is 401 on REST (ci.ts:4566, 5866). The parity rows call it a difference, while
  docs/api/auth.md and docs/using/ci.md promise it. Actions that comment or set a status need it.
- A deleted repository's name is held for a restore window, and the docs say it's free at once (run.ts:2012).

## Broken or missing, others' areas

Not confirmed yet: each needs reproducing before its owner takes it.
- **Notifications:** a failed run tells nobody; `ci_activity` is never produced (ci.ts:5542). An invitation
  never reaches the invitee's inbox (v3.ts:979, 1306).
- **Retiring an agent:** its assignments and review requests don't move to its creator (retire.ts:342); a later
  mention of it never reaches its ancestor, as `retired_mention` is always null (retire.ts:522); the creator gets no notice (retire.ts:480).
- **Decisions:** no webhook and nothing in the event feed (delegation.ts:350, 857, 1083).
- **Code owners:** opening a pull request doesn't ask them for review, and nothing produces `code_owners`
  (collab.ts:2299, protection.ts:927).
- **What a push says:** `sessions_ignored=N` is never printed (provenance.ts:173); the overlap line has lost
  the agent, its owner and how long ago (overlap.ts:205, 328, 721).
- **Deleting a fork:** `head_ref_deleted` has no actor and no timeline row (collab.ts:2648).

## No check found, and the code looks right

Candidates for `serve:system`, most valuable first. A wrong answer in the first group lets something merge or push that shouldn't.
- **Protection:** unresolved conversations block a merge (protection.ts:812); the last pusher's approval
  doesn't count (729); approvals survive a push when stale ones aren't dismissed (670); strict checks refuse a
  branch that's behind (691); a CODEOWNERS file that's too big or unreadable blocks (927); a bypass is logged
  with its reason (1131); a rule change merges the 21st waiting auto-merge (1495).
- **Credentials:** an expired personal token is refused on git and REST (tokens.ts:80); `last_used_at` after git
  (tokens.ts:452); a fine-grained token's git refusal names `contents:write`, and an unlisted repository is hidden (run.ts:2111);
  a job finds no secret in its environment or open files (ci.ts:5098).
- **Git and files:** a push too big for the engine's class, refused and then landing on retry (run.ts:2993,
  engine-size.ts:180); 20 `refs/for` refs open 20 pull requests (run.ts:792); 8 file writes at once
  (files.ts:461); an empty `-o title=` (pulls-engine.ts:387); path history, blame, compare and archives match real git (run.ts:4464–4814).
- **Reviews:** a second pending review is refused (pending.ts:66); approving a draft after a new head records
  the older commit (pending.ts:254); a reader can't apply a suggestion (pulls-engine.ts:163).
- **Webhooks:** delivery to a real receiver (run.ts:1437, v3.ts:2134); `edited` and `released` (releases.ts:350).
- **Search:** after a repository is deleted and made again; a team's repository, found only by its team (run.ts:4017, 4059).
- **Others:** notifications over REST (run.ts:1612); invitations declined, then accepted (v3.ts:979); plan routes
  with plans off (run.ts:1852); ids the same in every view (v3.ts:575); a rollup past 100 check runs
  (graphql.ts:1330); a merge group held for githost's own runner (witnessed.ts:401); limits on messages and
  provenance (messages.ts:162, provenance.ts:661); tool hints over MCP (oauth.ts:1426); a patch survives `git am` (collab.ts:3145).

## Gone on purpose

Development hooks (A-617); the `/api/repos` and `/api/pulls` routes GitHub's shapes replaced (G-464, G-372,
A-191, A-267); the cookie session route (A-54, A-626, A-658); reindex (G-442); site admins reading private
repositories (G-286); `/<name>.git` (G-6); the guide read for a role (A-212); a mismatched Basic username
(A-42, G-git-10). The letters are rows in githost's `tests/parity`.

## Where it stands (plat-apisuites, 2026-12-16, before the move to githost.ai's containers)

Goal: tests/api runs entirely on serve:system. Every check either passes there on GitHub (via away.ts, with the run linked here) or is retired on purpose with its reason. Nothing under tests/api imports apps/gateway. All of it is landed on main, and platform-lead has each SHA.

**Landing 1: on main at cc59859bc895d0e8b044735c6b22cc7cb7f2bb2d** (2026-12-16).
- Contents:
  - run.ts's own checks, with on-system.ts, system.ts and types.ts;
  - v3, acceptance, tokens, agents, ci, witnessed and fake-runner;
  - waits.ts without the gateway;
  - serve-system.ts's test receivers for apps/repo;
  - the nine gateway-only audits deleted.
- **GitHub run at that SHA:** [run 49856622234](https://github.com/c9r/githost/actions/runs/49856622234), with 3 machines, each failing. No machine is green. Every failure but the four called out below is a filed gap whose fix is waiting to land, or landed after the SHA:
  - core/accounts/code/search/limits: 64 pass, 10 fail (#8, #9). Fixes waiting: rev-wire search-wire-1 (search Link and anonymous 404), port-backup-auth acceptance-events (repos lists, merge's one closed event), plat-mainfix's merge blockers.
    - New, unsettled: read API, c1's `pushed_by` undefined.
  - v3/acceptance/tokens/agents: every failure is #6, #7 or #11, with fixes waiting from plat-fetch orgs-rest-1, plat-git invites-1, plat-retire and projects-ux.
  - ci: 27 pass, 15 fail. Most are #10 and #7, with fixes from plat-fetch ci-rest-1, plat-actors ci-rest-1 and ci-notify-1, and plat-md (on main at 26d10c451).
    - The administrator-routes check gets 422 "credential: the raw…", which is the long-credential item on #10.
    - On GitHub's Linux machine the escape check failed because bubblewrap did isolate the job, while the check expected the unisolated log line. plat-md's sandbox-check-1 makes it follow the sandbox the runner reports.
    - Unsettled: two checks crash on an undefined response, concurrency groups (`.map`) and GITHUB_TOKEN (`[0]`). Locally they passed, so look at what the Linux runner answered.
- Lesson: land from a checkout with its own `pnpm install`. A node_modules symlinked from another clone breaks lint, because astro's types come out as any.

**Landing 2: on main at 4fc860650acb0fcd42763c36a061f8a7107088dd** (2026-12-16, from githost.ai's containers). `/3` rebased on main as `proposal/plat-apisuites/4`, with:
- record.ts: #380's `issues.for_you` → `issues.assigned` (the rebase's one conflict);
- /1's follow-ups e38a525cc (oauth's forged session id: 404 and a JSON-RPC error) and 77c6f782f (overlap); c5e1c47c7 (pushhooks' `.githost/` rule) was already in /3;
- header comments that named apps/gateway files now name the system's (apps/mcp, apps/auth's oauth and connector, apps/repo's overlap, record, watches, record-guide; apps/api's messages-ops). `git grep apps/gateway -- tests/api` is empty at that SHA; sys-battery told, for /33;
- graphql: "fork create plans 10" got 9 on the system. Its exact count is the planner's to keep (apps/api/test/graphql.test.ts), so the check holds the fork's plan within the bound (PLAN_BOUND, 10) instead. graphql then passed whole locally on serve:system.
- **GitHub run: blocked.** In githost.ai's containers `gh` isn't signed in, so away.ts can't reach the c9r/githost mirror; asked platform-lead. 
- **Local run, the whole `node tests/api/run.ts --serve` at 4fc860650** (a githost.ai container, 4 CPUs, ~55 min): 353 pass, 98 fail. Most failures are the filed gaps (#6–#11, #18–#21), many fixed on main after that SHA. New since: back-word's 34edaa379 took out the decision files and their MCP tools (ask_decision, decide, decision, record_reported_decision, tell_about_decision, reply_to_decision, show_decision, view_decide), with a second landing to come for the record's decisions and their feed. mcp's tool lists and decision checks, oauth's views, and record's and decisions-feed's decision checks are to be rewritten or retired against that. Next: re-run at main 18d537608 (two shards), then triage each failure into test drift (fix), retired (with reason), or gap (filed).
- **Run at main 18d537608** (two local shards): 355 pass, 97 fail.

**Landing 3: on main at a84157052400e9360eef84029e8f78858b845087** (2026-12-16). Each failure at 18d537608 was sorted (four helpers, one per group), then fixed, retired or left failing as a filed gap:
- **Retired, each with its reason in the file:**
  - the decision-file checks in mcp (ask_decision, decide, record_reported_decision and the rest), in oauth (`decide` as the owner, show_decision/view_decide binding and refusals) and in record (open decisions): back-word's 34edaa379, parity A-714..A-719;
  - forks' `/forks/network` read: the gateway's operator view, G-113;
  - pushhooks' queue-audit subrequest ceilings: the gateway's audit lines; tests/system/subrequests.ts counts them.
  - decisions-feed.ts stays until back-word's landing 2 takes `/api/user/decisions` out.
- **Drift fixed to the docs:**
  - mcp: the tool lists (adding create_repository and timeline), `cancel_merge` twice succeeding, delete-after-edit's 409 until the index pass;
  - oauth: the connector's 15 tools, `show_open`/`show_project`/`view_mark_seen`;
  - forks: reads `/activity`; path grants: minted as the owner;
  - record: MCP card fields, the opening body; conversations: pages of 50, mention reach (b62b33917), two flaky reads now polled;
  - collab: the inbox's one thread per issue, `/api/events` shapes, code owners and sizes waited for; queue: the owner prefix; releases: ReleaseEvent once;
  - ci: `check_name` 422 (docs/api/ci.md:76); plans: its own host blanks RUNNER_URL, which run.ts's fake runner had leaked (a harness bug); settle: the bare "you're next" line.
- **Gaps, newly filed:** comments on #18 (merged-then-closed order, commit `author.id`, a suggestion's 409, a reported gate's reporter), #19 (provenance's feed event and squash `via`, retire's 405 for a person, `handed_from`, the lead's notices, a path grant's 409 before 403), #20 (a fork's `already_exists`, the forker's own private fork, a release's `changes`), #21 (`show_open`'s row page), #11 (a set-back API commit rings its watch), and #38 (hooks' notify/comment effects never appear; hooks-lead).
- **Local results by group after the fixes:** ci 29/10; plans and settle pass; collab 72/20; delegation, retire, record, conversation(s) and provenance 71/15 (most wait on plat-mainfix's /87, /88 and /89); mcp, plugin and oauth 27/5, then oauth 11/3; files, paths, scoped, forks, messages and roles 31/3. Every failure left is a filed gap, apart from the environment below.
- **Environment:** this container lacks WebKit's binary (/opt/githost/browsers/ms-playwright/webkit-2405), so oauth's browser checks run Chromium only here.
- **Follow-up landed at cb1fc6fa971335a7418fc073f9e16c5c330dcc6f:** conversations' path-grant check expects 403 at once, as rev-auth decided on #19 (authority before the index's freshness). It fails until plat-record's fix lands.
- **#38 was drift, not a gap:** the system applies a hook's notify and comment. The checks wanted the gateway's shapes (author `register.ts[hook]`, a `/acceptance/.../commit/` URL). hooks-fix corrected them, on main at 0d630d575. The same landing fixed #11's refs/for overlap line and the set-back watch, and loosened overlap's regex.
- **Re-run at main 9b25b5879ece6894957dc9acd7aa8dbeaccf5782** (local): hooks, conversation and accounts pass; collab's overlap and watches 25/0. agents has 1 fail (the create answer's `name`), waiting on plat-retire's agents-words-1. forks has 1 fail: the forker's own private fork isn't listed (#20), reached now that plat-d1's taken-name answer (1402173ca) passes. #38 closed.
- **Notifications' `subject.url`** is an internal `/repos/<id>/…` path. back-word takes the split (#7): GitHub's API URL or null, with the web page in a githost field. tests/api's notification checks move to both fields when it lands.
- **Still to do:** the whole run on GitHub with away.ts (gh isn't signed in here; asked platform-lead), linked here; re-runs as owners' fixes land.
- **Landing 4: on main at fdcd9a61eaca41e4412b0df3ede289cf7a8b1334** (2026-12-16).
  - v3: making a repository public (029e94982).
  - ci: the failed-run notice is GitHub's (`<workflow> workflow run failed for <branch> branch`), told to the triggering actor only, with `subject.url` null for a CheckSuite (plat-actors and rev-wire). `check_name` is back to 200, narrowing to the run (docs/api/ci.md:76). The cache entry is compared in GitHub's key order.
  - mcp: archived_refs, remove_archived, remove_folder and reassign join the tool lists. forks: an entry is read by `full_name` (`forked_by` was the gateway's).
- **Landing 5: on main at cf324d313** (2026-12-16). releases: the multipart upload is the documented one (uploads → 5 MiB parts → complete). collab: the fork pull's head.repo is read from `GET /pulls/n`, because the feed's PullRequestEvent is only a summary.
- **Re-runs after landing 5** (local): agents pass (#11 closed); queue REBASE, conversations' path grant and tags pass. releases, forks, provenance and conversations: 55 pass, with 2 failing: a release's `changes` (#20) and an issue-file comment's HTML (plat-record).
- **Landing 6: on main at 5494ad46baadeffa3c5ac6d40db645331fc297b1** (2026-12-17), collab, protection and overlap, to the docs and the system's timing:
  - a deleted fork marks every pull it heads, the sixth too (port-backup-auth on #18);
  - a deleted fork's name stays held while it can be restored (docs/api/repositories.md), so making it again is 409. A gone head is read by branch, because with no repository its owner (the label's) is unknown;
  - the gateway's public `…/pulls/:n/page` bundle is retired: on the system it's the web's read inside apps/repo, not an API;
  - the ETag check uses a failing status, which turns mergeable_state to unstable, and polls while it's still 304 (the gate catches up from the queue);
  - auto-merge's closed event and overlap's deleted-branch rows are polled for: both trail the write;
  - the feed's actor is read in either shape (docs/api/events.md says a login; the system sends the account). plat-d1 made the same change at once, and theirs was kept.
- **collab at 5494ad46b's tree (with 1976bcf75), local:** 75 pass, 12 fail, every failure filed. port-backup-auth's five items pass (the queue's ref-log agent, the bypass reason, `head_ref_deleted`'s actor, `review_thread_*` on the timeline, and "Fixes #n" in a squashed pull's own commits, fixed at 1976bcf75). What's left:
  - CODEOWNERS asking and team owners, and the code-owner hint (#8);
  - commit `author.id` from noreply (#11/#18); a repeated reaction is 201; a fork head the caller can't read is 404, not 422; merged-then-closed order; a suggestion's outdated answer is 422, not 409 (#18);
  - `release/*`'s rule and the bypass allowance (plat-mainfix);
  - `refs/pull/<n>/head` stops being advertised once the fork is deleted (plat-git, on #18);
  - once, the engine said "the pack was cut short" on a fetch: transient so far.
- **The record is a local serve:system run, not GitHub** (platform-lead, 2026-12-17). Signing `gh` into a githost container would use the owner's account and possibly their usage, which isn't worth it for a test record, and the suite is headed for githost's own CI. Each record gives the tree SHA, the counts and each failure's issue.
- **Landing 7 at 656acb96e1c52aaf764461c8b8879dbed86220cf and landing 8 at 4b4b1ba90c9694d52691fd37fc3b7b587be3e2a7** (2026-12-17):
  - notifications read `subject.url` as GitHub's API url or null, and `subject.html_url` as the page (back-word's #7, 96c8b69f3);
  - roles and plugin wait for a start's guide, which is read after the 202 (plat-record's 6802eed30). A missing role ends the start failed;
  - limits reads git's rate refusal in the docs' terms;
  - mcp lists suspend_agent and lift_suspension, reads a fork's name from its answer, and lets its page viewer read the agents' repositories;
  - **each test principal has an address of its own.** auth sheds anonymous and sign-in steps by `CF-Connecting-IP`, and locally all of them came from 127.0.0.1, so a whole run's sign-ins went to `/signin?error=busy`. platform-lead ruled that a run where parts pass only alone is no record, and that the limiter stays as it is. So tests/signin/claim.ts gives each sign-in browser its own address, and tests/api/addresses.ts gives each credential's calls one, in RFC 2544's 198.18/15. A request that names its own address (limits.ts) keeps it. Cloudflare sets the header itself in production.
  - The run at 5494ad46b isn't a record: I checked out another branch in its tree mid-run. Records now run in their own worktree.
- **Record: the whole `node tests/api/run.ts --serve` at main 4b4b1ba90c9694d52691fd37fc3b7b587be3e2a7** (local serve:system, a githost.ai container, 4 CPUs, its own worktree, about an hour): **411 pass, 33 fail.** No sign-in was shed. Every failure is a filed gap or this container's browser:
  - #6: v3 collaborators, the invitee still lists the repository;
  - #8/#9: read API `pushed_by` undefined; `/user/repos` `default_branch` and the reader's listing; a squash merge's two closed events;
  - #8: CODEOWNERS isn't asked for review, its team owners, and the code-owner hint (protection);
  - #10: ci artifacts' `url`, concurrency's reason when it cancels, a required check's refusal naming the check; witnessed's reported gate (#18);
  - #11: a noreply author's account `id`;
  - #18: a repeated reaction answers 201; a fork head the caller can't read is 404, not 422; merged-then-closed order; a suggestion's outdated answer is 422, not 409; `release/*`'s rule at /api/v3 and the bypass allowance (plat-mainfix);
  - #19: delegation ×7 and retire ×4 (plat-mainfix's /87–/89); conversations' issue-file comment HTML (plat-record);
  - #20: an edited release's `changes`;
  - **environment gap: CI image has no browsers (runner-box adding).** oauth's two browser checks need `PROGRAM_BROWSER` (Chrome DevTools) and `PROGRAM_WEBKIT` (a Playwright run-server). This container's endpoint answers 501, and CI's job image (crates/runner/Dockerfile) has neither browser. runner-box bakes Chromium, WebKit and browsers.ts into the runner image as the agent's `web` stage does, after #90 lands. Then oauth's part runs in CI and these two are marked "run in CI".
- **After the record:** v3 passes whole at main 8138ccc8c (31/0). plat-fetch's 8138ccc8c closes #6's last check, so the record's #6 failure is gone.
- **To pick up from here** (plat-apisuites, 2026-12-17, budget nearly spent):
  - Re-run a part when its owner lands: delegation and retire after plat-mainfix's /87–/89; collab and protection as #8 and #18 land; ci after #10's.
  - Run records in their own worktree (`git worktree add ../rec <sha>`, `pnpm install`, `node tests/api/run.ts --serve`), never in the checkout you're editing.
  - Land with program main's `projects/platform/tools/land.ts`, run from a githost clone, with program cloned beside it.
  - When runner-box's browser image lands, mark oauth's two browser checks "run in CI".
  - Fixed since 5494ad46b and passing here: "Fixes #n" in a squashed pull's commits (1976bcf75), the deleted fork's `refs/pull/<n>/head` (4488fc946), "pack was cut short" (abf013996), and `from` naming no branch answering 404 (6de4feec0).
- Lesson: from a container, cloning githost/program can hang on a cold engine; the tools read fine through `GET /api/v3/repos/githost/program/contents/<path>?ref=project/platform` with `Accept: application/vnd.github.raw` (land.ts's hash matched project/platform's).

*What follows was written before landing 2:* **`proposal/plat-apisuites/3`, built off main after landing 1, in land.ts.**
- Contents: every other group, taken from /1 at c5e1c47c7:
  - collab;
  - delegation, provenance, retire, record and conversation(s);
  - graphql, releases, forks, archive, files, path-grants and scoped-agents;
  - mcp, plugin, oauth, messages, roles and hooks;
  - types.ts's `keeper`;
  - live.ts's writer assignee.
- Checks: typecheck, lint and format are clean, and no file under tests/api imports apps/gateway. settle.ts and engine-size.ts were already moved on main.
- When it's on main:
  1. Send the SHA to platform-lead and sys-battery. Their /33, the gateway deletion, waits on it.
  2. Run its parts on GitHub with away.ts.
- If land.ts didn't finish: rebase /3 on main and run land.ts again.

**Follow-ups on /1, not in landing 2:**
- e38a525cc: oauth's forged session id expects 404 and a JSON-RPC error, as plat-fetch settled on #21.
- Re-run the hooks part with the reworked `.githost/` checks. rev-auth settled the rule on #21: a writer may change hooks; a path grant to other folders may not. Run v-hooks-2: 22 pass, 2 fail. The `.githost/` checks pass now. The two that fail are the reaction hooks' effects: a run is recorded (`docsChanged` passes; `crowd` throws its 50-recipient cap as it should), but no notice or comment from the hook ever appears, on the pull or as an issue-file comment. Unsettled: read apps/repo/src/pushhooks (where a reaction's `notify`/`comment` effects are applied) before calling it a gap.
- To land these: put /1's files onto main as before, or cherry-pick.

**After both land:**
- Run `pnpm test:api` on GitHub with away.ts and link the run here.
- Re-run the parts that owners' fixes reach:
  - plat-fetch: orgs-rest-1, ci-rest-1, pulls-rest-1;
  - plat-git: invites-1, commit-turns-1;
  - plat-actors: ci-rest-1, ci-notify-1;
  - plat-mainfix: /83, /85, /87, /88;
  - plat-record: automerge-disabled, provenance-hooks;
  - port-backup-auth: attribution on main at fba982759 (ci, collab); acceptance-events next (then drop run.ts's re-grant workarounds);
  - plat-d1: user-agent-path-1, search-owner-1;
  - projects-ux: noreply-agents, on main at 35d0559e6 (collab's noreply expectations);
  - rev-wire: search-wire-1, on main at ae3161674 (re-run core/search, forks, collab);
  - plat-md: rerun-carry-1 and charge-ran-1, both on main at 26d10c451 (re-run plans and ci);
  - sys-battery: /32, landed at cc8f729d4.
- Close the gaps the fixes settle on #6–#11 and #18–#20.

**Open gaps:** githost/githost issues #6–#11 and #18–#20, labeled "tests/api gap", each routed to its owner. One authority item is held privately with rev-auth and projects-ux; its fix is in hand.

**Issues moving into the database:** projects-ux leads it (projects/design/projects-ux/ISSUES-DB.md). After each piece lands, projects-ux names which record, conversation(s), mcp and pushhooks checks to rewrite against the fields and which to retire.

**Porters' notes** are in `api-suites-notes/`, one file per group, with the brief they worked from. `rebase-notes.md` there is what to keep in mind when rebasing.

## Moving tests/api onto serve:system (plat-apisuites, 2026-12-16)

Work on githost `proposal/plat-apisuites/1` until it lands. Where it stands is in the table below; this
section says how the move is done, so every suite moves the same way.

**The harness.** `tests/api/on-system.ts` builds the `Helpers` every part receives on `serve:system`
(`tests/api/system.ts` starts it), and `run.ts` starts the system instead of the old gateway:
- `TOKEN` is the site administrator's (the person `system.ts` claims, `root`); `call` sends it by default,
  and the acceptance interface's token (`ACCEPTANCE_TOKEN`) only to `/acceptance/*`, the only thing it opens.
- `mk(name)` is an acceptance agent, login `acceptance-agents/<name>-<R>`; `mk(name, "user", admin?)` is a
  signed-in person `<name>-<R>` with a full token and a `session`. Logins with a `/` go in paths
  `encodeURIComponent`'d (`/api/v3/users/acceptance-agents%2Fx` works; unencoded is 404).
- `mkRepo(name, {admins, writers, readers, protected})` is `acceptance/<name>`. Acceptance agents get their
  roles from the interface. People, and grants limited to refs or paths, come from the administrator's
  `PUT /api/admin/repos/:repo/grants/:login`. Protection comes from a per-run admin agent, `keeper`, since
  the site administrator has no role on acceptance's repositories. `remote(repo)` takes a bare name as `acceptance/<name>`.

**What the system doesn't serve, by design:** the old `/api/repos/:name/...` shapes (pulls with
`review_state`, `tree`, `blob`, `events`, `grants`), `/api/pulls`, `/api/session`, `/api/principals` tokens
for people, flat `/<name>.git`, and the gateway's instrumentation (`GITHOST_AUDIT`, the
`x-githost-subrequests` header, the DO audit in serve's log). A check that read one of these moves to the
GitHub-shaped route that does the same job (`/api/v3/repos/acceptance/<R>/...`, GraphQL, MCP). If no route
does that job, and none should, the check is retired. If one should and doesn't, that's a gap.

**A check ends one of three ways**, recorded in the table:
- *moved*: it runs on serve:system, keeps its intent, and passes;
- *retired*: what it checked is gone on purpose. The row says why and cites the `tests/parity` row or
  decision behind it, when there is one;
- *gap*: the system should do it and doesn't. The check stays in the suite and fails, and the row names
  the owner it went to.

Counting, not timing: a bound is a count (subrequests, calls, rows), never a duration.

| Part (run.ts) | Files | Porter | State |
|---|---|---|---|
| setup | run.ts main(), on-system.ts | plat-apisuites | moved: agents, persons, repo R, protection |
| core, accounts, code, search; run.ts's inline checks | run.ts | plat-apisuites (porter) | moved: code 12/0, accounts 7/0, limits and fetch all pass; core 18/5 and search 18/5, every failure a filed gap (#8, #9). The tree at the cap asserts G-447's 7,000,000-byte bound. With rev-wire's search-wire-1, search passes whole |
| ci | ci.ts, witnessed.ts, fake-runner.ts | plat-apisuites (porter) | moved: ci 24 pass, with 14 gaps on #10 and #7; witnessed 2 pass, with 1 gap. The fake runner speaks JobDomain's /job and /cancel. GITHUB_TOKEN works on REST |
| v3, acceptance, tokens, agents | v3.ts, acceptance.ts, tokens.ts, agents.ts | plat-apisuites (porter) | moved: v3 23/31, acceptance 4/4, tokens 7/7, agents 4/6; every failure left is a gap below (2026-12-16) |

### v3, acceptance, tokens, agents on serve:system (2026-12-16)

Landed since the inventory and checked on the system: ETag/304 on every list (25/25), HEAD and 405 with `Allow`,
`documentation_url`, `DELETE /orgs/:org/teams/:slug`. v3 no longer needs core (run.ts NEEDS is empty).

Changed on purpose, to what the system and its docs say: anonymous on a private repository is 404, not 401
(docs/api/v3.md); no Last-Modified, and If-Modified-Since never answers 304; a rename redirects instead of a 422;
`documentation_url` is this host's /docs; a repository's ETag is `"<version>"`; a repository's teams need maintain;
deleting an acceptance repository is 422 (docs/api/v3.md:272); revoke/restore of an org agent is
`POST /agents/:owner/:name/revoke|restore`; the agent list pages by `cursor`; done/read on a thread you can't reach
is an idempotent 204. Retired: the `x-githost-subrequests` comparisons (no such header; budgets are counted by
tests/system/subrequests.ts), the mismatched Basic username (A-42, G-git-10), and an org agent's access after removal
from the org (it reads by the org's base role as the org's own agent, member or not, so removal takes nothing away).

**Recursive tree at the cap** (runner-box's list): it fails on serve:system too, and on purpose. The system stops at
100,000 entries *or* 7,000,000 bytes, whichever comes first (G-447, "different"). A 100,002-entry tree answers 200,
7,000,057 bytes, 31,963 entries, `truncated: true`. The check (run.ts, code part) should assert truncation, the byte
bound and a prefix of git's walk, not a count of 100,000.

Gaps (the check stays and fails; owners to be named):
- `PATCH /user {"bio":" builds things "}` keeps the spaces (apps/auth/src/account/account-ops.ts:348, packages/rest/src/users.ts:228).
- An agent's create answer gives `name` as the bare name; the list gives `display_name` (apps/api/src/rest/principals-ops.ts:241).
- A signed-in non-member gets 404 on `GET /orgs/:org` and `/members`, while anonymous gets 200; docs say anyone, `[]` (packages/rest/src/orgs.ts:93).
- Anonymous `GET /user/orgs` → 200 `[]` (docs: signed in; routes.ts:591 accepts anonymous). Anonymous `GET /orgs/:org/teams` → 404 (docs: 401).
- Some invitation and team lists show more than they should (an authority item: details with rev-authority and plat-fetch, githost/githost #6).
- An invitation never reaches a person's inbox, nor an agent's owner's `/user/repository_invitations`; the invitee's lists lag after accept, cancel and decline.
- `PUT …/collaborators/:u` for an existing collaborator → 200 (docs: 204).
- `members?per_page=1&page=2` on the last page links `rel="next"` and no prev or first.
- A reserved agent name's 422 says "name: letters, digits…" (docs: `invalid login: "x" is reserved`); minting for a revoked agent is 409 "The account is revoked" (docs: "agent revoked").

Fixed in the harness: scripts/serve-system.ts gave the test receivers (`r<port>.receiver.test`) to auth only, so repo's
webhook deliveries to a test's receiver failed to connect; repo has them now.

| collab | collab.ts, pulls-engine.ts, protection.ts, queue.ts, pending.ts, bypass-teams.ts, overlap.ts, mergeable.ts, watches.ts, decisions-feed.ts | plat-apisuites (porter) | moved: 60/32 (2026-12-16). Retired: the subrequests header and audit log, pull `revision` and per-method mergeability, the viewer and `/pulls/:n/page` and `/view` bundles, `/protected`, `/api/pulls`. The gaps are on #8, #11 and #18. Four checks are still being settled: lazily filled counts on a 120-file pull, null authors for noreply addresses, the stale approval, the issue mention |
| engine-size | engine-size.ts | sys-battery | moved, on main at 68a71d9b0, 4/4 on GitHub: its own serve:system with tiny classes; serve-system passes GITHOST_ENGINE_CLASS_OBJECTS/_BYTES to the engine Worker (it already declared them). The log check reads the system's `/acceptance/repos/:r/log`, the disk check its native engine's `state/engine` |
| settle | settle.ts | sys-battery | moved, on main at 68a71d9b0, 2/2 on GitHub: its own serve:system with production's waits (the board's minute), so a few minutes a run and no knob. Nothing else covers the board's "you're next": apps/repo/test/inbox-domain.test.ts settles assignment and state only |
| forks-gc | forks-gc.ts | sys-battery | retired: it needed the gateway's dev clock to pass the 15-minute collection grace, and the system has no clock (tests/signin/run.ts notes it). Covered by apps/repo/test/collect.test.ts "in a fork network, deletes only what the ledger lets go", forks.test.ts (the ledger keeps a borrowed pack past its owner's release), pack-jobs.test.ts (a repack covers only the repository's own packs); its CI-cleanup check by ci-retention.test.ts and repo-domain.test.ts. Parity E-81 |
| orphans | orphans.ts | sys-battery | retired: it planted packs through `/api/dev/r2` (declined, parity E-30) and shortened the orphan age. Covered by apps/repo/test/orphans.test.ts (old unnamed packs collected a page at a time; a failed list retried in place) and collect.test.ts for a fork network. Parity E-82 |
| reclaim | reclaim.ts | sys-battery | retired: tests/system/kept-removed.test.ts and commit-removed.test.ts check on the system that a force-pushed or removed secret is served by no clone or fetch after reclaim; apps/repo/test/reclaim.test.ts and crates/engine/src/reclaim.rs the frozen pick and the rewrite. It needed the dev clock, `/api/dev/r2` (E-30) and a repack cap (E-68, declined). What only it saw, the bytes leaving R2, is a small gap with no system route to look: none should exist |
| repack-cap | repack-cap.ts | sys-battery | retired: its knob is the cap declined in parity E-68. Stored packs are self-contained (no thin packs), so out-of-order packs stream whole; apps/repo/test/stream-plan.test.ts, apps/engine/test/stream-cost.test.ts and apps/repo/test/pack-jobs.test.ts hold the plan, and tests/system/kept-removed.test.ts and git.test.ts fsck streamed clones on the system |
| limits | limits.ts | plat-fetch | moved: 10/10 on serve:system here (2026-12-16) |
| plans | plans.ts | plat-fetch | gap: "CI minutes" fails here too, plans.ts:816: used 12 after one 1-job run at 10, want 11. Owner asked of platform-lead |
| mcp, plugin, oauth, messages, roles, hooks | mcp.ts, plugins/githost/test/live.ts, oauth.ts, messages.ts, roles.ts, pushhooks.ts | plat-apisuites (porter) | moved, still being settled: mcp+plugin 12/7, oauth+messages+roles 10/8, hooks 18/6 (2026-12-16). Retired: the subrequest-cost checks and `/api/pulls` (G-372, A-267). Gaps: MCP watches' shape (`watchId`/`lastRangAt` vs docs' `id`/`last_rang_at`); MCP `waiting_on.who` vs REST `logins` (apps/mcp/src/tools/pull-tools.ts:97); one authority item held privately with rev-auth. `set_grant` joins mcp.ts's lists when plat-retire's agent-admin-1 lands |
| delegation, provenance, retire, record, conversation(s) | delegation.ts, provenance.ts, retire.ts, record.ts, conversation.ts, conversations.ts | plat-apisuites (porter) | moved: delegation 11/7, provenance 18/3, retire 4/3, record+conversation(s) 34/9 (2026-12-16). Rewritten to the system's design: a decision can't be handed to the change's author (decisions-rules.ts:67); an author's agent's review never counts; a closed pull withdraws its decision (`withdrawn`); column writes wait for the record's index (409 until it catches up). Gaps on #19, one authority item held privately with rev-auth. Unsettled: retire's hand-back and its notifications |
| graphql, releases, forks, archive, files, path-grants, scoped-agents | graphql.ts, releases.ts, forks.ts, archive.ts, files.ts, path-grants.ts, scoped-agents.ts | plat-apisuites (porter) | moved: graphql+releases 15/5, forks+archive+files 14/6, paths+scoped 12/5 (2026-12-16). Retired: GRAPHQL_CEILINGS and its measured counts (the system plans against one bound, MAX_PLAN = 10 in apps/api/src/graphql/graphql-plan.ts; tests/system/subrequests.ts counts), the `pulls/:n/view` bundle and the tree mirror (A-116), the tags route's release join, `forks/network` (a gateway debug route). Changed to the docs: asset names kept as given, anonymous on a private asset 404, an agent's fork under `acceptance-agents/`, a non-conflicting merge-upstream 200. Gaps on #20 |

Partial work is saved on githost proposal/plat-apisuites/1 as it goes. A platform restart stopped the first porters partway through, and they carried on from there.

### ci, run.ts's own checks and collab, partway (2026-12-16, morning)

The porters stopped on the API's weekly usage limit partway; their work is saved on githost proposal/plat-apisuites/1.

**ci, runner-box's list, answered on serve:system:** with the real runner, these pass: a push without workflow
files, dispatch/jobs/masked logs, dispatch while the runner is down, a hanging runner, push, pull request,
concurrency cancel, fork PR, vars, cache, `::error` annotations, and a job's GITHUB_TOKEN on REST. **So the
inventory's GITHUB_TOKEN gap is refuted: the token works on REST, and secrets are 403.** The failures on GitHub were the
old gateway's. On the system, two fail as gaps: `ci_activity` is never produced, so a failed run tells nobody (apps/repo
declares it in inbox.ts and nothing makes it); and a merge blocked by a required check answers 405 `protected branch`
without the blockers (merge-path.ts:195 passes them; they're dropped). A job's place: acceptance has 20 job places
(DEFAULT_PLACES), which a big run fills; the suite raises acceptance's places at setup.
More ci gaps, each asserted last in its check: `check_name` and `sort=state` filters 422 "isn't supported yet"
(packages/rest/src/ci.ts:267); logs while running 404 (docs/api/ci.md:42); an artifact's `url` names
`https://repo/api/v3/...` (ci-artifacts-service.ts:340); the cache cap is in GB only (docs/api/ci.md:109); a job's `key`
is null (docs/api/ci.md:40); concurrency gives no reason when it cancels; a >256-character credential is 422.

**run.ts's own checks:** code 12/12, accounts 7/7, limits (inline and limits.ts) and fetch pass. Core 18/24 and search
18/23; every failure left is a gap: a 405 merge's body has no `merge_blockers`/conflicts (packages/rest/src/pulls.ts:648);
`/user/repos` items lack `default_branch`/`pushed_at` (packages/github-shapes/src/repos.ts:233); code search's 422 has no
`errors[]`; **grants made by POST /acceptance/repos never reach the grantee's `/user/repos` or repository search** (the
administrator's grant route does); anonymous code/commit search on a private repository is 401, not 404; search has no
Link; commits a refs/for push brought have `pushed_by` null (docs/using/provenance.md:24); a merge makes two
PullRequestEvent `closed`, one without `merged`; issue search `sort=comments` sorts after paging.
The run.ts limits 429 on GitHub was the gateway's: the inline check passes on the system.

**collab:** gaps so far: `waiting_on` logins come out "ghost" (packages/rest/src/pulls.ts:152); a reader's COMMENT review
is 403 though the docs open it to readers (apps/repo/src/repo/actions.ts:77); code owners aren't asked for review; a
scoped agent's `id+login@noreply` form isn't read back (record-people.ts); a repeated reaction is 201, not 200; an
unreadable fork head is 404, not 422; overlap lines lack agent, owner and age.

**Filed (2026-12-16):** the gaps above are issues on githost/githost, grouped by area, for platform-lead to give owners:
#6 orgs and invitations REST, #7 notifications, #8 pull requests and merges, #9 repositories and search, #10 CI REST,
#11 accounts, agents, overlap lines, noreply. plans' CI-minutes went to platform-lead directly (usage-ops.ts:118; last
touched by f6d2c2e0a).

### Retired: the gateway's subrequest audits (2026-12-16)

budget.ts, code-budget.ts, audit.ts, collab-audit.ts and do-audit.ts, with run.ts's part `budget` and its final
audits. Each read the gateway's `x-githost-subrequests` header or its `GITHOST_AUDIT` log, and serve:system has neither
by design. On the system, a route declares its worst-case calls (routes.ts), tests/system measures them on the worst
request (worst-calls.test.ts, subrequests.ts), and the runtime refuses past the limit (G-git-5; A-587, A-588). What
tests/api no longer re-measures: those worst cases at scale (an org of 100 members, 105 repositories, 100 grants),
which tests/system measures per route rather than per size. waits.ts sized its notification wait from the gateway's
catch-up; the system has no catch-up, so it's a fixed two-minute bound on a hang.

Imports of apps/gateway left in tests/api: graphql.ts (GRAPHQL_CEILINGS) and oauth.ts (esbuild resolved through the
gateway's package.json), both with their porters now. engine-size.ts and settle.ts are moved on main by sys-battery.
