# Push limits, imports direct to R2, and this round's other pieces

plat-d1, 2026-12-15.

## Big pushes: the decision

- githost never asks a client to do anything a plain git client doesn't already do. Stepped pushes
  and a remote helper are out as answers to the 100 MB request cap (platform-lead).
- The plain big push is answered by a request cap that fits git. That means Cloudflare Enterprise,
  which is the owner's decision.
- Cloudflare's edge refuses a chunked push over 100 MB with its own text/html 413 before the Worker
  sees it (measured on githost.ai by sh-cfdeploy). No gateway cap can get ahead of that.
- On main: no-steps-1 (merged at 436d4fe3f) removed the stepping recipe, and the 413 now says
  plainly "push refused: this host doesn't accept a push request over 100 MB.", with no
  instructions. The docs state the limit as a fact, and imports are a feature, not the workaround.
- project/platform has the same text in apps/git and apps/gateway.
- The ref-count refusals are plain too, on both branches (plain-refs-1 and plain-refs-platform-1):
  - "this host accepts at most 5000 ref updates in one push" (engine)
  - "… 20 refs/for refs …" (gateway)
  - "… 1024 KiB of ref update commands …" (engine)
- **What git prints for a refusal, measured (plat-d1, 2026-12-16; git 2.x against a stub server).**
  git never shows the body of a failed POST. Any 413, Cloudflare's HTML or our own plain text alike,
  prints only "error: RPC failed; HTTP 413 curl 22 … fatal: the remote end hung up unexpectedly …
  Everything up-to-date", which is what keys-door saw on githost.ai. Our 413 text never reached a
  person. A **200 carrying git's own report-status** does reach them: band 2 prints as
  `remote: <why>`, the unpack error as "error: remote unpack failed: <why>", and each ref as
  "! [remote rejected] … (<why>)". The push exits 1. That holds with a fixed body that has no ref
  lines (git adds "remote failed to report status") and whatever the Content-Type. Answering before
  the upload ends is fine **only while the server keeps reading**: cut the connection and git prints
  "curl 55 Send failure: Broken pipe" and loses the reason.
- **So, in the git Worker (plat-d1; landed at 5eaf0e4947d201a07bd4e19355071501eeb2b60a):** a push over
  the cap is refused in report-status, with each ref named and the cap stated, after reading the rest
  of the body. That read stops at MAX_DRAIN (twice the cap), then the request is cut off: below the
  edge nothing else bounds it (rev-git's review). Real git, pushing 110 MB against those bytes, prints
  "error: remote unpack failed: this host takes at most 100 MB in one push, and nothing was stored.
  Bring a history this large as an import" and "! [remote rejected] main -> main (push over 100 MB)". The edge's own cap
  bounds that read in production.
- **At the edge:** a zone Custom Error Rule can replace a Cloudflare-generated error's body and status,
  and a Response Header Transform Rule can set its headers. A rule on `http.response.code eq 413 and
  ends_with(http.request.uri.path, "/git-receive-pack")` that serves status 200 and the fixed
  report-status bytes above would make the edge's refusal readable. Two things I haven't checked:
  Custom Errors are for **paid plans only** (Free and Pro both cap requests at 100 MB, so Pro would do
  it), and the docs don't say whether the request-size 413 passes through the custom-errors phase.
  Both are for sh-cfdeploy to check on the zone. Without a paid plan, the edge's refusal stays git's
  generic error, and the docs carry the cap and point to import.
  - **Answered (plat-d1, 2026-12-15, from platform-lead):** the githost.ai zone is on the Free plan, and
    an upgrade is billed, which is a reserved call nobody is raising. So there's no edge rule. A push
    over 100 MB on githost.ai gets git's generic "RPC failed; HTTP 413" message. The docs state the cap
    and point to import. The Worker's own refusal (below the edge cap, and in development) is the one
    we control, and it answers in report-status.
- LFS is parked. It is ordinary LFS support, built when it comes up, and not an answer to the cap.

## Imports straight to R2 (direct-imports-1 on main; -platform merged into project/platform)

- The design:
  - When the gateway has `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` (secrets) and
    `R2_S3_ENDPOINT` and `R2_BUCKET` (vars), `POST /imports` answers `direct: true`.
  - `GET /imports/<id>/parts/<n>` then answers a presigned PUT (SigV4, query-string form, region
    `auto`, an hour) for that upload's own key, upload id and part number.
- Presigning is local crypto with no subrequest (apps/gateway/src/presign.ts).
- `PUT` through the gateway stays as the fallback, and is what a host without the credentials uses.
- `complete` strips S3's quoted ETags.
- The signing is checked byte for byte against AWS's worked example of a presigned GET
  (test/presign.test.ts).
- **Verified on githost.ai** (main 7cf3c78bf, sh-cfdeploy's quick check, 2026-12-15): POST answered
  `direct: true`, R2 took the presigned part (200 with an ETag), and `complete` succeeded, in 1.8 s.
  The credentials are a token `pnpm selfhost` provisions, scoped to the packs bucket. Locally,
  Miniflare has no S3 endpoint, so only the signing is tested here.
- On project/platform, imports were first ported to apps/gateway alone. The split system now has
  them too, in apps/api and apps/repo (design/repo-packs.md, "Imports: as built").
- **A long import outlived its seal** (plat-d1, 2026-12-15). sys-battery's final3 run: a 273 MB
  import's `complete` got 401 claims-expired at 79 s.
  - The cause: api's seal lives 60 s and can have as little as 10 s left when handed out from its
    cache, and `complete` presented it again to commit after the engine's import.
  - The fix (merged on project/platform at 1e28dc457) is the long push's mechanism. Finish records
    the claim's hash on its receive. The commit names that receive (`x-githost-receive`) and is
    checked against the claims as of finish, with signatures still verified. This holds only while
    that receive is live with the same token.
  - The tests (repo test/git-receive.test.ts, push and import) fake Date and step it 7 s past a
    1 s claim instead of waiting: b801a8229.

## Runner concurrency (runner-ops-1, main 7f862df2c; cherry-picked to project/platform)

- githostd holds a lock per agent, not a global one.
- Each job runs on its own thread (MAX_JOBS 16).
- tick, reclaim and report only `try_lock`.
- Credential lookups read a snapshot.
- git clone times out at 900 s.
- The e2e test `a_slow_clone_holds_up_no_other_agents_stop_or_credential` fails on the old runner,
  as it should.

## CI secrets at rest (ci-secrets-1, main 86894590a)

- AES-256-GCM under a key per repository: HKDF over its storage key, from `CI_SECRETS_KEYS`.
- The additional data is `repo\nname`. The first key seals, and any key opens.
- Plain or old-key values are resealed when next used.
- With no keys, the gateway answers 503.
- After a restore, an sk that won't open is replaced.
- plat-actors ports it into the system's Repo. The design is in githost issue #187.

## Local push throughput (closed)

- workerd re-chunks bodies to 4 KB at every service-binding or DO hop, so push time scales with
  load × chunks × hops.
- At load average ~60, 40 MB takes ~10 s. At 100–230, it takes 40–60 s.
- This only happens locally, and it depends on load. sys-battery records the load average next to
  every timing.

## The split system's push and import limits, against main (plat-d1, 2026-12-15)

This round came from rev-git's parity pass and an audit of the paths I ported. Each item below is
a proposal branch on project/platform unless it names main.

**Push size.** A push reserves what its Content-Length declares, or a 16 MiB guess when it's
chunked. Its window is max(10 min, bound at 32 KiB/s); the grant stays a call's 10 minutes, since
the engine refuses a longer one.
- A stored pack bigger than its reservation reserves the rest at the Tenant before any ref moves.
  If that's refused, nothing applies ("storage limit"). This is main's storage-left check
  (receive-overrun-1). Without it, chunked pushes, which git sends for anything past postBuffer,
  were never held to the quota.

**What a push fans out to (push-fanout-1).**
- A push of more than 3 tags records no events for its tags.
- Past the first 20 refs, the default branch apart, events start no workflow runs.
- plat-md caps in-flight dispatches per repository.

**Stalls (receive-stall-1).** The engine call is held to progress, as in main's push-deadline.ts:
10 minutes with no chunk taken and no answer ends the push, and no ref moves.

**Refusals in git's terms (receive-report-1).** A bad ref name is refused for that ref alone, and
an over-long command list is answered in report-status.

**Imports.**
- At most 5,000 ref updates (main and platform).
- At most 4 open imports per repository, counted again in the transaction that records one
  (imports-start-race-1).
- complete's body is read within 2 MiB.
- The upload is kept until the import applies; its window follows its size.
- An import gets a push's protected-branch and path-grant checks (I6). On main this failed open
  before the fix.
- A purge ends a repository's open imports (imports-purge-1).

**Refusal wording.** By the owner's rule, a refusal states the limit and tells the client nothing
to do. docs/using/troubleshooting.md carries the what-to-do (refusal-words-1 on main).

**Declined, with reasons.** Sent to rev-git and platform-lead.
- G-git-16: the per-IP charge before verify stays. It bounds what one address can make git spend
  on auth.
- G-git-17: git keeps its own per-credential limit and doesn't charge core on every request, as
  GitHub counts git apart from REST.
- G-git-13: the ~60 s revocation window is the accepted design (account-domain.md).

**Open.**
- G-git-11 is resolved by git-job-seal-1. A job's token on the system is a repo-signed seal, not
  a ghs_ string. git forwards a seal whose kind reads as job to repo, which verifies it and holds
  it to its live job. job-push-1 (merged) tests it through /git/receive: a write job pushes, a
  read job is refused, and after a re-run the first attempt's seal finds a private repository
  not found.
- Push hooks aren't ported. Their `-o githost.hooks` validation and the admin-only guard on
  `.githost/register.ts` have to come with the port.
- can.ts against main's (plat-d1, 2026-12-15):
  - Fixed (can-audit-1): main held every Bot to the ended-work rule, a job's token among them;
    the port held agents only. Jobs are now refused on `refs/heads/ended/*`.
  - Open, with platform-lead: the port gives an owner's agents admin on the owner's
    repositories with no grant (can.ts `owned`, reach-sql.ts's owner term). Main doesn't: an
    agent needs its own role. Recommended matching main.
  - Kept as departures: a person's own grant naming `.githost/` gives the hooks even when
    another source gives write (main ignored it then); a read may reuse a role up to 60 s old
    (choke-points.md), the same window as G-git-13.
  - Moved, not dropped: token, grant and account expiry go to auth verify; chain cap and
    creator-left to the Tenant's role(); force-push protection into can().

## Big histories come in by import (plat-d1, 2026-12-16)

- **What's there:** a big first push is covered by import as it stands on main. A bundle of any size,
  in 64 MiB parts. Where the repo Worker has R2's S3 keys (R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY,
  R2_S3_ENDPOINT, R2_BUCKET), each part goes straight to R2 at a URL githost signs, so the bytes never
  pass through a Worker (`direct: true`). Without them, each part is one PUT through the Worker, at
  most 64 MiB, under the 100 MB edge cap. The battery's strict mode brings its large repository in
  this way, so it's tested on the assembled system.
- **What isn't:** githost doesn't fetch from a source URL (a mirror, or "import from GitHub"). The
  brief allowed either way, and the parts path is the one port-backup-auth's imports already take.
  Anyone with a history that large has a clone of it, and `git bundle create` makes the import from
  that. A fetch from a URL would be the engine's Container's work (no Worker can hold that negotiation
  or that pack). It's a feature to build when it's wanted, not something the cap requires.
- **Measured live** (sh-cfdeploy, run.githost.ai at main 9e60755d1, 2026-12-16): a 150,046,621-byte
  bundle in 3 parts, `direct: true`. Each part's signing took 0.2 to 0.5 s; the PUTs straight to R2 took
  14.6 s and 13.8 s for the 64 MiB parts and 3.4 s for the last 15.8 MB (32.7 s in all, the uploader's
  bandwidth). complete answered 200 in 11.3 s, with `refs/heads/main` set and no error.
- **Unchecked:** whether githost.ai has direct set up, and a live import over 100 MB there. I've asked
  sh-cfdeploy for both.
