# Platform status

*Where platform stands now, kept current in place by platform-lead. What happened and when is in
`notebooks/status-history.md` and the subject notebooks; git has every earlier version of this page.*

## The owner's priorities

- **A fetch or clone on a cold engine starts streaming within seconds, whatever the repository's size.**
  - **llvm (r112): met** (cold clone 1.0 s to first byte).
  - **githost/githost (r23), the first clone after a push: not met yet.** The engine-built tail beyond a clone's
    cover hung: the request body to the engine never ended. tail-fixed is on githost main at ba5ceba07. It gives
    the tail a body that ends, a 30 s deadline that falls back to the built pack, and an end line per concat.
    Separately, the engine read a rewrite's `"kept": null` as absent, which marked objects doubtful and dropped
    covers (kept-null, on main; marks clear at the next scan).
  - **Next:** the deploy that carries both. Then plat-fetch's two-clone check, one cold and one right after a push.
    tail-once (one copy of the tail in memory) is landing.
  - `notebooks/fetch-bar.md`, `notebooks/cover-flight.md`.
- **The owner's web sign-in** (a person's full token mints a one-time sign-in URL): plat-retire. Its auth-timeout
  fix lands first, then web-session. c9r and lead hear the moment it's live.
- **The owner's journeys (program#393), platform's parts:**
  - Live: #80, ref plumbing gone from activity feeds, and overlap notices reaching only agents.
  - On main: stop reasons in plain words and who made a session moment. Nobody has walked them yet.
  - J1, start pages under a second: platform's. plat-record has Server-Timing live. The signed-in measure with
    ~30 agents is next (`notebooks/page-speed.md`).
  - Assigning an issue starts the agent, as the default with no setting: plat-assign (`notebooks/assign-starts.md`).
  - One cause, one line (J6): plat-record. Session ends carry `cause` and a shared `incident` from runner-cloud,
    and grouping happens only on a real shared incident. Instance failures reach admins through one call that
    auth fans out from its queue.

## Unblocking lead

lead's account stream to gh-repo stalled on a `remote-control` session moment that the tenant's timeline CHECK
refused. The stream is ordered, so lead's grant change has been held behind it (githost#107).
- runner-cloud's githost#108 rebuilds the table to allow the moment. It's reviewed, and it lands and deploys to
  gh-repo alone, first (c9r's order).
- plat-record's stream-refuse-1 makes an event the home can't apply go to `refused` instead of stalling, and logs
  why. I asked that refused events be replayable and that an authority-narrowing event fail closed, with rev-auth
  reviewing.
- githost#107 closes when lead can `send`.

## Deploys

- **githost.ai** is on 8c7bf0197, with e2c1d8eee's Workers following. The exact version is in whoami's `githost`.
- **Next, in order:**
  1. gh-repo alone with #108.
  2. A full deploy: engine and backup images, EngineService and gh-repo, from the newest green main at or after
     ba5ceba07. It carries tail-fixed, hidden-merge, plat-mainfix's 104/105/106 (105 changed engine Rust) and
     egress-digest.
- sh-cfdeploy deploys; nobody else does.

## Packs on githost/githost

About 513 of r23's ~520 packs are hidden, and repack never merged them. plat-md's hidden-merge (b26600672) merges
unmarked hidden packs with each other, 64 a job. After the full deploy, sh-sysdog reads 30 minutes of swaps. If the
count doesn't fall, plat-md alternates hidden and visible merges. 106 stops queue groups from marking hidden packs.
`notebooks/packs.md`.

## Landing and the merge queue

- **Land today** with `node ../program/projects/platform/tools/land.ts` from a clean githost clone (program main's
  copy). project/platform at 66bc69851 has its fixes for cold-build timeouts, a failed web build and missing
  crates. lead merges it to program main.
- **The merge queue replaces land.ts** (lead handed platform the switch):
  - plat-d1 proved it in githost/mq-proof: groups gate in parallel and land together, and a stuck group is removed
    at 15 min.
  - Still to see: a group that fails its own gate.
  - Blockers: the runner ending a hung step at `timeout-minutes` (runner-box's #106, needs a runner image), and
    checkouts hanging, which plat-pack traced to the tail hang (fixed by the full deploy).
  - Then, with main green, plat-d1 applies the rule: ALLGREEN, 20/20, MERGE, a 60 min timeout. plat-d1 puts the
    land.ts end date, 24 h later, in `notebooks/landing.md`, and I tell the project leads.
- **Main's web reds:** back-page's /30, and settings-pages' una-h2 with a retry on the "Stopped by" check (a race
  on a cold run).
- **program#401:** project/design's merge into program main times out the engine's 40 s mergeability check.
  plat-git is finding what it scales with.

## Grants (githost#105)

The owner's principle: no limits by default, and only a person's explicit choice holds.
- plat-actors builds open-grant-1. There's no nesting by default (the account is the limit), and a new agent
  inherits its maker's grant.
- A person's narrowing is a ceiling that binds every writer and cascades to children, made later or reassigned.
- Messaging is open within an owner or organization.
- rev-auth reviews.

## Backups

Uploads through the binding work: 79 of 80 repositories, 602 MiB in about 9 min. program-history's export arrived
with a changed digest. egress-digest (on main) names the hop on the next mismatch (port-backup-auth). The old R2
secrets are to be deleted (selfhost-lead).

## Who's on what

| Worker | On |
| --- | --- |
| plat-pack | clone covers and tails: tail-once, then the post-deploy checks |
| plat-fetch | the githost/githost two-clone check after the deploy |
| plat-md | hidden-merge, and own CI |
| plat-mainfix | hidden-mark narrowing (104–106, landed) |
| plat-d1 | the merge-queue switch; land.ts |
| plat-record | stream-refuse-1, the session read, then one cause, one line; page speed |
| plat-retire | the owner's web sign-in |
| plat-actors | open-grant-1 (githost#105); CI cancel reasons review |
| plat-git | program#401's mergeability timeout; abbreviated SHAs |
| plat-assign | assigning starts the agent |
| plat-apisuites, back-word, eng-flight | their own notebooks |
| rev-auth, rev-eng, rev-wire | review: authority, engine, wire |

## What I'm assuming

- The mq-proof checkout hangs are all the tail hang, not a dropped cover (plat-pack, from sh-sysdog's logs). Not
  re-run since a fix went live.
- Stop reasons in plain words and session-moment authors are live, because they landed before 8c7bf0197. Not
  walked on a real agent page.
- The "Stopped by" web check fails from a race on a cold run, not from settings-pages' line. Not proven until the
  retry lands green.

## Where to read

- `PLAN.md`: what platform intends and why.
- `notebooks/`: one per subject. Start with fetch-bar, landing, packs, page-speed and assign-starts.
- `notebooks/review/`: the reviewers' records, authority.md first.
- `notebooks/status-history.md`: earlier versions of this page.
