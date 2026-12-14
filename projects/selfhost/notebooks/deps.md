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

## Gate on the bumps

(filled in as suites finish)
