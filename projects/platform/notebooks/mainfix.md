# mainfix: production-safety fixes to the gateway on githost main

plat-mainfix, 2026-12-14. Brief from platform-lead: githost.ai deploys from `main`, which runs the
gateway, so each fix lands on main by itself. plat-actors handles the webhook SSRF switch and the
silent queue skips.

## 1. A missing AnonLimiter fails closed (branch proposal/plat-mainfix/1)

**Before.** Five sites skipped the anonymous per-address limit whenever `env.AnonLimiter` was
undefined:
- authorize.ts `limitIp`: anonymous API callers;
- index.ts `anonymousPageView`: signed-out page views;
- oauth.ts `withinLimit`: authorize and token;
- signin/api.ts `signInInfo`: `/api/instance`;
- signin/flow.ts `allowed`: sign-in and sign-up.

**Now.** They all go through one helper, `auth/client.ts withinAnonLimit(env, key)`:
- **No binding:** it refuses (returns false).
- **Limiter call fails:** it lets the request through. That's unchanged and deliberate, so that
  a limiter outage doesn't take the host down.

`Env.AnonLimiter` is now required. The helper's parameter type still admits an unbound limiter,
because a deploy whose config drops the binding still runs. That type also lets the unit test
(test/anon-limit.test.ts) pass `{}` without a cast.

**Bindings.** Every config already binds the limiter: `resources.ts` → `cloudflare.config.ts`,
used by serve, the tests and production. selfhost's `render.ts` binds it too. Nothing else
needed binding.

**Also changed:** `/api/instance` now keys IPv6 callers by their /64 (`clientKey`), like the API
limit it shares the `ip:` key with. Before, it used the raw address.

**Left as is:** the no-IP exemptions. A request without CF-Connecting-IP is the web UI's own call
through its binding.

## 2. Hooks have one mode (branch proposal/plat-mainfix/2)

**Removed.** The gateway's HOOKS_OFF path is gone:
- push.ts no longer skips registered hooks or refuses a new register.ts;
- pushed.ts no longer marks reactions skipped;
- callLoader's unbound check is gone.

`Env.HookLoader` is now required, and `cloudflare.config.ts` binds it unconditionally.

**Same as plat-md's change on project/platform**, cut down to what exists on main (there's no
apps/hooks or config/ there):
- scripts/selfhost drops the `hooks` config field, its check and the instance's flag;
- tests/selfhost drops the default assertion and the `{hooks:false}` instance;
- docs/selfhost (deploy.md section, index.md table row) and docs/using/hooks.md drop the off
  switch.

**Coordination.** selfhost-lead handed over the selfhost files. sh-cfdeploy is editing
scripts/selfhost.ts and tests/selfhost/run.ts in parallel, so whoever lands second rebases. Both
of us keep to our own hunks.

**If HookLoader is unbound at runtime:** `loader.get` throws inside callLoader. Its callers
already handle a throw as "threw" or a refusal, so it fails closed.
