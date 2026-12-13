# selfhost: setup (sh-setup)

The command (`pnpm selfhost`), its dry run, the image CI, docs/SELFHOST.md, and the Deploy button question. Started 2026-12-11 on githost main 50c603ee.

## Decisions, and why

1. **`pnpm selfhost`, not `pnpm setup`.** `pnpm setup` is pnpm's own built-in command (checked with pnpm 12.4.2): it edits the shell profile and never runs a package script of that name. `pnpm deploy` is a built-in too. Approved by selfhost-lead. SELFHOST.md says why, for whoever wonders.
2. **Drive wrangler, find before create, and read every resource from `wrangler.production.jsonc`.** Nothing is hardcoded: D1 databases, buckets, queues (producers, consumers, dead-letter queues) and container images come from the template, so platform's four D1 databases are created as they land. How each is found:
   - D1: `d1 list --json`.
   - R2: `r2 bucket info <name> --json`.
   - queues: `queues info <name>`.
   - lifecycle: `r2 bucket lifecycle list`, parsed from its `name:` lines.
   - secrets: `secret list --format json`.
   - "Doesn't exist" means a non-zero exit with `[code: 10006|10007|11000]`, "does not exist" or "not found". Any other failure stops the command. I rejected parsing `queues list` and `r2 bucket list` (text tables, paginated). I also rejected wrangler's automatic provisioning (bindings without ids, created at deploy): it names resources after the Worker, and it doesn't say how it reuses them on a rerun.
3. **Images: CI publishes to GHCR, and setup copies into the account's registry over OCI.** Cloudflare's docs and wrangler's own validation both say a `durable_object` container's image must be `registry.cloudflare.com/<account>/<repo>@sha256:<digest>` (see "Read in Cloudflare's docs"). So there's no pulling from GHCR or Docker Hub. `scripts/selfhost/images.mjs` speaks the OCI distribution API with fetch:
   - anonymous Bearer pulls from GHCR;
   - pushes with Basic `v1:<password>` from `wrangler containers registries credentials registry.cloudflare.com --push --pull --json`, the same scheme wrangler's own registry code uses (wrangler-dist/cli.js, `getCreds`);
   - each blob is staged in a temp file and its digest checked, then uploaded from a file-backed Blob. A stream-to-stream copy failed intermittently ("Response body object should not be disturbed or locked"), and a file Blob can be re-sent;
   - the manifest is pushed byte for byte, so its digest survives the copy, and the digest is pinned in the generated config.
4. **Image tags are content hashes:** `src-<sha256 of the Dockerfile path + git ls-tree -r HEAD of its inputs>`. The inputs are derived from the Dockerfile itself (its COPY/ADD sources, not `--from` copies, plus .dockerignore, rust-toolchain* and .cargo if present). `COPY .` and remote ADD are refused. The workflow and setup compute the tag with the same file. Why not commit SHAs: most landings don't touch crates/, so SHA tags would mean building both Rust images on every landing, or setup failing on most commits. The lead approved this and asked that the input list come from the Dockerfiles, which it does, with a test that a COPYed file's change moves the tag and an unrelated file's doesn't. Images also carry `sha-<commit>` and the release tag, for people.
5. **The secrets setup generates exist only in Cloudflare.**
   - It generates INTERNAL_SECRET, AUTH_SECRET and JOB_TOKEN_KEYS when absent.
   - ADMIN_CLAIM is set on the first run, or with `--new-claim`, the only times the link can be printed, because secrets are write-only.
   - SETUP_TOKEN is new on every run, so nothing long-lived opens /internal/setup/*.
   - Sign-in client secrets come from a hidden prompt or `GITHOST_<NAME>` in the environment.
   - Everything goes up with `wrangler deploy --secrets-file`, which is additive ("omitted secrets will not be deleted"), from a 0600 temp file removed straight after.
   - I rejected keeping a local secrets file, because an operator's laptop isn't a vault.
6. **First deploy order:** the gateway without its WEB binding, then the web UI, then the gateway again. After that, the gateway first, because the web UI binds its UiApi entrypoint. DEPLOY.md had "if wrangler refuses…". Rather than learn that on a real deploy, the first run sidesteps it, at the cost of one extra deploy, once.
7. **Generated configs:** `apps/gateway/wrangler.selfhost.jsonc`, plus a `-first` variant without WEB, and `apps/web/dist/server/wrangler.selfhost.json`. All are gitignored and regenerated every run. Both Workers get `workers_dev: false` and `preview_urls: false`, so the host is reachable only at its hostname and the web UI only through the gateway. The dry run writes `*.selfhost-dry-run.*`, so it never overwrites a real instance's config.
8. **One hostname, everything derived:**
   - route (custom domain), PUBLIC_ORIGIN, clone URLs;
   - callbacks `https://<host>/auth/{github,google,oidc}/callback`;
   - claim `https://<host>/signin/claim?code=…` (sh-signin's path);
   - claim status from `GET /api/signin` → `{claim}`.
9. **`prefix`** (default `githost`) renames the Workers, D1, R2 and queues, so one account can hold a staging instance beside production.
10. **The acceptance interface is opt-in.** Setup sets ACCEPTANCE_TOKEN only with `--acceptance`. Main answered 401 on /acceptance/* with no token set. Now it answers 404 (apps/gateway/src/index.ts, test/setup.test.ts). The battery always sets the token, so it's unaffected.
11. **Migrations after deploy** (PLAN decision 13): `POST /internal/setup/migrate`, which answers only to SETUP_TOKEN and is 404 without it. It runs `MIGRATORS` (apps/gateway/src/setup/migrate.ts), 8 per request, paged by `next`. The list is empty on main. plat-d1 adds Registry's and Index's `migrate()` when their landing reaches main, whichever of us lands second. setup does NOT run `wrangler d1 migrations apply`: the DOs track D1 migrations, and two trackers would apply twice (agreed with plat-d1).
12. **DEPLOY.md and SELFHOST.md:** SELFHOST.md is the operator's guide: plan, cost, steps, sign-in, upgrades and rollback, images, the button, troubleshooting, what only a real deploy proves. DEPLOY.md stays the reference (pieces, secrets, limits, request bodies, rate limits, cost). Its nine manual steps became "What `pnpm selfhost` runs", in wrangler commands.
13. **Rollback story,** agreed with sh-durability:
    - `wrangler rollback` for both Workers;
    - safe only one release back, because a release may contract what the one before stopped reading;
    - not across a DO class lifecycle change, which Cloudflare refuses;
    - no gradual deployments, because exports are declarative;
    - PITR as the last resort. BACKUP.md is sh-durability's, and SIGNIN.md is sh-signin's.
14. **Install time.** The owner measured 124 s on a quiet machine (831 s under load). Most of it is the postinstall prebuild of the native engine and runner, which a deploy never uses. `GITHOST_SKIP_PREBUILD=1` already existed, so SELFHOST.md's install line uses it, and `pnpm selfhost` builds only wire.wasm and the web UI. I didn't build a release-artifact pipeline for wire.wasm, per the lead (not worth it for two minutes). The cost is that operators need rustup plus the wasm32 target (and `cargo fetch` runs at install).

## Read in Cloudflare's docs (2026-12-11)

- **Containers, image management** (developers.cloudflare.com/containers/platform-details/image-management/, modified 2026-12-08):
  - the `default` scheduling policy pulls from registry.cloudflare.com, Docker Hub, ECR or Artifact Registry, but not GHCR;
  - "The `durable_object` scheduling policy does not pull from Docker Hub, Amazon ECR, or Google Artifact Registry", and it needs a digest-pinned registry.cloudflare.com reference;
  - Docker "is not necessary if you are using a pre-built image from a registry";
  - `wrangler containers push` pushes a local image and needs Docker.
  
  wrangler 4.171.1's config validation enforces the digest-pinned form, and I checked it: `:latest` is rejected.
- **Containers limits** (modified 2026-12-03):
  - image size is the instance's disk (standard-2: 12 GB);
  - 50 GB of image storage per account;
  - Workers Paid only.
- **Deploy to Cloudflare button** (workers/platform/deploy-buttons/, modified 2026-12-08):
  - it provisions KV, D1, R2, Hyperdrive, Vectorize, Secrets Store, DOs, Workers AI and Queues, not Containers;
  - "they will not be deployed together. You must configure a separate Deploy to Cloudflare button for each application";
  - a subdirectory deploy must be fully isolated;
  - public GitHub or GitLab repositories only.
  
  So there's no button. SELFHOST.md says why.
- **wrangler configuration, automatic provisioning:** "add bindings … without adding resource IDs". It names resources after the Worker and writes the ids back for CLI deploys. I didn't use it (decision 2).
- **GitHub (docs.github.com, packages):** pushing to GHCR needs `packages: write`. The visibility pages disagree on whether a new package is private, so making the packages public is listed as an owner step either way. Action majors on 2026-12-11: checkout v7, login v4, setup-buildx v4, build-push v7.

## Dead ends

- Running `wrangler secret bulk --help` without stdin hangs, because it waits on stdin. Use `</dev/null`.
- `timeout` doesn't exist on this macOS. Use projects/web/tools/bounded.sh.
- Streaming a GHCR blob body straight into the upload PUT failed intermittently under load (see decision 3).

## What only a real deploy can prove

The list is kept in docs/SELFHOST.md, "What only a real deploy can prove". In short:
- wrangler's real error codes for "doesn't exist";
- the token permissions;
- GHCR anonymous pulls and Cloudflare's registry accepting the copy;
- the images and workflow themselves (never run);
- `--secrets-file` on a first deploy;
- the custom domain coming up;
- container startup;
- rollback and PITR;
- real sign-in providers.

## Log

- 2026-12-11: agreed interfaces with sh-signin (config names, claim), plat-d1 (D1 template shape, no wrangler migrations, MIGRATORS) and sh-durability (migrate route, rollback, BACKUP.md). On branch githost `selfhost/setup` 0f916eed: the command, the dry run, tests/selfhost (7 checks green), images.yml, SELFHOST.md, DEPLOY.md, the 404 and SETUP_TOKEN routes. Gate running.
- 2026-12-11, later:
  - lead's three SELFHOST.md fixes: main until releases are tagged, expand-then-contract stated as it is, and the runner claim restored once 94e1da76 made it true;
  - no dead links (SIGNIN.md and BACKUP.md arrive with their own landings, which add the links);
  - CHANGELOG.md, with pre-1.0 versions and a minor bump for operator action (lead tags releases);
  - rebased onto 94e1da76 (sh-durability's migrations and upgrade suite): 2adff4b9.
  
  The gate has never got past the load wait (load 130-500 for hours). Lead's order: harden-2, then plat-d1's reds, then this. Disk cleanup freed 0.5 GB (2.2 → 1.7 GB). Builds now use CARGO_TARGET_DIR=cache/target-sh-setup.
- Dead end: on this machine the sandbox hides earlier processes from `ps`/`pgrep`, so a backgrounded gate can't be sent TERM by pid from a later command. I stopped the two queued gates with TaskStop only while they were still in the load wait, before they had started any children. Next time, start the gate so its own command can be TERMed (bounded.sh with a deadline).
- 2026-12-11, evening (sh-setup):
  - The setup route moved to `POST /-/setup/migrate`, so it no longer carves into `/internal`. The token expires after 30 minutes and wrong tokens get 404 (managed-harden). It calls plat-d1's `mirrorSync` until `pending` is 0, and setup turns D1 read replication on. `--rotate NAME` was added.
  - gate6 on 72b37e74 (1655 s): every suite green except unit, which had 2 × 5 s timeouts in ci-queue-budget and search-walk while load was ~240. Both files pass on their own (28 s). Three platform restarts killed gate4, gate5 and one battery run. Each time the server vanished mid-test ("Couldn't connect"), which is not a real failure.
  - Rebased onto eddb29bc: 56b7a902 (index.ts was the only overlap and merged cleanly). tsc, setup.test.ts and battery are green.
  - Lock: plat-d1's #144 (c) holds it, then design's land-2 is exclusive. I land after both, with a small recheck (land-2 is web-only).
  - Held, pending harden-7 on main: the real-deploy check for the runner's container mode (one-step workflow `id -u; cat /proc/1/environ; ls /data`; uid ≥ 20000; cat and ls fail; the job log's "Sandbox:" line). `GITHOST_RUNNER_ISOLATION` isn't on main yet, so documenting it now would describe a mode main doesn't have.
- 2026-12-12, ~01:45Z (sh-setup): **landed on githost main as ad804e4e**. It contains selfhost/setup plus the staging follow-up (branch selfhost/staging):
  - SELFHOST.md has "First real deploy: a staging instance": `--config githost.staging.jsonc --host staging.githost.ai --prefix githost-staging --acceptance`, with rateLimitNamespace 1002, plus the checks.
  - SELFHOST.md has "The API token" table. Sources, read 2026-12-11: Cloudflare's permissions list (modified 2026-11-26) and the Workers roles page (2026-11-25), which say custom domains need Zone Workers Routes write. Neither settles DNS Edit or Zone Read, so both are in as "may be needed". Neither documents a minimum for containers.
  - Images decision (lead approved): private GHCR plus a classic read:packages token in GITHOST_GHCR_TOKEN, sent only to the token endpoint. Rejected: images.yml pushing into the account's CF registry, which would need a CF token in GitHub, would tie CI to one account, and would add more secrets.
  - Bug found and fixed: a dry run saved its pretend accountId into the config, so the real run after it would have stopped.
  - tests/battery has BATTERY_URL (44/44 against a local host by URL).
  - wrangler's whoami uses /accounts, with /memberships optional (read from wrangler 4.171's cli.js), so the User rows in the table are optional.
  - Next: watch images.yml's first run on the GitHub mirror (the Dockerfiles have never been built). harden-7's container-mode check is already in the staging section.
- 2026-12-12 (sh-setup): **version record and required stops landed, cc8e1c2a.**
  - The record lives in the instance's R2 bucket at `selfhost/deployed.json`, written with `wrangler r2 object put --remote` after deploy and migrate succeed, and read with `r2 object get --remote --pipe` before anything is built.
  - Alternatives rejected:
    - A Worker var: reading the old value back means parsing `wrangler versions view`, whose format I haven't verified.
    - The setup route or an HTTP endpoint: needs the domain to be up, plus gateway code, and older deploys don't have it.
  - Stops are placed by git ancestry (`merge-base --is-ancestor`), so untagged commits work. A stop tag missing locally is skipped with a note.
  - An existing instance with no record is refused only when crossing a stop; `--deployed <tag>` overrides.
  - Tests use GITHOST_SELFHOST_STOPS (dry run only), set to HEAD~1 of this checkout.
  - Asked the lead to tag v0.1.0 at or after cc8e1c2a.
- 2026-12-12 (sh-setup): **selfhost/down landed, b577d0b2.**
  - Stops are {stop, contract}. Going down from the contract (v0.2.0) or later to before it is refused, and the message says to restore from a point in time. Until the contract is tagged in the checkout, anything past the stop counts.
  - `--prune`: unused = what the instance used before (the record's resources, or for older records the production template at the recorded commit) minus the current template, plus what was carried forward. It is never matched by prefix.
  - Found by the suite: a first deploy whose sync stopped early left no record, so its rerun was refused as "unrecorded, past v0.1.0". The record is now written right after the deploy.
  - Earlier: 2dce75d2 (the sync stops cleanly when SETUP_TOKEN runs out); cc8e1c2a (version record and required stops).

## Reserved logins (selfhost-lead, 2026-12-13)

Landed on githost main as 23869a69. Before it deploys over an instance, `pnpm selfhost` runs one query on the accounts read copy (DB_ACCOUNTS) for accounts whose login is in the checkout's reserved list (apps/gateway/src/accounts/names.ts). If any exist, it names each one and refuses; `--accept-reserved` deploys anyway. Why: docs makes `docs` a reserved login for `/docs`, and githost treats a reserved login as no account's (`validLogin`: 404 in the browser, the API and git, and no sign-in). githost has no account rename or delete, so a refusal with no way through would leave the instance unable to upgrade. Instead the message says what the account loses and how to move its work first. The dry-run stand-in answers `d1 execute` from seeded `accounts` rows. The test uses `mcp`, a login reserved after accounts could already take it. docs/SELFHOST.md, "Logins a release reserves", which moves to docs/selfhost/upgrading.md with docs' reorganization.
