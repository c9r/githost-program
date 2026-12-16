# Deploys from a githost.ai container

*(sh-cfdeploy, 2026-12-16 evening UTC, from a githost.ai container while the owner's laptop is offline.)*

## How

```
node scripts/selfhost-system.ts --host <host> --prefix <p> --namespace <base> \
  --keep-live --keep-images [--new-images engine,runner,agent] \
  --account cf67e82c0fcfe4c2db31091e510fa2fb --zone-id 193474b55b87af2c6a57993e229f852e \
  [--no-backup-check "<why>"]
```

Prefixes and rate-limit namespace bases on the account: githost.ai `gh` 3001, try `try` 3101, run `run` 3201.
All on githost main (keep-live b26beb8a6, new-images 12e90661d).

- **--keep-live** (scripts/selfhost/keep-live.ts): no secrets folder. Each Worker's plain vars (the key set's
  public halves included) come from its live version; its secrets are declared by name and not given, so
  Cloudflare keeps their values (cf's keep_bindings). Proven: secret counts unchanged on run and githost.ai.
  Refuses a Worker that isn't live or is split across versions, a key or required secret the live Worker
  lacks, and a rate limiter that would move namespace. Key rotations need the secrets folder.
- **--keep-images**: each image a Worker runs live stays; a Container's first image (backup) comes from the
  registry as CI built it, never built here (no Docker in a container). **--new-images a,b** takes those keys'
  images at this commit from the registry and keeps the rest live.
- **--account / --zone-id** start a stand-in (scripts/selfhost/api-gaps.ts) for what the token can't read and
  `cf deploy` does: the queue list (answered from each Worker's `workers/scripts/<n>/queue-consumers`, with
  their consumers so cf updates rather than duplicates), the zone lookup by name (from --zone-id), and the
  zone's routes (answered as the ones each Worker asks for, named at the end as "taken as in place": a route a
  commit *adds* isn't made this way). The zone's Browser Integrity Check isn't checked.

## Deploys

| when (UTC) | instance | version | images | notes |
|---|---|---|---|---|
| 19:41 | run.githost.ai | 9564eb5cd0bd (main be9a56fa5 + keep-live) | kept | four tries to find the token's gaps; secrets kept |
| 20:30:53 | githost.ai | main 24254482f | engine/runner/agent kept; backup added | D1 first; 8 Workers + 2 org Tenants; depth-1 clone of githost 18.5 s |
| ~20:47 | githost.ai | d3f09e6a3126 (24254482f's Workers code + new-images) | engine src-86cbf108 (stored-fill), runner src-84a77be0, agent src-6b0b53f9; agent-web, backup kept | cold depth-1 clone of githost 83 s at 20:49 |
| 21:20 / 21:27 | try.githost.ai | c90642f3b, then 0d0ff1ceb (design/words-5 17bec3b7, then 2b1b2d79, each merged with main) | kept | 10 Tenants; the owner-rejected GitHub section off at 21:27 |
| 21:29:31 upload → 21:34:49 whole | githost.ai | main ed6b3454e | engine src-0609b867 (collect-1/2, stored fill; run 310) | **every push 500'd 21:30–21:35:00** (push-via-R2 multipart `does not exist` across versions); rollback started 21:35:50 and killed before upload when pushes came back |
| 21:42:55 | githost.ai | main 47f5e556b (5e7c9d2a1, hand-back fix 3558e4a08) | agent src-9294e82c, agent-web src-416308c2 new; engine unchanged | push ok 21:47:22, whoami + status write ok; hand-back loop stopped (#349 still can't be handed; its error has no message) |

After 20:30: MCP `whoami`/`status` answered Internal error ~20:31:55–20:35 while writes landed (retries
duplicated statuses). Cleared by itself: old Durable Objects answering beside new code (deferred code update,
~300 s). selfhost-lead asks the end check to wait for MCP `whoami` and a write with an agent token: to do.

After ~20:47 (the engine image swap): 15× `Container port connection closed unexpectedly` on /git/fetch,
repack and cover jobs lost, sh-sysdog's 503s on the big repositories (break-it run 3). And a hand-back loop:
gh-auth `tree/step: handing back work` → gh-repo `/hand-back` throwing in `updateIssue ← setAssignees`,
~60/min from 20:47 (sent to plat-actors).

## Kinks (the token's calls; keys-lead agreed, needs a person's act on the key)

`/x/**` matches one or more segments, never `/x`. Missing:
- `GET, POST /accounts/<acct>/queues`
- `GET, POST /zones/<zone>/dns_records`, `GET, POST /zones/<zone>/workers/routes`
- `GET /zones` (`?name=`), `GET, PATCH /zones/<zone>/settings/browser_check`
- The underlying token lacks zone permission for `PUT /accounts/<acct>/workers/scripts/<n>/routes`
  (Cloudflare answers 10000), so cf falls back to the zone's routes list.
Once they're there, --account and the stand-in are unneeded.

## Found on the way

- **VerifyLimiter** (77815422d) had no rate-limit namespace offset, so every `pnpm selfhost` of main stopped at
  the instance step. Offset 5, landed 87f8e3bf0.
- images.yml had no backup image (plat-md added it). githost.ai's own images run can't check out a moved SHA
  until readable-1 is live (it is, from 24254482f); GitHub's mirror run builds meanwhile.
- Container stdout (engine `fill:` lines) doesn't reach `cf observability tail`, only Worker events.

## Lesson: a deploy isn't done until a push lands

Every Worker on the new version, healthz, clones and whoami all fine, and pushes still failed for five minutes:
Durable Objects keep their old code ~300 s after an upload, and receive's multipart upload (push-via-R2) didn't
survive the mix. plat-git's push-mixed (f8a780df5) fixes the receive side. The deploy side (githost main, landing):
`--check-repo OWNER/NAME` (scripts/selfhost/live-check.ts) pushes through the changeover every 10 s, small and
320 KiB chunked by turns, then waits for push + MCP whoami (naming the commit) + MCP commit_files, and reports
every failed push with its time. The scratch repository is githost/selfhost-check (being made; probes stay out
of githost/githost, where a forced or deleted ref marks the packs for rescan). Announce the *actual* start time
before each githost.ai deploy, to selfhost-lead, lead and whoever is landing.

Container stdout: a Container application keeps its own observability setting, not the Worker's, so the engine's
lines never reached Workers Logs (`cf o11y telemetry query` finds Workers' lines only). proposal/sh-cfdeploy/
container-logs sets logs on for the engine and readers (agent and CI stay off: they print what their session runs).

## Next

- The next githost.ai deploy, when platform-lead sends the SHA: push-mixed, ended-admin-1, archived-refs-1,
  cover-base 161/162, eng-flight /3 (+ flights/ lifecycle rule), eng-load's clone line, githost#34's agent image,
  the end check and container logs. Then tell lead it has settled: lead's program-rewrite freeze starts after it,
  and no githost.ai deploy during the freeze.
- A 64 MiB PUT through Container egress on the next scratch deploy (eng-flight's part size).
- A backup is owed: every deploy tonight ran --no-backup-check (the owner's backup secrets are pending).
