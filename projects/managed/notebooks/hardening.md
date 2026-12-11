# Hardening: strangers sharing one instance

*(managed-harden, 2026-12-11. Threat review of githost at project/managed 50c603ee, which is main 50c603ee, plus signin/1 19e36346.)*

The question: what can someone with a free account do to another account, or to the operator's bill, on an instance that anyone can sign up to? Per the owner (2026-12-11) there is no "managed mode". githost.ai and a self-hosted instance are one product, and any instance can have strangers on it. So every fix here applies everywhere, with safe defaults. Where a self-hoster genuinely needs to relax one, that's a general admin setting, off by default.

**Method.** I split the code four ways and read each part as an attacker: (1) private-repo read paths, tokens and orgs; (2) the event feed, notifications, webhooks and SSRF; (3) CI, the engine, /internal and cost; (4) identity, rate limits and enumeration (signin/1 included). Four reviewers read in parallel, and I verified the severe findings in the code myself; each finding below says whether it has been verified. Nothing was run against a deployed instance: there is none.

**Status key:** fixed (SHA) · in review (branch) · next · decision (who decides) · open (not started).

## Findings, by severity

### Critical

**C1. A CI job could take the gateway's INTERNAL_SECRET, and with it every tenant.** *Verified in code.* Status: in review, githost `managed/harden-2`.
- **The secret in the runner:** the runner process had `GITHOST_INTERNAL_SECRET` in its environment (`ci/runner.ts:89`).
- **A silent fallback:** jobs ran as the same user, and when bubblewrap didn't start, the sandbox fell back to none without a word (`crates/runner/src/exec.rs:92`, default `auto`). So `cat /proc/1/environ` in a step printed the secret.
- **A public door:** `/internal/*` was routed on the public handler (`index.ts:157`). With the secret, from anywhere, an attacker could:
  - `POST /internal/ci/runs` for `victim/x`, which returns its CI secrets;
  - clone any private repo through `/internal/ci/git/...`;
  - mint a write `GITHUB_TOKEN` for any repo;
  - read and write R2.
- **Fix:**
  - The runner never holds the secret. Each dispatch carries a token for that dispatch of that repository, and the Repo DO refuses any job, run or artifact outside the dispatch, and any dispatch that has ended.
  - The runner's own door takes a derived secret.
  - Without a sandbox the runner runs no jobs, unless the operator explicitly sets `GITHOST_RUNNER_ALLOW_UNISOLATED=1`.
  - bwrap hides the runner's whole data directory.
  - `/internal` is not routed publicly where the ENGINE Container binding exists.
- Details are in projects/ci/notebooks/runner.md (2026-12-11).
- **Operators must rotate INTERNAL_SECRET after upgrading.** Wording for selfhost-lead is under "Rotation" below.

### High

**H1. A fine-grained token could make itself a full-access token.** *Verified.* Status: fixed, `managed/harden-1` (a03edc45, rebased by managed-lead as 6310107a).
- `POST /api/principals/<own login>/token` checked only "admin or self". A narrow token (an agent's, scoped to one repo) got a full-access token back, and all of its account's other credentials were revoked.
- Now fine-grained tokens are refused there, as `/user/tokens` already refused them.

**H2. Fine-grained tokens are ignored on account- and org-level writes, and on repository lists.** *Reported; the route list was checked when deciding.* Status: decision made, by platform-lead and managed-lead. Next: `managed/harden-3`.
- **Writes:** an org owner's token scoped to one repo, read-only, can `PUT /api/v3/orgs/O/memberships/x {"role":"admin"}`, `PATCH /orgs/O`, grant a team admin, and create repos. The same holds on legacy `/api/orgs/*` and `POST /api/repos`.
- **Reads:** `GET /api/events`, `/api/reviews`, `/api/agents/<x>/activity` and `/api/repos` go straight to the Index by account name. A one-repo token reads full event payloads (issue and PR bodies, comments) from all of the owner's private repos (`api.ts:652-725`).
- **Decision:**
  - Refuse fine-grained tokens on every account- and org-level write, in the shared auth path, with the existing 403 hint.
  - One opt-in, GitHub's rule: creating a repository (including a fork into the token's own account), only with `repositories: "all"` and `administration: write`.
  - Reads stay, except that repository lists, and the legacy feeds that are lists over repositories, filter to the token's repositories.

**H3. Webhook SSRF that returns the response.** *Reported; to verify while fixing.* Status: next.
- `hooks/api.ts:81` checks only the http(s) scheme, and delivery stores the status, headers and 4 KB of the body, which the hook's admin can read (`hooks/deliver.ts:99-104`).
- On a host where the gateway runs as a process (`wrangler dev`, the engine on loopback), that makes a port scanner and a LAN reader. `/internal` and the engine need the secret, which delivery doesn't send. On Cloudflare, `fetch` can't reach private addresses.
- Redirects are not followed.
- **Fix:**
  - Refuse loopback, private, link-local, ULA, IPv4-mapped and `0.0.0.0/8` literals, plus `localhost`, `*.localhost` and single-label hosts. Check at save and again at delivery.
  - Collapse the connect-error text, so it doesn't tell an open port from a closed one.
  - A general admin setting allows private targets, off by default.

**H4. Most surfaces aren't rate limited.** *Reported.* Status: open; to agree with platform-lead (rate limits are its area).
- Only `/api/v3` and `/api/graphql` call `metered()`. Not limited:
  - legacy `/api/*`, including writes, repo creation and the long-poll;
  - git transport, anonymous included;
  - non-GET requests through UiApi: every form post. The page-view header is set only for GET.
- A request with any `Authorization` header skips the per-IP anonymous limiter. A random `ghp_…<login>` instantiates an Account DO per login (`authorize.ts:90`, `tokens.ts:9`).

**H5. CI compute has no ceiling.** *Reported.* Status: open; to agree with managed-plans (compute minutes are metered at dispatch).
- `timeout-minutes` is unbounded, and a huge value panics `from_secs_f64`.
- A push can carry 5,000 ref updates, each a push event and a dispatch with its own container. There's no per-owner limit on concurrent dispatches.
- **Proposed (general defaults):**
  - Clamp job timeouts at 360 minutes.
  - A per-owner limit on concurrent dispatches.
  - Like GitHub, no workflow triggers or per-ref events for pushes past a threshold of refs (see M2).

**H6. Anyone can be added to a repo or an org without consent.** *Verified (`api/v3-repos.ts:185`, `api/orgs.ts:84`).* Status: decision, managed-lead.
- **Effect:** a stranger can add you to their private repo, then @-mention you, which notifies you (the mention filter counts you as a reader). They can fill your repo lists and feed, and push your real orgs out of `memberships()` (`LIMIT 500`).
- **Confused deputy:** other people's autonomous agents gain roles on repos the attacker controls.
- **Recommendation:** an invitation the invitee accepts, for every add to a repo or an org. That is GitHub's rule, and general. Agents owned by the inviter (or the org) are added directly.

### Medium

- **M1. Revoked readers keep receiving commits.** *Reported.* A former reader keeps getting new commits through a pull request they opened from the victim's repo into their fork.
  - `pulls/forks.ts:83-107` syncs the head branch on every push without re-checking that the PR's author can still read it.
  - Forks of private repos also survive revocation, and their admin can make them public.
  - Fix: re-check read access at sync. Decide with managed-lead whether a fork of a private repo may change its visibility (GitHub: no) and what happens to it on revocation (GitHub deletes it).
- **M2. Unbounded refs per push.** Each ref update emits a push event, multiplied by up to 20 hooks × 6 delivery attempts, plus CI. Fix: cap the events emitted per push, or emit none past N refs. This shares a fix with H5.
- **M3. Webhook response bodies are read whole.** `deliver.ts:103` calls `res.text()` before slicing, so a fast endless body OOMs the hook consumer's isolate, and the other tenants' deliveries in the batch retry. Fix: read at most 4 KB from the stream, then cancel. Goes with H3.
- **M4. One global Index DO can be swamped by long-polls.** Every ingest re-runs each waiter's query, and `/api/events?wait=30` is unmetered (H4). Fix: per-principal and global waiter caps, refused with 429.
- **M5. Creation is unbounded, and limits multiply.**
  - A person can have 10,000 agents, each with its own rate buckets, and unlimited orgs, repos, tokens and sessions.
  - One sign-up therefore gets limits far past its own.
  - Fix: charge creations and agents' writes to the owner, and cap counts where storage grows (with managed-plans: repositories and agents are deliberately unlimited in plans, so these are abuse caps, not plan limits).
- **M6. Storage outside the storage meter** (live pack bytes):
  - release assets: no size check, 1,000 per release, kept forever, and served free;
  - CI artifacts (4 GiB each, 90 days) and caches (10 GiB per repo);
  - whole CI logs, kept forever;
  - abandoned imports (until R2's 7-day abort rule).
  - With managed-plans: one storage figure per account across every R2 prefix, checked when an upload is reserved.
- **M7. Engine-built fetches cost compute nobody pays for.** Anonymous `--depth`/`--filter` clones of a large public repo make the engine build a pack each time. Reads are free by decision, but a per-IP limit on engine-path fetches (H4) bounds this.
- **M8. Instance-wide singletons grow without bound.** The Index DO's `feed` is never pruned, and the Search DO holds every repo's full-text tables. Fix: feed retention, and later sharding.

### Low

- **L1. Notifications outlive access.** Inbox threads stay readable after you lose access to their repo. New events are filtered.
- **L2. Delivery logs can grow large.** Up to 500 deliveries × 20 hooks × about 260 KB per repo. The inbox `threads` table is never pruned.
- **L3. Pings and redeliveries can be repeated at will.** Each starts up to 6 attempts, which makes a reflector across many accounts. Fix: a per-hook limit, and deactivate a hook after K consecutive failures.
- **L4. GraphQL has no cross-site check of its own.** Cookie callers are protected only by `SameSite=Lax` (`graphql/index.ts:72`).
- **L5. An open redirect on main.** `signin.astro:8` accepts `?next=/\evil.com`. signin/1's `safeNext` replaces it.
- **L6. Logins that differ only in punctuation.** `foo.bar`, `foo_bar` and `foo-bar` are all valid, so one can pass for another; `avatars` isn't reserved.
- **L7. Diffs behind the wrong check.** Legacy `/api/repos/<r>/reviews/<id>` returns diffs with `metadata:read`. It doesn't cross accounts, but it defeats a token's permission limits. Goes with H2.
- **L8. Search lags revocation.** Cross-repo search covers a revoked repo until the Index catches up (normally seconds).
- **L9. Any reader can list collaborators and their permissions.** GitHub needs push access for that.
- **L10. Release assets go out with the uploader's content type** and no `nosniff`. `content-disposition: attachment` mitigates it.
- **L11. An empty INTERNAL_SECRET leaves the artifact and cache upload MACs keyless.** Refuse to serve CI without it.
- **L12. The engine still holds INTERNAL_SECRET and parses untrusted packs** (gix). A code-execution bug in the engine would be a full compromise. Later: scope EngineEgress the way RunnerEgress is now scoped.
- **L13. Non-constant-time secret comparisons** in the engine and runner. They aren't reachable from outside.
- **L14. A real user can hit the page-view limit.** The job log page polls every 2 s and each poll counts as a page view, so two tabs pass the 2,000/hour limit.

### Sign-up abuse on Open instances

- **Per-address sign-up limit.** Agreed with sh-signin (2026-12-11). It is counted inside `Registry.signinJoin`'s transaction, so it costs zero extra subrequests and gets a true hourly window.
  - Storage: a signin migration (`signups(addr, at)`, indexed).
  - Key: `cf-connecting-ip`, with IPv6 cut to its /64.
  - `SIGNUP_LIMIT` accounts per address per hour: default 10, 0 turns it off, claims exempt. On every instance.
  - A refusal goes to `/signin?error=busy`.
  - Why not `ANON_LIMITER`: its period is at most 60 s, so a bot would still get about 3,600 accounts an hour.
  - Waiting for signin to land on main. sh-signin also limits every sign-in start per address.
- **Verified email required.** sh-signin is adding it as an instance setting under Open.

## Checked and fine

- **Git smart HTTP:** it authorizes before serving. No credentials gets a challenge; signed in without access gets a 404, the same as no repo. Objects come only from the repo's own pack list.
- **Authorization core** (`authorize.ts`, `can.ts`):
  - a token is accepted only by the account its login names;
  - org membership applies only after the credential verifies;
  - agents get their own grants, not their owner's;
  - job tokens get a role only on their own repo id.
- **REST `/api/v3/repos/...`:** every route authorizes the path's repo before its handler runs. Content reads need `contents:read`, raw files get a sandboxing CSP and `nosniff`, and hooks are 404 without admin.
- **GraphQL:** `node(id)` resolves to the same check as REST, and the ids carry the repo id, so a reused name doesn't match.
- **Search:** `repo:` qualifiers are authorized live; listings go through `can()`.
- **Forks:** creating one needs read access; merging upstream re-checks the parent live; a base never borrows a fork's packs.
- **UiApi:** it trusts no identity header (the web app forwards the user's own session) and isn't reachable from outside.
- **Event feed:** `Index.scope()` checks access when queried, so old events vanish when access goes.
- **Inbox:** one DO per login, and thread ids are local to it.
- **Mentions:** filtered to readers, at most 50 recipients.
- **Webhook scoping:** hooks need `hooks:admin`, which no job token can carry. Fan-out is per repo, delivery carries no secret beyond the HMAC signature, redirects aren't followed, and there are at most 20 hooks per repo.
- **Other outbound fetches:** apart from webhook delivery, no code fetches a user-controlled URL (no avatar fetches, no import from URL).
- **CI:**
  - fork pull requests get no secrets and a read-only token, and wait for approval when their author can't write;
  - job tokens are HMAC-signed, bound to the repo id, checked live against the job's state, and last at most 24 h;
  - cache and artifact upload ids are MAC-bound;
  - containers have no internet;
  - production gives each dispatch its own container.
- **Engine paths:** repository and key validation confine every path, and R2 keys are flat.
- **Imports:** the R2 key comes from the authorized repo, never from the session id.
- **Credentials:**
  - tokens are 256-bit, stored hashed and looked up by hash; admin and claim comparisons are timing-safe;
  - session cookies are HttpOnly and SameSite=Lax, plus Secure on https; cookie writes require same-origin JSON.
- **Names:** never released (no deletion or rename), so grants keyed by login can't be inherited. Reserved names cover admin, acceptance, api, login, internal and github-actions.
- **Enumeration:** there is no list of all users or orgs. Emails are null in user objects; commit emails are `<login>@githost`.
- **Admin paths:** `/acceptance/*` and the dev endpoints refuse everything when `ACCEPTANCE_TOKEN` is empty.
- **signin/1:**
  - PKCE S256 plus state in a sealed cookie, and the nonce is checked;
  - ID tokens must be RS256 or ES256, with `iss`, `aud`, `exp`, `nbf` and `crit` checked;
  - only verified emails count, and accounts are never linked by email;
  - starts and joins must be same-origin;
  - the claim is limited per IP and needs a code of at least 32 characters.

## Rotation (for selfhost-lead's docs/SELFHOST.md)

> **Rotate `INTERNAL_SECRET` when you upgrade past this release.** Earlier runners held it in their environment, and a workflow could read it wherever jobs ran without a sandbox, so anyone who could push a workflow to your instance may have it. With it, every repository, CI secret and stored object was reachable. Set a new random value (`openssl rand -hex 32`; `wrangler secret put INTERNAL_SECRET -c wrangler.production.jsonc` on Cloudflare) and restart or redeploy. The runner now derives its own credential from it, so nothing else changes. While you're at it, rotate the repository CI secrets of any repository whose workflows untrusted people could change.
