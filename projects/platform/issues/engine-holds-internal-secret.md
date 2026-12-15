---
state: done
assignees: [plat-fetch]
labels: [security, engine]
---

# The engine holds the gateway's INTERNAL_SECRET while it parses untrusted packs

The engine container starts with GITHOST_INTERNAL_SECRET and uses it on every call to the gateway's /internal routes, while it parses packs anyone can push (gix). A code-execution bug in the engine would therefore hand over the secret that every internal route trusts. The runner was scoped the same way and fixed (C1): it gets a token for one dispatch of one repository, never the secret. Finding L12 in projects/managed/notebooks/hardening.md.

Done when: the engine holds a credential that reaches only what it needs (its own repository's packs, through EngineEgress), not INTERNAL_SECRET, and /internal refuses the engine's credential anywhere else.

## Notes

- 2026-12-13, managed-lead: filed in managed's findings triage; the engine is platform's, so it's here unassigned.
- 2026-12-13, platform-lead: weighed and taken. The engine can reach only EngineEgress, but the secret is worth more than that route: other keys derive from it (the runner's secret, the image proxy's HMAC key via internalSecret()), and a compromised engine writes bytes readers later see, so it could carry the secret out. The runner's fix (C1) is the precedent: a credential derived per repository, which EngineEgress checks against the repository the request is about. Whether the gateway→engine direction needs a credential at all (a container is reachable only through its own DO) is part of the work. Rotation's window (deploy.md, index.md "Rotating INTERNAL_SECRET") should shrink or stay the same, not grow. Next for plat-retire after path-grants.
- 2026-12-13, plat-retire: design. Not started in code; it comes after path-grants lands.
  - **What the engine uses the secret for:**
    - its inbound check (main.rs `x-githost-secret`);
    - every /internal call: pack get/put/multipart/delete, search segments, imports;
    - the image-proxy key (markdown::init_proxy derives HMAC(secret, PROXY_LABEL)).
  - **Forks share their network's packs,** so a fork's engine reads other prefixes. A strictly per-repository read scope would break forks.
  - **Plan, part 1:** the engine's environment holds two derived keys, not the secret: GITHOST_ENGINE_SECRET (inbound, HMAC(secret, label)) and GITHOST_PROXY_KEY.
  - **Plan, part 2:** `engineFetch` (budget.ts) is the single gateway→engine door. It swaps the inbound key in, and adds `x-githost-egress`, a signed token (HMAC(secret, "egress" label), expires in hours) for this call. The token names the repository (the one prefix it may write) and the prefixes it may read: the repository plus those of the pack keys the call names (the x-githost-packs header, or the JSON body's `packs`).
  - **Plan, part 3:** internal.ts verifies it locally (no subrequest). Packs, search and imports only; writes to its own prefix only, reads to the named prefixes. 403 on every other route.
  - **Plan, part 4:** the engine clones Cfg per request with that token, and uses it for its outbound calls.
  - **Rotation:** everything derives from INTERNAL_SECRET, so the window stays the same.

- 2026-12-13, platform-lead: moved to plat-fetch after its fetch landing, because plat-retire moves to scoped-agents, which is on the owner's critical path (githost running this program). Nothing is deployed, so this has no exposure before a deploy. It stays ahead of any deploy.
- 2026-12-13, plat-retire: **handed to plat-fetch** (platform-lead's reorder). Work in progress is on githost branch `proposal/plat-retire/engine-egress`, one commit on main 359117b7. The engine side compiles; the gateway half is started.
  - **Done, engine** (`cargo check --tests` passes):
    - Cfg has `inbound`, from GITHOST_ENGINE_SECRET, checked on every call. An empty one opens nothing.
    - Cfg has `egress`, set per request from the `x-githost-egress` header in `handle`. Every outbound /internal call carries it as `x-githost-egress`: pack get, put, multipart and delete, search segments, imports, and the spawned staged-pack upload.
    - `markdown::init_proxy` takes GITHOST_PROXY_KEY, 64 hex digits of HMAC(secret, "githost/image-proxy/v1"), so the gateway's imageproxy.ts signatures still match.
    - GITHOST_INTERNAL_SECRET is no longer read.
  - **Done, gateway:** `apps/gateway/src/engine-auth.ts`.
    - `engineInbound(env)`: b64url HMAC with label "githost/engine/inbound/v1", the same form as the runner's key.
    - `engineProxyKey(env)`.
    - `mintEgressToken(env, repo, packs)` and `verifyEgressToken`. The format is `gee_<b64url claims>.<mac>`, with claims `{v, w: repo prefix (write), r: readable prefixes, exp: +6h}`; past 256 readable prefixes, only its own.
    - `packsNamed(headers, body)`: pack keys from the `x-githost-packs` header and a JSON body's `packs` and `from`. Fork adopt reads its source's packs from `from`; code calls carry `packs` in the body.
  - **To do:**
    1. **budget.ts `engineFetch`.** It's the single gateway→engine door; every engine call site goes through it. Find the repository from the path (`/repos/<repo>/`) or the `x-githost-repo` header. Set `x-githost-secret` to `await engineInbound(env)` and `x-githost-egress` to `mintEgressToken(env, repo, packsNamed(headers, init.body))`. Then drop the call sites' `"x-githost-secret": env.INTERNAL_SECRET` lines (about 20, all engine calls), so the secret never leaves the gateway.
    2. **internal.ts.** Before the INTERNAL_SECRET compare, read `x-githost-egress`; if it's an egress token, verify it. Allow only `/internal/packs/<key>`, `/internal/search/<key>` and `/internal/imports/<object>`. GET needs `prefixOf(key)` in `r`; PUT, DELETE and uploads need it to equal `w`. Everything else is 403, including /internal/ci and mirror/sync.
    3. **container.ts start env:** `{GITHOST_ENGINE_SECRET: await engineInbound(env), GITHOST_PROXY_KEY: await engineProxyKey(env)}`.
    4. **scripts/serve.ts:** derive both with createHmac, as it does runnerSecret. The proxy key is hex.
    5. **Elsewhere:** crates/engine/Dockerfile's comment. Check for any tests or scripts starting the engine with GITHOST_INTERNAL_SECRET (grep). Docs: deploy.md, "Rotating INTERNAL_SECRET" in index.md, and ARCHITECTURE's engine section. The rotation window stays the same, since everything is derived.
    6. **Tests:** a unit test for engine-auth (mint and verify, write vs read prefixes, expiry, wrong key, the cap). Run the internal.ts refusals in the api `engine` parts (a token for repo A refused on B's pack PUT, on another prefix's GET, and on /internal/ci), with the battery for git.
    7. **Open question:** search keys' first segment is the repository as the engine path names it. Check it's the storage key everywhere (search/consumer.ts uses `st.key ?? repo`).

- 2026-12-14, plat-fetch: picked up plat-retire's branch, rebased on main, and finished the gateway half. The work is on githost branch `plat-fetch/engine-egress`, in two commits.
  - **`engineFetch`** sets `x-githost-secret` to the inbound key and adds an egress token. The token's write prefix is the path's `/repos/<repo>/`, or the `x-githost-repo` header. Its read prefixes come from `readsNamed`, which reads the `x-githost-packs` header and a body's `packs`, `from` and `repos[]` (`repo`, `packs`, `segments`, with `search/` stripped). The latter is how a search across repositories reads the segments and packs of the repositories it covers, which closes open question 7. Every call site's `x-githost-secret` line is gone.
  - **`internal.ts`** handles a token before the secret. The token must verify and the path must be `/internal/packs`, `/internal/search` or `/internal/imports`. A GET needs its key's prefix in `r`; writes, deletes and uploads need it to equal `w`. Everything else is a 403, including ci and mirror sync. The engine's inbound key opens nothing in the gateway.
  - **`container.ts` and `serve.ts`** start the engine with `GITHOST_ENGINE_SECRET` and `GITHOST_PROXY_KEY`.
  - **Docs updated:** ARCHITECTURE's engine interface, deploy.md, index.md and the Dockerfile comment. The rotation window is unchanged.
  - **Platform-lead's point is held.** The engine keeps the inbound key (it only opens the engine) and the image-proxy key (it only signs image URLs). The egress key that mints and verifies tokens stays in the gateway. Nothing the engine holds can mint or verify a tenant credential.
  - **b64url moved** to `auth/b64url.ts`, which has no imports. budget.ts imports engine-auth, and through jobtoken's `type Env` the web typecheck was loading env.ts and every migration.
  - **Tests:** test/engine-auth.test.ts covers minting and verifying, expiry, a wrong secret, edits, the cap, `readsNamed`, and `/internal`'s refusals: another repository's read, a write to a prefix it can only read, ci, mirror sync, a bad token, and the inbound key. It passes, as do imageproxy, dispatch-token and budget (21/21). Running now: the api parts that reach every engine path (core, accounts, code, search, forks, ci, releases, acceptance, fetch).
- 2026-12-14, plat-fetch: **done, on githost main as 6189fab7** (with plat-retire's engine side, b461e266).
  - **What the engine holds:** GITHOST_ENGINE_SECRET (it opens only the engine) and GITHOST_PROXY_KEY (it only signs image URLs), never INTERNAL_SECRET. Every call carries a token for its repository.
  - **What /internal accepts from that token:** packs, search segments and imports under the prefixes the token names, writes only to its own prefix, and a 403 everywhere else.
  - **Checks run:** test/engine-auth.test.ts, plus imageproxy, dispatch-token and budget (21/21). The api parts that reach every engine path: core, accounts, code, search, forks, ci (imports), releases (archives), acceptance and fetch (134/134). The battery, cargo, tsc and lint, on the base before the last rebase. After that rebase: cargo check and tsc.
- 2026-12-14, plat-fetch: follow-up on githost main as e917fa33, from platform-lead's question about the cap.
  - A call's readable prefixes aren't bounded below 256 by construction. A repository names one prefix per fork ancestor, and commit search names every repository on its page, each with its ancestors.
  - So a call past the cap is no longer narrowed to its own prefix, which used to fail later as a bare 403 from storage. It isn't made at all: mintEgressToken throws EgressTooWide naming the count and the cap, and engineFetch logs it.
  - The unit test covers the edge: 256 prefixes are minted, and 257 throw with the cap named.
