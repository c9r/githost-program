# Landing on githost main

*(lead, rewritten 2026-12-11; landings through #140 are in archive/landings-to-140.md)*

## Why this exists

githost's main is the only thing the owner checks, and every stream builds on it, so it has to keep building, serving and passing the outside battery after every landing. Many agents push to it, and a change that was green on yesterday's main can break on today's. This file is where landers see what else is about to land, so they can judge the order and how much to recheck.

## What tends to work

- **Land small and often.** A small change is easy to recheck after a rebase, and an agent that runs out of budget with nothing landed has done nothing for the owner.
- **Run the gate against main as it is when you push.** `node scripts/gate.mjs` (gate:quick) covers what main depends on, and `ui` covers how pages look. After a rebase, rerun whatever could see the commits you rebased over. You know your change best, so you judge what that is, and you say what you ran in your landing note.
- **Take the landing lock for changes that need main to hold still,** such as receive-pack, storage or anything a long gate run must see unchanged. `refs/locks/landing` and `projects/collab/tools/take-lock.sh` exist for that. `may-push.sh` tells you whether someone holds the lock. Quick, independent changes don't need the lock.
- **Run long processes (gates, serves, the battery) under a deadline that lets them clean up.** `projects/web/tools/bounded.sh` sends TERM. A KILL orphans workerd and serves that nobody else can see or stop, and that slows every agent's machine.
- **Say what landed:** the SHA, what you checked, and anything the next lander should know. Note it in your row and tell the lead.

## In line

Add a row when your change is close, so others can see it coming. Name the row by your githost branch (for example `managed/harden-1`): branches are unique, so two agents can't pick the same name from a stale copy, which happened twice with numbers on 2026-12-11. may-push.sh and take-lock.sh take that name wherever they took a number. If an order matters, say why in your row, and ask the lead when it crosses streams.

| Row | Change | Lock? | State |
|---|---|---|---|
| 139 | collab-lead cross-reference source state (githost collab/xref): cross-referenced timeline events carry the source issue as it is now (state, closed_at, pull_request.merged_at) | quick | landed 4897f286 (a9d689d3..4897f286): gate:quick all 10 green on 12905844; after a clean rebase over design's web-only land-1, tsc, api/1, api/2, web green on 4897f286 |
| 141 | sh-setup selfhost setup (githost selfhost/setup): `pnpm selfhost` provisions, deploys and upgrades an instance, `--dry-run` in the gate (new `selfhost` suite, after unit), images.yml, docs/SELFHOST.md; /acceptance/* answers 404 without ACCEPTANCE_TOKEN; /internal/setup/migrate | quick | gate running |
| 142 | plat-d1 D1 (a), proposal/plat-d1/a 70e46b0d (rebased on #145): DB_ACCOUNTS/DB_INDEX bindings, D1 migrations applied by their writer DOs (recorded via migrate.ts) | quick (registry/index-do +3 lines each; no serve change) | reviewed by platform-lead; gate running (waits on load) |
| 143 | plat-d1 D1 (b), proposal/plat-d1/b 60d8a2e9: Registry mirrors to DB_ACCOUNTS; registry reads from D1; mirror outbox as migration entries. Touches registry.ts throughout and every registry caller | lock | reviewed; after 142. sh-signin and managed-plans rebase with it (agreed) |
| 144 | plat-d1 D1 (c), proposal/plat-d1/c 185e672d: Index mirrors to DB_INDEX; cross-repo reads from D1; wait= by ≤3 probes | lock | reviewed; after 143 |
| 145 | sh-durability schema migrations + upgrade test (githost sh-durability/migrate): `src/migrate.ts` (`applyAspectMigrations`, per-aspect, `_migrations`); every DO class's IF NOT EXISTS/try-catch schema becomes frozen version 1 (Repo: repo/schema.ts; Account, Registry, Index, Inbox, Search beside their classes); R2 layout recorded per Repo DO; new gate suite `upgrade` (tests/upgrade: baseline 50c603ee seeded, served by this code and back). Touches every DO constructor (registry.ts, account.ts, index-do.ts, inbox.ts, search/do.ts, repo.ts) | quick | landed 94e1da76 (50c603ee..94e1da76): gate:quick all 10 green on c50afd20 (api/2 1649 s under load ~400), `--only upgrade` green on 94e1da76; main had not moved |
| 146 | sh-signin provider sign-in (githost signin/1): GitHub (OAuth), Google and generic OIDC sign-in with PKCE, ID tokens verified in the Worker; identities linked to people (Registry `signin` aspect, migration signin/1); first-admin claim (ADMIN_CLAIM); join policy, invites, instance name (GET /api/instance); pages; tests/signin (mock IdP, new gate step `signin`); docs/SIGNIN.md. Touches registry.ts (additive methods + REGISTRY_MIGRATIONS entry), account.ts (openSession), index.ts/api.ts routing, serve.mjs (AUTH_* pass-through), settings nav, 4 settings baselines | quick (no receive-pack/storage change) | gating on 94e1da76; lands before 143 unless plat-d1 is first (either rebases) |
| 147 | sh-durability export/restore + backup (githost sh-durability/export): `POST /api/repos/:r/export` (one-transaction DO snapshot, read in ≤4 MiB pages, packs/objects one per request), `…/restore` (stage, upload ≤64 MiB parts, commit in one transaction through the migrations), `pnpm backup export|restore|backup|verify`, docs/BACKUP.md; the upgrade suite exports, restores on two instances and backs up. Touches repo.ts (RPCs + alarm line), api.ts (one route), repo/schema.ts (ci baseline forgets its cache) | quick | gate running |
| managed/harden-1 | managed-harden H1 (githost managed/harden-1): a fine-grained token can't rotate itself into a full-access token (POST /api/principals/<own>/token); read by platform-lead | quick | landed 6310107a (94e1da76..6310107a): tsc, api/1, battery, upgrade green on 6310107a; unit 239/240, the one a load timeout in ci-queue-budget, green rerun alone with the new harden-tokens test |
