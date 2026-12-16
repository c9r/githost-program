# A fresh walk of docs/selfhost/deploy.md

*(sh-walk, from 2026-12-15 20:51 PST. githost main at 674b623a8 when cloned; deploy.md as rewritten at cd6291457.
Instance: walk.githost.ai, prefix `walk`, secrets in ~/.config/githost/walk.)*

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

### 6. Deploy (started 21:0x)

## Findings so far

1. **No teardown on the page.** "What isn't there yet" says removing an instance isn't there. The walk uses
   the program's own projects/selfhost/tools/try/down.ts (any prefix but githost.ai's, as of f99ba34fe).
   sh-cfdeploy will write the section from what this walk hits.
2. **Step 4 needs a provider an agent can register.** GitHub and Google need a browser and an account. The
   walk uses the program's own OIDC provider (projects/selfhost/tools/try/signin), deployed as
   signin.walk.githost.ai, which the page's OIDC path covers.
