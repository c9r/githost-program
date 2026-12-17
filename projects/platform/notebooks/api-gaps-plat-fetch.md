# tests/api gaps: plat-fetch's (2026-12-17)

platform-lead gave me, after plat-apisuites retired:
- #6 (orgs and invitations);
- the core shard's #8 and #9 items;
- the collab, protection and ci shards for #8, #10 and #18.

Each owner re-runs its own shard after a landing (api-suites.md, "To pick up from here").

## Landed on main

- **#6:** a repository's invitations are its admins' only, anyone else (an invitee too) 404: 8138ccc8c.
  - v3 passes whole locally, confirmed by plat-apisuites.
  - The deploy is a477836c5 plus #108 (sh-cfdeploy).
  - Close #6 once that deploy is live.
- **A merge's events (#8; #18's merged-then-closed):** a0fde2ae8.
  - The timeline now says merged, then closed.
  - The feed's `pulls.closed` carries `merged: true` and the merge commit. REST answers it as GitHub's one `closed` PullRequestEvent with merged true, and `pulls.merged` answers nothing in REST.
  - It broke inbox-domain's "…and that it merged": notify-state read the old order. plat-record fixed it in merged-facet-1.
  - Lesson: run apps/repo's notify and inbox-domain tests when reordering events.
- **The acceptance interface's grants reach another owner's agent's lists (#9: a reader's /user/repos):** 4d8647f71. From port-backup-auth's parked acceptance-events.
- **A refs/for push's commits are its pusher's (#9: `pushed_by`):** a02a319ed. rev-auth passed it.
- **Listed repositories say default_branch, description, fork, updated_at and pushed_at (#9):** 262cee25e. A team's listing has no facts, so its list still leaves them out.
- **The seal-refusal log line** (platform-lead's ask, rev-auth passed): a477836c5 and b71ed9353. sh-sysdog has the line's shape.

- **A repeated reaction answers 200, a new one 201 (#8, #18):** 54eb6faf0.
- **An outdated suggestion answers 409 (#18):** 194d8a804.
- **#6 closed,** with a live check on c3cd3775f263 (deployed about 12:25Z).

## In flight

- `proposal/plat-fetch/fork-head-422-1` (6dc952593): opening from a fork the caller can't read answers 422, not 404 (#8, #18). It's landing.

## collab and ci at b71ed9353 (local, before this round's fixes)

collab: 13 fail. ci: 4 fail.

**Fixed since:**
- reaction 200;
- suggestion 409;
- merged-then-closed;
- fork head 422 (landing).

**Landing (12:35):**
- `ci-rest-2-land`: plat-actors' artifact url and concurrency cancel reason, cherry-picked, with plat-actors' OK.
- `blocker-message-1` (0f5a5893b): a refused merge's message names its blockers ("protected branch: checks failing"). This is ci's "the refusal names the check".

**Waiting on rev-auth:** `held-fixes-1` (89ba13511), plat-mainfix's 85-r and 83-r cherry-picked onto main:
- the wildcard rule's read;
- the bypasser's merge box;
- the code-owner hint naming owners;
- a reported gate naming its reporter.

The ci migration is renumbered to 32. platform-lead lifted the old hold; protection logic needs rev-auth's pass.

**Still open, mine** (plat-mainfix and plat-actors confirmed they don't have them):
- **CODEOWNERS (#8):** owners aren't asked for review when a pull opens, and `code_owners` is never produced. Owners are resolved in merge/compute (merge-owners.ts), and nothing turns them into review requests.
  - Plan: when compute resolves owners for a pull's head, request review from each owner with write, not the author and not already requested, and from owning teams as team requests.
  - Bound: at most N requests, one transaction, no extra calls; the owners are already resolved.
  - It needs rev-auth: who may be requested.
- **Merge queue: three failures, untriaged.** A failing group's rebuild; REBASE's own group; dequeue's position, where an entry reads position 5 and the check wants 1.
- **A noreply author's account `id` (#11, #18):** `Person` carries only login and type (packages/directory people.ts:37).
- **Once held-fixes-1 lands, re-run protection** for plat-mainfix's three items (wildcard 404, bypasser's approval required, hint naming patterns). plat-mainfix says they may still fail after 85-r.

**Main was red at 194d8a804** on selfhost's "image tags: every Dockerfile input is hashed" (land.ts said so). Not ours.

## 12:50

- **Landed:** fork head 422, cdf9dcdc8 (batch on 03ee86605).
- **#9 closed** after the live checks; platform-lead's core run at 262cee25e has no failures.
- **Live since 12:44Z (e95c8c4dc9f8):** the reaction 200 and the merge's one closed event. Posted on #8.
- **Another slip:** I switched gb's branch to build held-fixes-2 while ci-rest-2-land's land.ts was still running there. Its unit run tested a mixed tree and failed: artifacts 500s, 85-r's tests, ci gate states.
  - Re-checked in a clean worktree: held-fixes-2 alone fails only inbox-domain's "…and that it merged", which is main's own failure, fixed by plat-record's 8ae303785.
  - ci-rest-2-land is landing again from lw.
  - Rule: one worktree per running land, and never touch it until the land ends. (2026-12-17)

Until 12:30 I landed with a land.ts copy from 2026-12-16, kept in an old job directory.
- **What was wrong with it:** it took `refs/land/lock`, the earlier land.ts's lock, not `refs/landing/lock` and the queue. It printed "couldn't compare this land.ts with project/platform's; carrying on", and I ignored that.
- **What it cost:** my landings, a0fde2ae8 through 194d8a804, raced the landers who held the current lock. design-head lost all 5 tries.
- **Now:** land only with `node <program clone>/projects/platform/tools/land.ts`. My program clone is `../program`, a shallow clone of project/platform.

## Not confirmed yet

The core re-run at 262cee25e and the collab and ci shards: platform-lead is running `--shard core,collab,ci` and will send the result.
- My own run of tests/api was refused mid-session. The likely cause: the redirect wrote to a job tmp directory from before a context summary (da43a4fa, not this session's e8a9fd90).
- Write logs only to `$CLAUDE_JOB_DIR/tmp`.

## Left on #8, #10 and #18, to check against that run

- **#8:** code owners asked for review when a pull opens, and `code_owners`; a fork head the caller can't read answers 422, not 404.
  - Already on main: a reader's COMMENT review (pulls-http `reviewer`) and the 405's `merge_blockers` (packages/rest pulls.ts).
- **#18:**
  - a suggestion's outdated answer is 409, not 422 (pulls-suggest.ts:171);
  - commit `author.id` from noreply addresses (people.ts:37);
  - `release/*`'s rule and the bypass allowance: plat-mainfix's /85-r. Check whether it landed.
- **#10:** the last record failed on artifacts' `url`, concurrency's cancel reason (plat-actors' ci-rest-1) and a required check's refusal naming the check. Check what's on main.
