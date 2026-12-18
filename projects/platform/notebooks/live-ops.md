# live-ops: githost.ai's live fixes after the 17c83c01a0 deploy (2026-12-17)

## Where it stands

- **Live:** fda2bceae0 since 14:13 PT on 2026-12-18. Its backup image is the one that commit computes
  (`src-ee793b133fcfe3b836f4027e`). Its engine, agent and agent-web images are older than that commit's
  own tags, which are in the registry: engine `src-124cb0b93cea169031a4d1c4`, agent
  `src-e53805f893fb7c3f785bec5f`, agent-web `src-bfa37af446b39be3089cf848`. What they lack isn't worked out.
- **Done:** ratelimit 0001 and 0002 restored with 0003 dropping the tables, and the floor at ab9c958a33.
- **Next deploy: a fix from comment-author, on its own head.** Not on main or live. Its first migration
  (record/0016) failed on main's schema, and a corrected one is coming. When it does: run the migration on
  main's schema in SQLite, add the floor commit from platform/live-ops-3, then walk it.
- **The walk, in two turns:** the first seeds today's live code and keeps its data. The second starts the
  fix on a copy of that data, so the migration meets rows the old code wrote.
- **Floor:** the next one is fda2bceae0, with seven destructive migrations (listed in the commit on
  platform/live-ops-3). It goes with that deploy.
- **After it: the train,** once on main. It drops the download links' columns (transcript/0004).
- **Backups:** selfhost-lead's and backup-proof's.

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
