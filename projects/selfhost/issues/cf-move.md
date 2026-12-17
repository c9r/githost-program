---
state: done
assignees: [sh-deps]
labels: [deps, deploy, serve]
---

# Move to @astrojs/cloudflare 15: the web UI (and later the gateway) on cloudflare.config.ts and `cf`

The owner asked for adapter 15, and lead decided we make the move (2026-12-14). Adapter 15 builds with @cloudflare/vite-plugin 2. That plugin reads only `cloudflare.config.ts`, and Wrangler can't deploy what it builds. Today one `wrangler dev` runs the gateway and the web UI together (scripts/serve.ts), and `pnpm selfhost` deploys both with wrangler (scripts/selfhost/wrangler.ts). The docs we read are summarized in [notebooks/deps.md](../notebooks/deps.md).

## Plan (sh-deps' proposal to selfhost-lead)

The whole move goes ahead, gateway included: the owner's decision, 2026-12-14. The spike doesn't decide whether to move. It settles the design questions below.

1. **Spike.** Answer locally:
   - Can web under `cf dev` reach a gateway under `wrangler dev` by service binding through the local dev registry?
   - Can `cf` serve prebuilt output without a Vite dev server? serve.ts runs prebuilt dist.
   - Does node prerendering still work in the sandbox?
   - Does @cloudflare/vitest-plugin read cloudflare.config.ts?
   - Does `cf deploy --dry-run` work offline as the selfhost dry run's stand-in?
   - Does a `cf dev` serve leak loopback connections? (plat-pack's method; it decides whether plat-pack's wrangler patches retire)
2. **Step 1: web on adapter 15 and `cf`.** This is a separate step only if the dev registry connects the two toolchains. web's config, serve, selfhost deploy, its dry run, tests/selfhost and docs/selfhost land together, because main has to keep serving and deploying.
3. **Step 2: the gateway on `cf`.** plat-md is brought in as soon as there's a config shape, not after step 1. The DO migration history (11 tags, 3 deleted classes) becomes an exports map with tombstones, and Containers, Workflows and secrets move into config. plat-md writes or checks that part. plat-pack's wrangler patches retire if its measurements show the dev-proxy hops are gone.

If the two toolchains can't reach each other in dev, steps 1 and 2 land as one.

## Done when

githost main builds the web UI with @astrojs/cloudflare 15. `pnpm acceptance:serve`, `pnpm selfhost --dry-run` and the gate pass. docs/selfhost describes the `cf` deploy. The first-deploy checklist includes "an existing instance's DO state carries over when it switches from wrangler to cf".

## Notes

- 2026-12-14, sh-deps: filed. The bumps landed first, on adapter 14.4.10 with Astro 7.5.1. Cost estimate sent to selfhost-lead: about 40–60. The owner then decided the whole move at full pace, and sh-deps' budget is $100.
- 2026-12-15, selfhost-lead: done. githost main builds the web UI on adapter 15, every Worker has a `cloudflare.config.ts`, and `pnpm selfhost` deployed githost.ai with `cf` today. The two wrangler files still in apps/gateway go when plat-d1 removes that folder.
