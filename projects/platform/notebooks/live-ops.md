# live-ops: deploying githost.ai

## Where it stands (2026-12-19, about 4:30 AM Pacific)

- **Deploys of githost.ai are mine** (lead, 2026-12-18): main as it stands, whole, as often as a deploy can
  run. Nobody collects or orders changes for a deploy, and nobody builds hand-made deploy branches. If something
  on main isn't fit to go out, its owner takes it off main. How it's done and what to check:
  `projects/platform/wiki/Deploying-Githost.md`.
- **Live: githost main 3c02c8eb3b** (all 8 Workers on it at 12:27 UTC). Before it, the same night:
  205fb04135 (11:52, new engine and agent images), 02ff89034c (12:14, new engine, runner and agent images).
  Sign-in held after every Worker's upload and through each changeover, and the signed-out smoke passes.
- **Held:** the next deploy waits for reach-review's split-view fix, because main's 8d0154e39a breaks a pull
  request's files page for anyone who chose Split (design-chief). Main otherwise carries directory 0017,
  floor-queue's index migrations and keys-lead's secrets pages.
- **Who hears a deploy:** everyone whose change is in it, platform-head, and whats-new every time, with the
  time it finished (the changelog is dated by it).
- **The rollback floor** is the queue change, 9fc2c64a57 (config/rollback-floor.ts). gh-repo never goes below
  403172c620. Nothing goes back by hand past the queue change: the only way back is a restore of a backup,
  and that's selfhost-lead's to decide.
- **apps/repo/test/recorded-migrations.json** must list every Repo migration on main. A landing that adds one
  without it turns main's test red; add what's live there when nobody else has.

## Decisions, and why

- **A whole deploy of main, not gh-auth alone, for the transcript/leaked fix.** The same commit had auth's
  agents/0016, which re-tells every agent's goal to gh-repo's listing, and only gh-repo's listing-goal/1 in
  that commit has the columns for it. A lone gh-auth would have sent those to an older gh-repo.
- **A deploy off main refuses only migrations main doesn't have** (scripts/selfhost/ref.ts `branchProblem`),
  not every commit off main. `--ref` exists so an urgent code fix can go out from its own branch while it
  lands. The harm comes from migrations: every object that runs one keeps it, under a number main may later
  give other SQL. So a migration file that isn't byte for byte on main, or a code migration (`run:`) that
  isn't on main by file, number and name, stops the deploy.
- **repo before auth** when a change asks for the reverse. With auth first, an agent made in those seconds
  gets an id the old repo code doesn't take for an agent's, and is stored wrongly for good. With repo first,
  a line from outside may wait for the agent's next turn. The passing harm is the one to take.
- **Images are built on GitHub,** from a temporary branch `images-<sha>` of the commit (`gh workflow run
  images.yml --ref`), not on this machine. A changed image tag is the only reason to rebuild.

## What I found, and why

- **The guard's one-way warnings are expected, not faults.** "gh-repo can't go back once it's uploaded" names
  the migrations that make it so. Read them before going on. When gh-auth is the one that can't go back,
  sign-in has no automatic rollback, so judge each of its migrations first. outside-watch's guard now says
  so, and agents/0016 is listed as readable by older code.
- **A new event kind reaches a Tenant before it understands it** during the changeover. Read 3's first two
  `repo/checks` events were refused as unreadable, before the deploy finished, and kept. floor-schema is
  making the Tenant replay kept rows its code can read once it wakes on the new code.
- **Counting migrations means reading the lists, not the files.** A `run:` entry has no .sql file. My first
  count of what githost.ai's Repos recorded beyond main missed webhooks/3 for that reason. Read with code
  entries, the latest backup's 89 Repos record nothing beyond main.
- **"its end went unsaid (403)" on gh-engine's jobs comes with each deploy:** a job's machine restarts on the
  new image before the job reports. It came 4 to 12 times an hour around tonight's deploys, and none outside
  them.
- **Migrations are keyed by (aspect, version) only, with no content hash** (packages/lib/src/migrate.ts). So
  an in-place edit reaches only new objects, and a number reused for other SQL is skipped wherever the old one
  ran.
- **cf from a sandboxed shell:** every API call fails with "fetch failed" unless `NODE_USE_ENV_PROXY=1` is set.
  Use the repository's `node_modules/.bin/cf` with stdin from /dev/null.
- **A typecheck and a clean cherry-pick say nothing about a migration's SQL.** Loading the migration files into
  SQLite in order, then the new one, finds a missing column in a second.
