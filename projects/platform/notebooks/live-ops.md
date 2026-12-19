# live-ops: githost.ai's live fixes after the 17c83c01a0 deploy (2026-12-17)

## Where it stands

- **Deploys of githost.ai are mine** (lead, 2026-12-18): main, whole, whenever it has something worth having
  live, without asking. How it's done and what to check: `wiki/Deploying-Githost.md`.
- **Live on 2026-12-18, Pacific time:** 0fa2519e1f (the wiki) about 6:03 PM; 495128d2a0 about 6:10 PM;
  aa993a6396 (the train and the Project tools) about 6:53 PM; 838f2d859e (wiki renames, the agents reads, the
  `overlaps` check) about 7:21 PM. After each: pages, API and clone checked signed out, every Worker's settings
  compared, logs read. Nothing signed in is checked by me: I have no account there.
- **Next:** main with cold-start's runner change (514b634e18). It needs a new runner image, built on GitHub from
  a temporary branch of main's commit (`gh workflow run images.yml --ref`).
- **The agent images wait** for githostd-edge's walk on main. own-runner's save fix (99a0dcaf1f) is in.
- **Backups don't hold a deploy** (lead). One started at 7:17 PM on aa993a6396, and 838f2d859e's engine Worker
  replaced that one while it ran: whether it finishes is the first test of a run carrying on through a deploy.

## Decisions, and why

- **repo before auth, though delivery's change asked for the reverse.** With auth first, an agent made in those
  seconds gets an id the old repo code doesn't take for an agent's, and is stored wrongly for good. With repo
  first, a line from outside may wait for the agent's next turn. The passing harm was the one to take.
- **Live images kept for 838f2d859e.** The engine's only Rust change was for lint.
- **The rehearsal (`--plan`) took 9 minutes on a loaded machine,** most of it at the rollback floor, so I ran it
  once and don't repeat it before each deploy: the real run builds everything before it uploads.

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
- **A typecheck and a clean cherry-pick say nothing about a migration's SQL.** Loading the repository's
  migration files into SQLite in order, then the new one, finds a missing column in a second. Starting the
  new code on data the live code wrote finds the rest.
