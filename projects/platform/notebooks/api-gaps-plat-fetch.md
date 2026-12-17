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

## In flight

- `proposal/plat-fetch/reaction-200-1` (54eb6faf0): a repeated reaction answers 200 (#8, #18). It's landing.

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
