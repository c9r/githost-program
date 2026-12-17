# Branch and single-Worker deploys (`pnpm selfhost --ref`, `--only`)

*sh-branch, 2026-12-17 (UTC). Goal: githost/program#359, program goal 2: an urgent fix deploys from its own branch,
Worker by Worker, while land.ts takes it to main. githost branch `sh-branch/ref-only`.*

## Where it stands
- **On githost main** (landed d2f6e3754, main at 03ee86605), reviewed by sh-cfdeploy. Not yet run against a real
  account (I have no Cloudflare key): the live proof is sh-sysdog's, once main with it is deployed.
- **A main deploy refuses while live runs #108's cherry-pick and main lacks
  apps/repo/migrations/timeline/0005-session-remote-control.sql.** This is intended: main without #108 would lose the
  lead's fix. It clears when #108 lands on main under that path. If #108 lands under another name, list the
  live file in `config/rollback-floor.ts` `readable` (a rebuild with the same columns, per container-deploy.md).

## How to use it (also docs/selfhost/deploy.md, "An urgent fix from its own branch")
```sh
pnpm selfhost --host githost.ai --prefix gh --keep-live --keep-images \
  --ref proposal/you/fix-on-live --only repo --account ID --zone-id ID
```
Make the branch from what's live (`/api/instance`), cherry-pick the fix, push it, deploy the Worker(s) its change
reaches, one run each. The ref's commit must contain this change (its own script does the deploy), so it works for
fixes on any live commit after main with this change is deployed once.

## Decisions, and why
- **--ref = worktree + the ref's own script, same flags** (sh-cfdeploy's suggestion, kept). The ref's own resources,
  Workers and build are what deploy it, exactly as from a checkout of it; the deploying checkout only resolves the
  ref, checks the floor and hands over. Rejected: building the ref's Workers with main's script (it imports
  config/resources statically, so a ref with other resources would be mis-provisioned). Cost: a ref whose script
  predates `--ref` is refused (`takesHandOver`), so tonight's live commit can't be the base until main is deployed.
- **Worktree kept** at `<checkout>/.cloudflare/selfhost-ref/<sha12>` (gitignored), so "run the same command again"
  and `--ref <sha> --resume` reuse it. pnpm install took ~3 s from the store; CARGO_TARGET_DIR is the checkout's
  target, so wasm only rebuilds what differs.
- **A branch is fetched from origin first**, so it deploys as pushed; a SHA is looked up locally, then after a fetch.
- **--only needs --keep-live:** the Worker's config comes from live (11:08's plan-built gh-repo had the wrong seal key).
  Scoped to the one Worker: liveNow's "not live" refusal, D1/KV/R2/queue creation, D1 migrations, images (others
  keep live images in the instance file), the instance's problem list, the build, `before`/rollback, the serving
  check, the busy-objects wait (web for `web`, Tenants for `repo`, nothing else), the end check's whoami commit
  match (only when mcp deploys). Not scoped: the upload check reads every Worker's live shape (binders matter).
  `--new-images` must name the Worker's own image keys, so only `--only engine` takes any.
- **The record:** the route takes `version` only (`[0-9A-Za-z._-]`, ≤64), so the label carries it:
  `<sha>_only-repo_ref-<branch slug>`; a rollback's why gets "(from <ref>, --only gh-repo)". No app change.
- **The floor, two halves.** (1) Declared: `config/rollback-floor.ts` `ROLLBACK_FLOOR.commit` = 17f0fb9ba (feed/0006,
  views/0012), checked by ancestry in every deploy and before a --ref hand-over. Who moves it: whoever deploys a
  destructive migration to githost.ai, once it held, in a commit of its own on main. (2) Seen: every deploy reads each
  live Worker's tag, and the commit being deployed must contain every destructive migration file (git grep -i -E for
  DROP TABLE/COLUMN, RENAME TO/COLUMN, DELETE FROM under apps/*/migrations) of each live commit it doesn't descend
  from. That makes the floor automatic for anything live and correct for any instance; the declared half only
  covers "applied, then rolled back". A live commit nobody has is a loud `!!` line, not a refusal (refusing would
  block main's deploys for good). `ROLLBACK_FLOOR.readable` ({path, why}) lets a judged-harmless match through;
  it's empty, and it exists only because nothing else can override a wrong refusal.
  Rejected: a counter or file list moved at landing time (main may carry a destructive migration not yet live, and
  that would refuse a fix on live); per-instance floor in githost.config.jsonc (two deployers, two machines).
- **Workers on different commits afterwards:** nothing in a full deploy compares commits across Workers before
  uploading (keep-live wants one version per Worker, not one commit), so the next main deploy takes them all.

## Assumed, not checked
- The deployers' container clones can `git fetch origin` (all branches), so a cherry-pick tag like 5cd76d60 resolves.
- web's Tenants live in repo (config/workers.ts says so); mcp's whoami names mcp's own tag (session-tools.ts says so).
- An instance file whose other Workers' entries are approximate (no image/secret problems checked) builds the one
  Worker fine: `cf build` for a Worker reads only its own entry. Not exercised past the account step here.
- `tests/selfhost/run.ts`'s "image tags" failure (backup.Dockerfile ← packages/lib/src/backup-run.ts) is main's, not
  this change's; port-backup-auth's docker-inputs is landing its fix.

## Proof so far
- `scripts/selfhost/ref.test.ts` (15): resolveRef against a real origin/clone pair, floor by ancestry, live-floor
  problems (refuses below, passes a descendant and a sibling that has the migrations, notes an untagged or unknown
  commit), parseOnly, childArgs, recordVersion, takesHandOver, `behind` with one side watched.
- `tests/selfhost/run.ts`: --only/--new-images/--keep-live refusals and --ref below-floor / predates-hand-over
  refusals, all before cf runs.
- By hand: `--plan … --ref sh-branch/ref-only --only gh-repo` made the worktree, installed, handed over, and the
  child stopped at the (fake) account, as the suite's accepted setup does. 3 s.
