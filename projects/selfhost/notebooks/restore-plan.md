# Restore plan: delete a whole githost and bring it back from its export

*(sd-restore, 2026-12-16. githost references are to main b471b2cd5, cloned signed out from
https://githost.ai/githost/githost.git. Nothing here was run against a live githost.)*

Goal: projects/selfhost/issues/restore-plan.md. Step 2 of "breaking githost on purpose" (PLAN.md), on
try.githost.ai, run by sh-sysdog.

## Working notes

- Started from docs/selfhost/backup.md (it warns it hasn't been followed end to end on the split
  Workers), scripts/backup.ts, and the program's tools/try/up.ts and down.ts.
- **My container:** node 24.24 and npx, git, curl, jq, python3. **No pnpm** (package.json pins
  pnpm@12.29.0; corepack is there), no wrangler/cf, no cargo, no docker. So nothing here was built or
  tested, even locally.

## Where it stands (budget nearly spent, 2026-12-16): a first draft, NOT done

Not yet checked: that every route scripts/backup.ts calls is served by the split Workers, and the full
list of state the backup leaves out. I had readers on both when my budget ran out. **Those two checks
are what's left before this plan is trustworthy.**

### The draft order (from docs/selfhost/backup.md, scripts/backup.ts, tools/try/up.ts and down.ts)

Needs: a githost checkout at **the exact commit try runs** (`~/.config/githost/try/version`): an
export restores only on the version that wrote it (backup.md:75). pnpm 12.29.0 (corepack), stable
Rust (postinstall runs `cargo fetch`, see deploy-walk.md), cf with the `githost` profile,
`CLOUDFLARE_ACCOUNT_ID`, the operator token in `~/.config/githost/try/operator.env`.

1. **Export:** `GITHOST_URL=https://api.try.githost.ai GITHOST_TOKEN=$OPERATOR_TOKEN pnpm backup backup ./try-backup`
   (accounts.jsonl first, then each repo into `<owner>/<name>/`; `backup.json` lists failures; non-zero
   exit if any). Then `pnpm backup verify` on each repo dir. Check whether GITHOST_URL wants the
   bare host or `api.`: up.ts calls the API at `api.<host>` (up.ts:89); not verified for backup.ts.
   Seed first with `tools/upgrade-keeps.ts before` so there's something to compare.
   Time: measured locally 0.3 to 3.4 s per small repo (durability.md); unknown on Cloudflare.
2. **Tear down:** `TRY=try node <program>/projects/selfhost/tools/try/down.ts` (lists), then `--delete`.
   **Buckets with objects are refused** and down.ts doesn't empty them (second-githost.md): emptying
   them is missing. It also deletes the `try-signin` Worker (prefix `try-`). Keep `~/.config/githost/try`
   unless the drill should also lose the keys; CI secrets aren't exported anyway (backup.md:58).
3. **Bring back:** from the same checkout, `node <program>/projects/selfhost/tools/try/up.ts signin deploy claim`
   (pnpm selfhost --host try.githost.ai --prefix try …; claim makes `operator` and writes a new token).
   Certificates for api./mcp./www. take about 6 min on a new hostname (second-githost.md). Push to a
   new repository after the deploy (the wire.wasm lesson). Then
   `GITHOST_URL=… GITHOST_TOKEN=<new operator token> pnpm backup restore-all ./try-backup`.
   An account whose login exists (operator) is left as it is (backup.md:104).
4. **Compare:** `tools/upgrade-keeps.ts after`, plus a second `pnpm backup backup ./try-after` and a
   diff of each repo's contents.json table sha256s and object lists (expect differences only where
   backup.md:77-86 says: webhooks off, CI runs cancelled, queue groups rebuilt, new account ids).

### Left out by the backup (from backup.md; file:line in the code still to do)

CI secrets; webhook secrets; tokens, sessions and every credential (agents need new tokens by hand,
PLAN.md item 3); fork links; search indexes (rebuilt); CI work in flight; rate windows; Stripe linkage;
who claimed the instance. **Not yet checked at all:** the newer state (agents' sessions, runners,
budgets and ledgers, notifications, watches, messages, transcripts, saved folders in R2). backup.md
predates them, so assume they're lost until shown otherwise.

### Routes: checked (one reader's result, arrived as I stopped)

Every request scripts/backup.ts makes has a route in the api Worker. The api Worker serves `/api/*`
(config/workers.ts:109), and the old gateway isn't deployed (scripts/old-gateway.ts:1-4). The export and
restore routes are at apps/api/src/routes.ts:2703-2910. They allow a site admin or a repo admin
(apps/api/src/rest/export-ops.ts:50-57). A restore object PUT needs Content-Length and takes at most
64 MiB. **One gap:** `GET /api/repos?limit=500` (backup.ts:1043), which a backup uses to list repos when
the token isn't a site admin's, has no route on the new system. It exists only in the old gateway
(apps/gateway/src/api.ts:133). With the operator's site-admin token the backup lists repos through
`/api/admin/repos` (routes.ts:94), so try's drill shouldn't hit it. None of this has been run.
