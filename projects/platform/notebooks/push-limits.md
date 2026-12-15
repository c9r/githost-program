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
- On project/platform, imports live only in apps/gateway. The split system (apps/api, apps/repo)
  has no imports route yet, so the port touches the gateway alone.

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
