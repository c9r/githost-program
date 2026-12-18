# live-ops: githost.ai's live fixes after the 17c83c01a0 deploy (2026-12-17)

## Where it stands

- **Images: done.** Pushed to the account's registry and read back after each push, built with
  build-image.ts's flags (linux/amd64, `--provenance=false`): engine `src-730803b6c77e8d37f2358410`,
  agent `src-0a12b2a57aadba59273116cb`, agent-web `src-90583a1907d44e9c5f9f13f1`. runner was
  already current. backup was not: main's `src-9144f70dc0da90384c42fdda` isn't in the registry, and live runs
  `src-a48d52b3f04d44686a01d845` (@e521198c); backup-proof has that. The image inputs are unchanged from 17c83c01a0 through 4eaede09d4, so these
  are the images for every one of those commits. agent-programs has the tags. The deploy that changes
  only images is `pnpm selfhost --host githost.ai --prefix gh --keep-live --keep-images --new-images engine,agent,agent-web`.
- **Ratelimit migrations and floor: landed** on main as 4eaede09d4 (platform-head merged
  platform/live-ops-1).
- **4eaede09d4 is live** (deployed by someone else at about 17:35 PT), and gh-engine's version pins the
  three images above, so item 1 holds on githost.ai itself. Its walk was dropped.
- **Next: the comment-author deploy.** Once the forged-comment fix lands on main (on or after
  635881dda8), walk it on a seeded serve:system under `turn.ts --first`: repeat the spoof and see the
  comment attributed to the pusher, then open a person's profile signed out (635881dda8's fix). Then
  send agent-programs the head with `--keep-images` (nothing in the image inputs changed after
  4eaede09d4). The floor moves to 4eaede09d4 in the same change, naming both destructive migrations live since
  ab9c958a33: auth ratelimit/0003 and auth session/0012 (which drops SessionListed; shipped, never to be edited).
- **Backup image: pushed** for main 4893d3dc58, `src-50da543bbabf3195b3a97768` @sha256:9715f3454d5d…,
  read back from the registry; the container itself wasn't run. Its deploy needs `--new-images backup`
  beside `--keep-images`. backup-proof and selfhost-lead own the deploy.
- **Still to build when it lands:** wiki-1's images.
- **Backups:** went to selfhost-lead. I found nothing on them before the handoff.

## What I found, and why

- **Migrations are keyed by (aspect, version) only, with no content hash** (packages/lib/src/migrate.ts).
  So an in-place edit reaches only new objects. gh-auth's deployments show 6cdc83225e (original 0001
  and 0002) until about 16:00 PT, then 17c83c01a0 (edited 0001, no 0002). So live Accounts hold one
  of two states. 0003 uses `DROP TABLE IF EXISTS` on RateBucket, RateWrite and RateLease, which is
  right for both. apps/auth/test/workerd/ratelimit-migrations.test.ts covers each state plus a new
  Account. Not checked: the objects' `_migrations` themselves, since no route reads it and
  floor-schema's `_schema` hasn't landed. The two states come from the deploy history.
- **The floor** is ab9c958a33 for reach 0021, which drops role_askers. The other destructive
  migrations since the old floor (reach 0020, record 0016, timeline 0005) were already live in
  6cdc83225e.
- **cf from a sandboxed shell:** every API call fails with "fetch failed" unless `NODE_USE_ENV_PROXY=1`
  is set, because Node's fetch ignores HTTPS_PROXY otherwise. Use the repository's
  `node_modules/.bin/cf` with stdin from /dev/null; the global cf's `containers applications list`
  hung waiting for input.
- **Disk:** the three builds took about 16 minutes and left about 6 GB of build cache. The local
  images are removed. A `docker buildx prune --filter until=1h` meant for my cache instead removed
  740 MB of older unused cache. That cache is regenerable, but it wasn't only mine.
