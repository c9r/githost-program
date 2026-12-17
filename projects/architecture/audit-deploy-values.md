# Audit: deployment-specific values committed in githost (architect, 2026-12-14)

Lead asked for this after the OAuth client IDs got past the owner's rule. The rule: nothing a deploy
reads may hold one deployment's values. Docs may name a placeholder.

**What was read:** githost main `9df9c8688`, and the split's configs on githost project/platform.
Everything listed below was read in full, not grepped:
- the wrangler configs;
- scripts/selfhost.ts and scripts/selfhost/*;
- scripts/serve.ts and wrangler-nowatch.ts;
- the seed scripts (demo, ci, runners, lists, tests/upgrade);
- deploy-dry-run.ts;
- docs/selfhost/*;
- .github/workflows/*;
- the Dockerfiles, the wrangler patch and package.json;
- the web sign-in settings page.

Two reader agents read the seeds, docs, CI and scripts, and I checked every finding that reaches a
deploy against the code myself.

**Clean:** no Cloudflare account, zone, D1 or KV ID, no API key, token, Stripe, VAPID or price ID,
and no email or IP of a real deployment is committed. No file that `pnpm selfhost` writes is tracked:
`githost.config.jsonc`, `githost.*.jsonc`, the rendered `wrangler.selfhost*.jsonc` and
`dist/…/wrangler.selfhost*.json` are all ignored, and the secrets file is a temporary 0600 file that
is deleted afterwards. There is no dogfood script on main.

## Read by a deploy or a running instance: fix

1. **`ghcr.io/c9r` as the default image source** (`scripts/selfhost/config.ts:37`).
   - It doesn't stay a default: `selfhost.ts:240,352` merges DEFAULTS into the settings and saves
     them, so every operator's `githost.config.jsonc` now holds `"source": "ghcr.io/c9r"`.
   - Changing the default won't reach instances that have already run. selfhost should stop saving
     defaults, and should not override a saved `source` silently.
   - This needs the owner's decision: is a fixed upstream publisher acceptable at all (as a
     README's repository link is), or must the image source be a required setting? Until it's
     decided, at least the person's handle shouldn't be what gets written into operators' files.
2. **The GHCR login defaults to the source path's owner:** `GITHOST_GHCR_USER ??
   sourcePath.split("/")[0]` (`selfhost.ts:683`). An operator who sets only `GITHOST_GHCR_TOKEN`
   authenticates as `c9r`. Make the user required whenever a token is given.
3. **`SOURCE_REPO = "https://github.com/c9r/githost"`** (`apps/web/src/lib/docs/sections.ts:60`,
   used in `docs/pages.ts:134` and `docs/[...slug].astro:100,102`). Every self-hosted instance's
   docs link "source" and "Suggest a change" to this one repository, and no setting overrides it.
   Make it an instance var with no default; with no value, the links don't show.
4. **Rate-limit namespace IDs are fixed in the split** (project/platform `config/resources.ts`:
   `ANON_LIMITER` `1001`, `CREDENTIAL_LIMITER` `1002`).
   - Namespace IDs are unique per account, so two instances in one account share counters.
   - Worse, docs/selfhost/index.md:254 tells a staging instance to use `"rateLimitNamespace":
     "1002"`, which is production's credential limiter in the split.
   - main's render overrides only one namespace. The instance file should carry both, chosen per
     instance by selfhost.
5. **OAuth client IDs:** the case already being fixed. The `AUTH_*_CLIENT_ID` vars come from
   `render.ts` `signinVars` and the `Instance.vars` comment in the split's
   `scripts/selfhost/instance.ts`. The split's auth secrets are still named
   `AUTH_GITHUB_CLIENT_SECRET` and so on, where VizMode's naming is `GITHUB_CLIENT_ID`/`_SECRET`
   (system-design.md).

## Docs and fixtures: fix the text

6. **docs/selfhost/index.md:240–322, the staging recipe.** It uses `githost.ai`/`staging.githost.ai`
   in copy-ready commands (`--host staging.githost.ai`, `HOST=…`, `dig … githost.ai`) and writes
   namespace `1002` into a config the deploy reads. Use `example.com`, and let selfhost choose the
   namespaces (#4).
7. **docs/selfhost/index.md:54,147,177 and deploy.md:221** repeat `github.com/c9r/githost` and
   `ghcr.io/c9r/…`. Follow #1's decision.
8. **deploy.md:135,155,157 present githost.ai's plans and idle settings as reference.** Label them as
   one operator's example, or make them generic. `apps/gateway/src/plans/plans-config.ts:5` names
   them in a comment only.
9. **scripts/seed-demo.ts:322,885 use `https://agents.ines.dev/…`** in commit trailers. `.dev` is
   registrable, so use `*.example` like the rest of the seed.
10. **The rest is fine, listed so it can be checked:**
    - README.md:104–112 links to the program's repositories, which is a README's job;
    - gate.yml's `runs-on: githost` label names no host or credential;
    - wrangler-nowatch.ts and wrangler.jsonc refer to program paths in comments.

## Where the docs and selfhost disagree (found on the way)

11. **The second instance's config overwrites the first's.** The rendered config's name ignores
    `--config` (`selfhost.ts:760`), so staging and production both write
    `apps/gateway/wrangler.selfhost.jsonc`. Then the docs' `wrangler secret put … -c
    wrangler.selfhost.jsonc` (index.md:171, deploy.md:258) reaches whichever instance ran last. Name
    the rendered file by instance.
12. **index.md:121 says secrets are "never stored on your machine".** They are, in a 0600 temporary
    file for the length of the deploy (`selfhost.ts:872`). Say so.
13. **deploy.md:53 and :212 list the generated files** without `wrangler.selfhost-first.jsonc`.
14. **deploy.md:137 says `pnpm setup`**, which doesn't exist. The command is `pnpm selfhost`.
15. **The split's local origin doesn't match the dev OAuth clients.** Every Worker's local
    `PUBLIC_ORIGIN` is `http://127.0.0.1:8787` (project/platform `apps/*/resources.ts`), but the
    owner's dev clients are registered for `http://localhost:7800`. Unless serve overrides the origin
    to that exact host and port, a local sign-in sends a redirect URI the provider refuses. The serve
    should take one origin, `http://localhost:7800`, and every Worker's local var should follow it.
