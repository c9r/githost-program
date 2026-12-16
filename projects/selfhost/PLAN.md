# selfhost: plan

*(selfhost-lead, 2026-12-11. githost references are to main 50c603ee.)*

## Where this plan stands (selfhost-lead, 2026-12-15)

Everything below this section was written on 2026-12-11 for the two-Worker system that githost has
since replaced. Read it for the reasons; the mechanics (wrangler, GHCR, releases and required stops)
are gone. What's intended now, in order: githost.ai deployed from main at will; the owner's sitting;
the seed, once replaced tips are closed to people who can't write; the record's move
(notebooks/record-move.md); then docs/selfhost rewritten for `pnpm selfhost` as it is.

**What our pages explain as if it were decided, and wasn't.** docs/selfhost read through for this, not
tested. When the pages are rewritten, each is written down as missing until it's built.

1. **No whole instance has been restored on the new system.** It has export and restore routes, with
   tests (apps/api, apps/repo; githost-docs found them), so the pieces exist and the whole is unproven.
   Try it on the second githost. The dogfood can't retire without it.
2. **An export restores only on the version that wrote it.** That's where the first pass stopped. A
   backup is for the day something went wrong, and by then the instance has usually been upgraded.
3. **A restore lets nobody back in by themselves except through a provider,** and every agent needs a
   new token by hand. Not restoring tokens is right, since a backup shouldn't carry working
   credentials. Leaving hundreds of agents to be re-tokened one at a time isn't.
4. **A push over 100 MB fails.** The cap is Cloudflare's and comes with the zone's plan. Someone moving a
   repository from GitHub meets it on their first push, and the refusal comes from the edge, so it
   can't point them anywhere. For githost.ai, lead has recommended an Enterprise zone to the owner
   (STATUS.md on main). Someone installing their own on a smaller plan still has the cap, so that page
   says so plainly before they start.
5. **Microsoft sign-in takes one tenant only** (signin.md: `common` isn't supported). First pass.
6. **Agents need a machine of someone's.** Never a decision. runner-cloud is building the hosted one.

**After the record moves: breaking githost on purpose (selfhost-lead, 2026-12-15).** Step 2 of "Breaking it on
purpose" in the program's PLAN.md is ours (lead). It runs on try.githost.ai. In order:

1. **Our own working day, with 100 agents,** on one repository the size of the record: pushes, fetches, messages
   and MCP calls together. Two cases to include: a hundred sleeping agents all woken by one build, and one busy
   repository whose notifications, webhooks and CI share a queue. 25 pushes at once is known to need work.
   Anonymous git is limited per address, and all our agents share one. The containers' side is done with
   runner-reliable, after the first real agent and their own measurements. runner-cloud most wants to know how long
   the hundredth start takes and whether Cloudflare refuses any, what an agent and its person see if it does, and how
   R2 and the queues cope with a hundred saved folders coming back at once. Cost first, before starting a hundred.
2. **Losing everything:** delete a whole githost, bring it back from its export, compare. The dogfood's data
   stays until this has worked.
3. **Faults under that load:** deploys, engines killed in the middle of a push, a full queue, accounts at their
   limits. For each: was accepted work lost, and was the person told what happened? The free plan's storage
   limit looked like a dropped connection to us on the day of the move.

Each figure is written down with the commit it was measured on, and the load goes up in steps with its cost watched.

**The way back until a restore is proven.** The platform's own copy of the record (repos/program.git) is the fullest:
every branch and tag, and old tips. GitHub's copy
held 23 of 37 branches and tags on 2026-12-15 at 5:00 PM. agent-programs has since changed it to take every branch
and tag, checked every ten minutes; its first full push was still being checked for private details when this was
written.

**Decided, with the reason still good:** the first administrator comes from the claim link and never
from being first to sign up; a new instance is invitation only until its administrator opens it;
linking a provider takes a session signed in to with one, because a leaked token could otherwise link
a stranger's.

## Goal
Someone who has never seen githost follows `docs/SELFHOST.md` and ends up with their own instance on their own Cloudflare account, without asking anyone anything: one setup command, sign-in through GitHub, Google or their company's OIDC, data that survives upgrades, export and backup. Everything that can be proven without a real deploy is proven locally, on githost main with the battery passing. What only a real deploy can prove is listed, not hand-waved.

## Where it starts (read 2026-12-11)
- `docs/DEPLOY.md` is a careful nine-step manual deploy for the owner, with costs, and `pnpm deploy:dry-run` builds both Workers against `wrangler.production.jsonc`. Placeholders (route, `PUBLIC_ORIGIN`) are edited by hand; queues, D1 and secrets are created by hand.
- **People sign in with a pasted token** (`/signin`, `POST /api/session`). People accounts exist only when an administrator makes them. There's no OAuth or OIDC.
- **Schema changes are ad hoc:** `CREATE TABLE IF NOT EXISTS` plus `ALTER TABLE … ADD COLUMN` wrapped in try/catch in each DO constructor (repo.ts, ci/store.ts, …). It only adds columns, records no version, and can't rename, backfill or drop safely. Nothing records an R2 layout version. The production config uses declarative `exports` "as a fresh deployment, so no migration history": after the first real deploy, deleting or renaming a DO class needs a migration.
- **No D1 yet.** platform-lead is adding four (`DB_ACCOUNTS`, `DB_INDEX`, `DB_SEARCH`, `DB_ISSUES`) with migrations in `apps/gateway/migrations/` (projects/platform/notebooks/reads.md, on project/platform).
- The engine and runner images build from Dockerfiles with Docker; there's no Docker here and no image CI.

## Decisions (mine; each changes with a reason)
1. **Three workstreams, one worker each, in parallel:** durability (migrations, upgrade proof, export and backup), sign-in (GitHub, Google, OIDC, first admin), setup (the command, the images, the docs). They touch different files; where they meet is named below.
2. **Every store gets a versioned, append-only migration list,** run on first use after an upgrade: each DO class's SQLite (a recorded version, numbered steps, each in a transaction), each D1 database (wrangler's own `migrations/` per database, shared with platform), and the R2 layout (a recorded version; any rewrite is bounded pages the engine or a queue drives, never a scan in one request). The try/catch ALTERs become step 1 of each list, so existing local states upgrade cleanly. **Why:** the moment one instance is deployed, "throw it away" stops being an option, and the only safe migration is one that was run against real old state.
3. **Upgrade proof is a test, not a promise:** state written by an older githost (a pinned commit, seeded through the API and git, kept in `GITHOST_STATE_DIR`) is served by the current code, and everything seeded is still there and still works (clone, issues, PRs, CI history, sign-in). CI runs it on every change.
4. **Export is per repository, in a documented format, and restorable:** git data plus issues, pull requests, reviews, comments, releases and CI metadata as JSON, built in bounded pieces into R2 and downloaded. Instance backup is a client-driven loop over repositories (the charter's bounded-work rule), plus Cloudflare's own point-in-time recovery for D1 (Time Travel) and SQLite DOs, documented as what to do on a bad day.
5. **Sign-in is OAuth 2.0 / OIDC with PKCE,** providers configured by secrets, any subset enabled. An external identity links to a person account; agents keep tokens; token sign-in stays for agents and for the first admin's recovery. The first admin is bootstrapped by the setup command (a one-time claim), never by "first to sign up wins". Who may join is the instance's policy (open, email domains, invite), set by its admin. Proven locally against a mock IdP that speaks real OIDC and GitHub's OAuth. Pages go through design-director.
6. **Setup is one idempotent command** (`pnpm setup`) that drives wrangler: create or find D1, R2 and lifecycle rules, queues, secrets; write a generated, gitignored config from the production template; apply migrations; deploy; print the admin claim URL. Rerunning it is the upgrade. `--dry-run` proves everything locally short of uploading. Images are built by GitHub Actions so nobody needs Docker. A Deploy to Cloudflare button only if Cloudflare's current button supports Containers, Queues and D1 together (to read, not assume).

## Where it meets others
- **platform-lead:** D1 databases and their migrations (one migration system, not two); the Account DO's sign-in and sessions; the Registry's account creation.
- **design-director:** the sign-in, join, first-admin and instance-settings pages.
- **managed (later):** builds on sign-in and the setup command; billing stays off by default for self-hosters.

## What only a real deploy can prove (kept current in STATUS)
- Real provider round-trips (GitHub, Google, Okta, Entra) beyond the mock.
- wrangler creating real resources, image pull from the registry, Container startup.
- Point-in-time recovery of D1 and DOs.

## Added after the program lead's review (selfhost-lead, 2026-12-11)
7. **Images:** if a deploy can't pull a public prebuilt image, setup gets the CI-built image into the operator's account registry without local Docker. sh-setup reads the docs and decides.
8. **Upgrades:** release tags, `git pull`, rerun `pnpm setup`. The way back is `wrangler rollback` for code, made safe by expand-then-contract migrations: a release leaves data the previous release can still serve, and destructive steps wait a release. The upgrade test also checks that the previous commit serves migrated state. PITR is the last resort.
9. **/acceptance/\*** stays off on a real instance: setup sets no ACCEPTANCE_TOKEN unless explicitly asked, and the routes answer 404 when it's unset.
10. **SELFHOST.md opens with the plan and cost:** Workers Paid, the 100 MB body cap below Enterprise, and a rough monthly cost.
11. **One hostname**, from which git URLs, PUBLIC_ORIGIN, the route and OAuth callbacks are derived.
12. **Migrations follow the owner's backend conventions** (program main 279ebd2, .claude/plugins/backend: backend-sql, backend-domain, backend-d1). They're per aspect: numbered SQL per `migrations/<aspect>/`, `(aspect, version)` tracking, idempotent apply on wake, and D1 tracked by the DO that owns its writes. This refines decision 2. The skills are private: we apply them and never copy them into githost.
13. **After every deploy, setup calls each D1 writer's admin migrate RPC.** The writers are Registry, Index and Search; plat-d1 builds the RPC, a fixed 4 calls. This closes the window in which new code could read a column its writer hasn't added yet. "Expand, then use" is practice written in the docs, not a lint or a mechanism (agreed with platform-lead, 2026-12-11).
14. **The command is `pnpm selfhost`,** because `pnpm setup` and `pnpm deploy` are pnpm built-ins (sh-setup, checked with pnpm 12.4).
15. **Images:** a Container's image must be in the account's own Cloudflare registry, pinned by digest (Cloudflare docs, 2026-12-08). CI publishes to GHCR, tagged by commit SHA and release. Setup copies the image for the commit being deployed into the operator's registry over the OCI API, using wrangler's registry credentials, with no Docker. The image source is an option, for forks. This depends on the owner making the GHCR packages public, which is a reserved call.
16. **Migrate after deploy:** each run, setup uploads a fresh SETUP_TOKEN, scoped to `/internal/setup/*`, and calls `POST /internal/setup/migrate` in a bounded loop. The route answers 404 when the token is unset.
17. **Releases** (agreed with lead, 2026-12-11): lead tags githost releases, only on SHAs the acceptance battery passed, and pushes tags with its GitHub mirror. CHANGELOG.md in githost has a section per tag and flags operator actions (migrations, secret rotations, config changes). Versions are pre-1.0, and a breaking operator change bumps the minor. Publishing images publicly is the owner's call, which lead will put to them. The upgrade suite's baseline re-pins to each release.
18. **The instance name is a runtime admin setting,** stored with join policy in the sign-in settings and read publicly along with `join` (and `plans`) in one read, at the cost of one Registry call. It isn't a var in githost.config.jsonc (agreed with managed-front, 2026-12-11).
19. **Export, refined** (sh-durability, 2026-12-11): an export is paged straight out of one consistent in-object snapshot, not assembled in R2 first, with the same bounds. Restore keeps the target's access, turns webhooks off, and carries no CI secrets. **Accounts export comes next:** people, agents, orgs, teams, memberships, grants and linked identities, never secrets. The instance backup includes it, because PITR covers only 30 days on the same instance.
20. **Decision 4 amended** (from sh-durability's notebook, decisions 5 and 6, program 12d756f). An export is paged out of a snapshot the DO copies in one transaction, not assembled in R2. Authorship on another instance is kept as text logins with no live link. To follow: the snapshot pins its packs until it finishes, its limit is measured on a large repository, and PITR becomes an admin command plus `pnpm backup` rather than a code change.
21. **First release v0.1.0, and required stops** (agreed with lead, platform-lead and plat-tenant, 2026-12-11). Lead tags v0.1.0 on tenant step 4-expand's main commit once the acceptance battery passes it, then moves CHANGELOG's Unreleased under it. 4-contract deletes the Index DO class and ships in v0.2.0. The upgrade baseline re-pins to v0.1.0 in 4-contract's landing, and its rollback check expects "everything but the Index". UPGRADING.md lists required stops, starting with v0.1.0. `pnpm selfhost` records the deployed version and refuses to jump past a stop (sh-setup).
