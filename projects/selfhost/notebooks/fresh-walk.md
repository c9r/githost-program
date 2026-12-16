# A fresh walk of docs/selfhost/deploy.md

*(sh-walk, from 2026-12-15 20:51 PST. githost main at 674b623a8 when cloned; deploy.md as rewritten at cd6291457.
Instance: walk.githost.ai, prefix `walk`, secrets in ~/.config/githost/walk. Done 2026-12-15, torn down.)*

The point: do what the page says, in order, and nothing else, into an account where none of githost's
images exist under this prefix, and write down where the page is wrong or silent.

## Before starting: what this machine is, and isn't

- Node v26.15.0 (no corepack), pnpm 12.29.0 already on PATH (Homebrew), Rust stable with
  `wasm32-unknown-unknown`, Docker 29.10.1 with buildx 0.39.0 on an arm64 Mac (so amd64 images are emulated).
- Not a stranger's machine: the program's pnpm store and cargo home are warm, and the build's bin cache
  had the WebAssembly modules. Timings for install and the wasm build are therefore lower bounds.

## Steps

### 1. Clone (20:51, 14 s)
Cloned from the program's git server rather than `https://githost.ai/githost/githost.git` (same main).
Fine.

### 2. Install (6 s)
- **Node 26 and corepack:** the page says to install corepack with `npm install --global corepack`. Here
  npm's global prefix is /opt/homebrew, and pnpm 12.29.0 was already installed, so corepack wasn't needed.
  The page could say "or any pnpm 12.29.0 on your PATH".
- `pnpm install --frozen-lockfile`: 6 s with everything reused; postinstall ran `cargo fetch` and found the
  wasm in the bin cache. No problems.

### 3. Sign `cf` in (not exercised)
cf's profile `githost` is the owner's stored sign-in, in ~/Library/Preferences/cloudflare. An agent can't
do the browser login, so the existing profile stands in for step 3 (sh-cfdeploy's advice). My sandbox
couldn't read that folder at first: every cf call said `Auth profile "githost" not found`. It took
agent-programs restarting the platform on current code (about 20:56) for my session to get it.

Then `cf accounts list` failed with `APIError fetch failed / Envelope Error`: Node ignores the sandbox's
proxy unless `NODE_USE_ENV_PROXY=1`. That's this machine's proxy, not something a stranger hits; every
later command sets it. Checked: no Worker, bucket or D1 database named walk* in the account.

### 4. A sign-in provider (the program's OIDC provider in place of GitHub's app, 12 s)
- Secrets folder: the page's default is `$XDG_CONFIG_HOME/githost/secrets`, which on this machine holds
  githost's dev files, so the walk keeps its own with `--secrets-dir ~/.config/githost/walk` (on the page).
- Made the provider's values (client secret, passphrase, ES256 key) and `githost-auth.prod.env` with
  `OIDC_CLIENT_ID=githost` and `OIDC_CLIENT_SECRET`, by hand as try/up.ts does.
- `githost.config.jsonc` at the checkout's root (the page's default; it's gitignored) with
  `signin.oidc = { issuer: "https://signin.walk.githost.ai", name: "the walk's sign-in" }`, as
  docs/selfhost/signin.md says for OIDC. Step 4 only shows the GitHub env file; that an OIDC provider also
  needs `signin.oidc.issuer` in the config is on signin.md, not on deploy.md. A one-line pointer would help.
- Deployed the provider as Worker `walk-signin` at signin.walk.githost.ai with `cf deploy` (12 s).

### 5. Plan (127 s, then 85 s)
- First run: exit 0, "Plan complete", everything `would create`. A sandbox note showed
  workers.cloudflare.com refused (the build's request.cf fetch, probably); it didn't affect the plan.
- **The images already existed.** The registry's repositories are `<account>/githost-<key>`, the same
  for every instance in the account, and tags are hashes of each image's sources. So the plan found
  engine, runner and agent from githost.ai/try/run's deploys, and a deploy here would have built nothing.
  The brief wants Docker to build all three, as in an account that has none. So, in my clone only, on a
  local branch never pushed: a comment appended to crates/engine, crates/runner and crates/githostd's
  Dockerfiles, committed (the plan refuses uncommitted changes to an image's sources). New tags; the
  second plan said "not in the registry: a deploy builds it here with Docker and pushes it" for all
  three. This adds three tags to the shared repositories and touches none of the existing ones.
- Observation, not a fault: an account's images are shared across its instances, keyed by source. That's
  good (a second instance builds nothing), but deploy.md says "builds and pushes the container images
  the account doesn't have yet" without saying they're shared, which matters to whoever tears one down.

### 6. Deploy (two runs: 21:02–21:15 cut off, 21:15–21:36 to the end, exit 0)
- `pnpm selfhost --host walk.githost.ai --prefix walk --env prod --secrets-dir ~/.config/githost/walk`.
- First run created the 3 D1 databases, 3 buckets (with walk-packs' lifecycle rules), 3 KV namespaces
  and 8 queues. Then it built the **engine** image with Docker (linux/amd64, emulated on arm64; Rust
  compiled from scratch in the container) and pushed it: about 12 minutes. It was building the runner
  when the platform restarted and killed it ("context canceled"). Nothing to do with githost.
- Second run, as the page says ("Rerunning step 6 deploys the checkout as it is"): found everything the
  first had made, took the engine from the registry, **built and pushed runner and agent**, made the
  `walk-packs-s3` API token and the keys (kept in githost-system.prod.env), built the 8 Workers, applied
  the D1 migrations, deployed leaves first, checked all 8 serve 92ec0358ce4e (my local commit), and
  printed the claim link. 21 minutes. So all three images were built here with Docker: about 30 minutes
  of image building in all.
- The interrupted run left nothing that blocked the rerun. Good: an interrupted first deploy is safe to
  just run again.
- The D1 migration step prints `Using fallback value in non-interactive context: yes` for each
  database. It looks like a question that was answered for you. Harmless, but noise a stranger will
  wonder about.
- **Certificates:** walk.githost.ai answered at once. api., www. and mcp.walk.githost.ai failed the TLS
  handshake (`sslv3 alert handshake failure`) for a few minutes, then answered. The page warns about
  this ("can take some minutes"). It might help to name the symptom: a handshake failure, not a 404.

### 7. Claim (in a real browser, headless Chrome)
- Opened the printed `https://walk.githost.ai/join/claim?code=…`, pressed the walk's sign-in, signed in
  as `walker` at signin.walk.githost.ai, was brought to "Set up your administrator account", pressed
  **Create account**, then "Claim this instance" → **Claim as walker**. It landed on Settings → Instance
  sign-in. `GET /api/instance` went from `"claim": true` to `"claim": false`. Clear and pleasant.
- (My script's first try pressed a header button rather than "Claim as walker", so the account was made
  in one browser session and claimed in a second. Both steps behaved.)

### 8. Who may join
Left at the default, invite only. Nothing to do.

### After the page: a repository, a push, a clone
deploy.md ends at step 8. The rest comes from docs/using: repositories.md (New repository, `/new`) and
access.md (Settings › Tokens › Generate new token; a token is git's password).
- `/new`: walker/hello, private. Fine.
- Settings › Tokens › Generate new token: fine-grained, walker/hello only, Contents read and write, 7
  days. The token (`ghp_…`, 51 characters) is shown once.
- `git push https://walk.githost.ai/walker/hello.git main` (2 commits): 5 s. `git clone`: 2 s, same
  tree. A third commit pushed, then `git pull` in the clone fetched it. `GET
  api.walk.githost.ai/api/v3/repos/walker/hello/commits/main` answers 200.
- Suggestion: deploy.md's last step could point at the first push ("make a repository and push"), since
  that's what proves an instance works.

### Teardown (down.ts, not the page: 203 s)
deploy.md has no teardown. Used projects/selfhost/tools/try/down.ts from the walk checkout:
`TRY=walk NODE_USE_ENV_PROXY=1 CLOUDFLARE_ACCOUNT_ID=… node <program>/projects/selfhost/tools/try/down.ts`.
- Listing first: exactly the walk's 9 Workers (with walk-signin), 3 container applications, 8 queues,
  3 databases, 3 KV namespaces, 3 buckets and the walk-packs-s3 token. Nothing of anyone else's.
- `--delete`: exit 0, 203 s. **The known fault is gone:** it emptied walk-packs (6 objects) itself before
  deleting the buckets. Everything listed was deleted, and the second listing found none.
- DNS: the zone has no record under walk.githost.ai afterwards (the custom domains' records went with
  their Workers). For a minute walk. and api.walk. answered 530, then nothing.
- **What down.ts doesn't remove:** the image tags. They live in the account's shared repositories
  (`githost-engine`, `-runner`, `-agent`), which down.ts rightly doesn't touch, since other instances use
  them. I deleted the walk's three tags by hand, by exact tag:
  `cf containers images delete githost-<key>:<tag> --force`. A real operator's last instance's images
  would stay in the registry after down.ts; the teardown section should say so, and how to remove them.
- Left on this machine: ~/.config/githost/walk (keys, the provider's values, walker's token, all for an
  instance that no longer exists) and the local branch walk/fresh-images in walk/githost (never pushed).

## Summary

**It works.** From a fresh clone, deploy.md's steps deployed an instance into the owner's account under a
new prefix. Docker built all three images and pushed them, the instance was claimed in a browser, a
repository was pushed and cloned back, and the program's down.ts removed all of it. About 35 minutes of
machine time for the deploy, most of it the three emulated image builds. Nothing in githost needed fixing
to get through.

**Where the page was wrong or silent** (for sh-cfdeploy, who owns deploy.md):
1. **No teardown.** The section is missing. down.ts works and empties buckets first. The section should
   also say the images are shared per account and down.ts leaves them (above).
2. **Images are per account, not per instance.** The page says the deploy builds what "the account
   doesn't have yet" but not that every instance in an account shares `githost-<key>` repositories, keyed
   by source. That's why a second instance builds nothing. It matters for teardown and for cost.
3. **OIDC needs `signin.oidc.issuer` in githost.config.jsonc.** Step 4 shows only GitHub's env file. One
   line pointing at signin.md's OIDC configuration would save a search.
4. **Node 26 / corepack:** any pnpm 12.29.0 on PATH does; `npm install --global corepack` may not be
   writable (Homebrew's prefix here).
5. **Certificates:** the subdomains failed the TLS handshake for a few minutes before answering. Naming
   that symptom next to "can take some minutes" would stop someone from debugging it.
6. **D1 migrations print `Using fallback value in non-interactive context: yes`.** Harmless noise.
7. **The page stops at the claim.** One line pointing at New repository and Settings › Tokens (a token is
   git's password) would take a stranger to the push that proves the instance works.
8. **"What isn't there yet" can lose its first bullet:** a first deploy into a prefix with no images,
   built by Docker, has now been walked from a fresh clone (with the provisos above).

**What this walk didn't prove:**
- Step 3's browser login (cf's existing profile stood in).
- A real provider's registration (the program's OIDC provider stood in for GitHub/Google).
- A truly empty account: the registry, the zone and the R2 enablement already existed. Fresh tags
  reproduced the image builds. Cold package and cargo caches didn't happen either.

**Machine and platform hiccups, not githost's:** my sandbox lacked cf's profile folder until the platform
was restarted on current code; Node needs `NODE_USE_ENV_PROXY=1` behind the sandbox's proxy; a platform
restart killed the first deploy run, and the rerun picked up cleanly.
