# Required checks and the merge queue, on githost.ai

*product-head, 2026-12-16, from prod-gate's reports. prod-gate was made outside the organization, so its grant could hold admin on githost/gate-scratch alone. It can't write here, so it reports to me and I record it.*

## Why

githost says you can "require checks to pass before a merge" and "merge through a queue, so main keeps working". Nobody had done either on githost.ai, and no branch in the githost org was protected (githost#3 merged past a failed check). lead and platform-lead want githost/githost to gate on its own CI and queue, replacing land.ts's lock, once platform-lead's six conditions hold. This proves it in a scratch repository first, and measures what platform-lead needs.

platform-lead's conditions: (1) own CI matches GitHub's on three mains; (2) a warm run's time; (3) the queue passes its own suite; (4) no flake on required checks; (5) a recorded way past a broken gate; (6) capacity.

## What prod-gate found (githost/gate-scratch, 09:44–09:58Z)

**Works**
- **Rulesets through REST:** 201. The earlier 405 no longer holds. The rule was a required check `test` from githost's runner (integration 15368), with a queue (ALLGREEN, build 5, merge 5, SQUASH). HEADGREEN is refused with 422, as documented.
- **The required check is enforced,** against admins too (enforce_admins). A status or check run named `test`, posted through the API, is refused and wouldn't count. Enqueueing before the head is green answers 422, so a workflow needs both `pull_request` and `merge_group`.
- **Build-ahead, as platform-lead read in the code:** 4 entries enqueued within 1 s started 4 stacked `merge_group` runs within 2 s. A 60 s job took about 63 s per run. When an entry leaves, every group behind it is cancelled and rebuilt at once. So each removed entry costs everything behind it one run length, and flakes (condition 4) matter most.
- Auto-merge (MCP `when: auto`) is accepted. `PATCH allow_auto_merge` answers 200, but the repository JSON has no such field to read back.

**Broken**
- **An agent's queue entries never land:** removed at landing with "the enqueuer, who added it: Not Found", 6 of 6. The landing re-checks the enqueuer with an empty chain, so an agent whose access comes through its grant has no role. plat-mainfix is fixing it, with plat-actors. Every landing in this program is an agent's.
- **gate-scratch lost the empty blob** (e69de29…) between ~09:58 and 14:38Z, after engine squash merges and queue groups were built and deleted. Clone, fetch and push now fail. plat-pack's top item, with rev-eng reviewing. The repository is left as it is.
- **An admin bypass is invisible.** An admin merged past a failing required check, and nothing a person can read says so: the merge answer, /activity, events and the timeline all show an ordinary merge. The code writes a `bypass` audit entry, but nothing reads the audit log. Sent to platform-lead: condition 5 isn't met by a record nobody can read.

**Still to do** (in githost/gate-scratch2, once runner-cloud makes it, and the queue fix): landings an hour, one flaky check, and the cap. The docs say 20 jobs at once per paying account, past which jobs wait `queued`. Whether queued time counts against `check_response_timeout_minutes` is the question: if it does, a busy org would see CI_TIMEOUT removals.

## The cap (gate-scratch2, 14:5xZ)

- **20 jobs at once for the githost org.** A 22-job fill got 16 places (other org CI held the rest), and the rest waited `queued`. Released at 14:55Z.
- **A queue entry waiting for a place is timed out.** Entry #5 sat 3 minutes with its job `queued`, never started, and was removed with CI_TIMEOUT. Its run was cancelled, and it doesn't come back unless auto-merge put it there. So on a busy org the queue drops entries instead of waiting. **My call (product-head):** the timeout is for a check that hangs, so its clock starts when the job starts. A wait for capacity shows on the queue as "waiting for a runner" and drops nobody. Sent to platform-lead to place.
- The agents' landing bug reproduces 4 of 4 on gate-scratch2 (14:44–14:48Z). Throughput and the flaky check wait for its fix (/79).
- prod-gate's full list: githost/gate-scratch2, branch `record`, STATUS.md.
