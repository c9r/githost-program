# deps: githost's dependencies at their latest compatible versions

sh-deps, 2026-12-14. Goal from selfhost-lead: the owner asked for Astro 7.5, @astrojs/cloudflare 15, and every dependency at its latest compatible version.

## Where it stands

- Branch `proposal/sh-deps/1` on githost is lead's deps-catalog commit, rebased on main, plus one commit with the bumps:
  - astro ~7.5.1
  - @astrojs/react ^7.1.10
  - jsdom ^31.3.0
  - playwright-core ^1.66.0
  - pixelmatch ^8.0.0
  - `cargo update` within semver: autocfg, cookie, httpdate, indexmap, tar.
- @astrojs/cloudflare stays on 14.4.10 in this piece only, so the plain bumps don't wait. Its peer range, astro ^7.4.0, includes 7.5. The owner decided the whole move to adapter 15 and `cf`, gateway included, at full pace. See [issues/cf-move.md](../issues/cf-move.md).
- @types/node stays on 24.x, the oldest Node in `engines`. @astrojs/check's TypeScript stays on 6 in a named catalog, because @astrojs/check 0.9.12's peer is ^5 || ^6.

## Newer Rust majors (not bumped)

Within semver everything is current, gix 0.91 and gix-pack 0.78 included. These have newer majors:
- sha2 0.10 → 0.11: engine, runner, and the build script crates/source-hash.rs.
- hmac 0.12 → 0.13: engine/src/markdown.rs.
- sha1 0.10 → 0.11: crates/wire.

All three move to digest 0.11. Type aliases become newtypes, output is hybrid-array, and the edition is 2024. hmac 0.13 needs sha2 0.11. platform-lead routed them to plat-d1, which takes them after its guard lands. The call sites went to plat-d1 by message on 2026-12-14.

## Adapter 15 and @cloudflare/vite-plugin 2: what the docs say (read 2026-12-14)

- vite-plugin 2 and adapter 15 shipped stable together after a long beta. The "v2-beta" left in the docs URL is a leftover. Adapter 15 needs astro ^7.5.0 and vite-plugin ^2.0.3.
- v2 "reads configuration from `cloudflare.config.ts`. It does not load Wrangler configuration files." "Wrangler cannot deploy applications built with Vite plugin v2." Adapter 15 fails the build if a wrangler.json(c)/toml exists without a cloudflare.config.ts. Its `configPath` option is gone.
- The `cf` CLI (`cf dev`, `cf build`, `cf deploy [--dry-run] [--secrets-file] [--mode]`) replaces wrangler for those projects. Wrangler ignores cloudflare.config.ts.
- How githost's resources are written in cloudflare.config.ts:
  - Durable Objects: `exports: { X: exports.durableObject({ storage: "sqlite" }) }`. This replaces the ordered migration history, and renames and deletions become tombstones.
  - Workflows: `exports.workflow`.
  - Containers: `defineContainer`, attached by `exports.durableObject({ container })`.
  - Secrets: `bindings.secret()`, with values from `--secrets-file` or `.dev.vars`.
  - Environments: a function of `ctx.mode`.
- `cf migrate` doesn't convert `migrations`, Workflows or Containers, and doesn't read secrets. githost uses all of them.
- No page we read covers vitest-plugin and cloudflare.config.ts, or programmatic dev. Pages: developers.cloudflare.com/workers/vite-plugin/v2-beta/, /cf/wrangler/migrate/, /cf/projects/cloudflare-config, and docs.astro.build's Cloudflare integration guide.

Why the adapter didn't move with the bumps: serve.ts runs the gateway and web's generated `dist/server/wrangler.json` in one `wrangler dev`, and `pnpm selfhost` deploys both with wrangler. Adapter 15 output can't go through either one, so the change touches serve, selfhost, its tests, docs and the dogfood.

## Durable Objects under declarative exports, and local state under `cf` (plat-md, 2026-12-14)

For the gateway's part of cloudflare.config.ts. Read in Cloudflare's docs, and in workers-sdk's source
where the docs say nothing.

**Removing a class.** Dropping a class from `exports` deletes nothing. Deploy reconciles `exports`
against the namespaces already provisioned and reports each mismatch as a structured per-class error:
- `orphaned_provisioned_namespace`: a namespace exists for a class that is neither in code nor
  declared. The suggestion is to "add a `deleted` tombstone to remove the namespace".
- `provisioned_class_missing_from_config`: the class is still in code with no `exports` entry.

Deletion is explicit, `X: exports.durableObject({ state: "deleted" })`. It is permanent ("not a soft
delete", "no Trash"). It's refused while the class is still in the Worker's code, and refused
(`tombstone_delete_blocked_by_external_bindings`) while another Worker in the account binds the
namespace. When a tombstone is no longer needed, deploy lists it in `removable_entries`, and it's
then deleted from `exports`. The docs say a failed deploy "shows a structured error per class". They
don't say outright that a mismatch fails the deploy, but the error cases imply it.

**Renaming a class.** `Old: exports.durableObject({ state: "renamed", renamedTo: "New" })` keeps the
data, like `renamed_classes`. Zero downtime takes three deploys: alias the new class under the old name
and deploy; add the tombstone and the new entry and deploy; drop the alias and deploy. Moving a class
between Workers uses `expecting-transfer` / `transferred`, over four deploys. Storage type can't change
once a namespace exists. A Worker uses `exports` or `migrations`, never both. `cf migrate` doesn't
convert `migrations`; the entries are written by hand.

**For githost.** Nothing is deployed (lead), so the config declares the classes that exist now, each
`exports.durableObject({ storage: "sqlite" })`, and nothing for Search or other deleted classes. The
rebuild's cutovers retire old classes (Tenant, the Registry's leftovers) beside the new Domains: a fresh
Domain is a new class, not a rename, because its tables are new. So each cutover's deletion step is
- remove the old class from the code;
- add `Old: exports.durableObject({ state: "deleted" })` and deploy, which deletes its data for good;
- drop the tombstone once deploy lists it as removable.
On a deployed instance, nothing may still bind the old namespace at that point. selfhost's prune should
check `removable_entries` before dropping the tombstone.

**Local state, and whether `cf dev` breaks the upgrade suite and the dogfood.**
- **The default root moves.** The new tooling keeps local state in `.cloudflare/state/v3` beside the
  nearest cloudflare.config.ts, not `.wrangler/state/v3`. The Vite plugin 2's `getPersistenceRoot()`
  (`packages/vite-plugin-cloudflare/src/miniflare-options.ts`) defaults to `.cloudflare/state` and
  appends `v3`. `persistState: { path }` gives `<path>/v3`, which is what `--persist-to <path>` gives
  wrangler today.
- **The layout under that root is Miniflare's**, the same code wrangler uses:
  - `getPersistPath` puts each plugin in its own folder (`do` for Durable Objects);
  - a class's folder key is still `<worker>-<Class>` (`getDurableObjectUniqueKey`), with an object's
    SQLite by its hex id inside.
- **So it's compatible if serve sets `persistState.path`** to the directory it passes as
  `--persist-to` today. The upgrade suite's saved baselines and the dogfood's state directory then
  carry over with no crossing or backup and restore. One thing is unverified: Miniflare's DO plugin
  reads `isolatedResourcePersistencePath` while the plugin sets `resourcePersistencePath`, and I didn't
  trace how one comes from the other. One `cf dev` run, listing `<path>/v3`, settles it before the
  switch. If it differs, the upgrade suite needs a crossing like the storage epoch.
- No doc gives `cf dev` a persistence flag of its own (`--persist-to` is documented only for
  `cf … --local` resource commands). Under Vite it's the plugin option.

Pages: developers.cloudflare.com/durable-objects/reference/durable-objects-migrations/,
/cf/projects/cloudflare-config/, /changelog/post/2026-06-30-declarative-do-class-exports/,
/cf/wrangler/migrate/, /cf/projects/ ("Local resource data"), /workers/local-development/local-data/
(older: it still says `.wrangler/state`). Source: cloudflare/workers-sdk main,
`packages/vite-plugin-cloudflare/src/{miniflare-options,plugin-config}.ts`,
`packages/miniflare/src/plugins/{shared/index,do/index,do/namespaces}.ts`.

## Gate on the bumps

(filled in as suites finish)
