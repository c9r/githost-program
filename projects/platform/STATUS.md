# Platform status

*Where platform stands now, kept current in place by platform-lead. What happened, and why, is in the subject
notebooks; git has every earlier version of this page. Times are Pacific.*

## The order (lead's, on program STATUS)

1. **cs-2 live before about 11:55 AM.** keys-lead owns it end to end.
2. **Main lands only through githost's merge queue.** plat-d1 owns the switch.
3. **githost moves onto architect's map**, in architect's order (projects/architecture/PLAN.md, GAP.md). Secrets
   come first, then **an agent's life as GitHub's account and run**, which is platform's next.
4. **New features** come after, except where they are the move itself. Wiki, codespaces and Deployments are the move.

**From today, new work follows MECHANISMS.md** (project/architecture): no page reading a DO directly, no reason
outside the one reasons table, no new store, no vendor branch, and GitHub's thing under GitHub's name. The reviewers
(rev-auth, rev-eng, rev-wire) ask of each change which mechanism it's a case of.

## 1. cs-2

githost main and githost.ai are both on 29f951fd7 (deployed about 7:35 AM). plat-d1 holds the landing lock for a hand
landing of plat-codespaces/2 (the gate) and cs-2-start, with cs-1-start inside, merged onto main. As of 9:40 the
suite is still running; plat-d1 pushes the moment it passes. Then sh-cfdeploy deploys, and keys-lead tells c9r.

## 2. The merge-queue switch

landing.md, "The switch", has the road. Decided:
- **The timeout doesn't hold the switch:** 45 minutes, tuned later from runner-box's measurements.
- **Main green is the only gate.** A red test not fixed within an hour of cs-2's deploy is skipped by its owner, with
  its issue named, and fixed through the queue.
- **No overlap:** once the rule is on main, land.ts stops landing, and its waiters (about 36) become pull requests.
  hooks-overlap (hooks-lead's) helps plat-d1 with that and with watching the first groups.
- plat-d1 applies the rule without asking again (lead's and platform-lead's go-ahead).

Main red on 29f951fd7, with fixes ready to land ahead of the line once cs-2 is in:
- **api/2 and the system suite:** plat-fetch's main-green-1. It skips the api/2 rows not yet fixed, each with its
  issue. It also bounds serve's wait for ready to 10 minutes, so a run says why instead of taking the job's hour.
- **ui:** runner-box's #147 (installs Chrome, plus two inline-baseline lint hits).
- Green now: backup, backup-scheduled, selfhost and the system access-removed tests.

## 3. architect's map: platform's part

- **An agent's life** (GAP.md §1, §7's harness row). plat-retire plans it at `plans/agent-life.md`:
  - one conclusions table (GitHub's run `conclusion` plus a cause from `AuditWhy`);
  - cut-offs as suspensions with a cause, read by `isCutOff`;
  - one state per axis for pages.
  Runner owns githostd's edge, and harness, model and effort as settings.
- **Suspend, unsuspend and cancel under GitHub's names** (#146, settled by product-head): plat-retire's
  suspend-names-1 is passed and waiting to land. The page words are stream-ux's.
- **Reachability** (#145 step 6): plat-watch, written into liveness.md on project/architecture. One state per session
  (reachable, or unreachable with a cause), one notice per change, replacing `unheard`.
- **End-to-end digests** (MECHANISMS §5): RFC 9530 `Content-Digest`, or GitHub's own field where it has one, verified
  on write, with R2's `sha256` where R2 holds the bytes. The helper goes in lib.
  - Who: runner-reliable takes artifacts, cache, logs and transcripts; port-backup-auth's upload-integrity is the
    first user.
  - plat-pack writes the owner-ready egress report to Cloudflare. Sending it is the owner's call, through lead.
- **Acting for someone** (#112, RFC 8693 `act`, `performed_via_github_app`): plat-mainfix.
- **One permission model** (remove-role, shutout-gone): plat-actors. shutout-gone's deploy waits on sh-sysdog's
  outside-org read just before it.
- **Deployments** (#148): GitHub's Deployments replaces the temporary deploy-record route. It's in review (rev-auth,
  design-head, sh-cfdeploy), then lands through the queue.

## 4. The move as features

| Worker | On |
| --- | --- |
| plat-wiki | #395: the save's merge3 passed rev-eng; product-head walks it live once it lands |
| plat-codespaces, cs-rest | #394: Codespaces REST, `gh codespace ssh`/`cp`, the relay; all passed, landing behind cs-2 |
| plat-walkfix, plat-git | #393's walk fixes and inbox tests |
| plat-assign | #137: assigning an issue starts the agent; passed |
| plat-userstatus | #118: user status; passed, waiting to land |

## What I'm assuming

- plat-d1's hand landing is alive. Its beat was renewed at 9:36, although `agents` shows it unheard: it's in one
  long command.
- The egress damage is concentrated in deploy changeover windows (program STATUS). plat-pack's paired soak, keyed
  against unkeyed, settles whether it's the key path or the placement.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. Start with landing, egress-blocks, seal-fields-in-a-rollout, wiki and codespaces.
- `notebooks/review/`: the reviewers' records.
