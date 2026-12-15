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

## R2 leaks: the uploads' owners (plat-mainfix, 2026-12-15)

**Goal:** nothing githost writes to R2 outlives its use, on main and on project/platform.

**Fetch packs.** main has written none since plat-pack's /60. On project/platform, plat-pack's
/62 removes the engine's `tmp/<repo>/fetch-*.pack` write.

**Multipart uploads.** The Workers API can't list a bucket's open uploads, so whatever starts an
upload has to record it. Each repository has one owner:
- On the gateway, the Repo DO keeps an `r2_uploads` row per upload: engine packs through
  /internal/packs (the storage key is looked up in D1), imports and restores by parts, release
  assets, CI artifacts and caches. Completing or aborting an upload forgets its row. The
  "uploads" retention pass aborts rows past their deadline, 10 a turn. Releases also abort
  uploads that are taken over or deleted.
- In the split system (apps/engine), the only multipart site is EngineEgress. The repository's
  EngineDomain (same Worker) owns each upload until the egress token that started it expires;
  its new alarm runs the same sweep. Egress POST and DELETE now make 2 subrequests.
- Tests count what's left after a served, a failed and an abandoned upload (the Container dies
  mid-upload), plus a 13-upload sweep: gateway `test/r2-uploads.test.ts`, engine
  `test/egress-uploads.test.ts`.

**Lifecycle rules (the backstop).** `abort-multipart` (2 days, landed by selfhost), plus a new
`expire-ci` rule (`ci/`, 90 days), are named in docs/selfhost/deploy.md step 3. Retention is
already capped at 90 days (MAX_RETENTION_DAYS). One caveat: a CI cache entry older than 90 days
is deleted even if it's still in use, so the next restore misses.

**Proposals:** /15 (main), /16 (RepoSide's missing RefList import; root tsc only), and /17
(project/platform: the gateway owner cherry-picked, plus the engine's owner). Not run:
tests/selfhost, engine-domain.test (it needs cargo), serve:system's subrequest recording.

## Engine disk leftovers, and v0.10.6 (plat-mainfix, 2026-12-15)

**What leaked.** At 03:06, the dogfood's R2 held tmp/ fetch packs. They came from an engine
older than the streamed fetch (v0.10.3 and before); v0.10.4 and later write none. The engine's
disk was at 6.9 GB against 1.25 GB of live packs: 68 `*.idx.retired` among 77 packs.

**Why.** A retired pack's deletion waits in memory (`InUse.doomed`) for the requests that could
still see it, so an engine that restarts first leaves the pack behind for good.

**The fix (/18, main ffd8fdcc8).** The first time a process uses a repository, the engine, under
the in-use lock, deletes:
- `*.idx.retired` files and their packs;
- pack files no marker names, if they are an hour old or more.

It never deletes a name that a marker, or this process's doomed or unmarked lists, still hold. At
startup it also deletes `<data>/tmp` entries an hour old or more.

**v0.10.6** is release/v0.10.6-sweep (d3cbd7ca2): 2333758b1 plus /18 only.
- The multipart owner stays out: it needs a DO migration, and v0.10.x patch releases carry none.
- Aborting uploads by listing them isn't possible from a Worker, because the R2 binding can't
  list multipart uploads.

**Lesson.** Never run `cargo fmt` here: it reformats the whole crate.
