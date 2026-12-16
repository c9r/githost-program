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
couldn't read that folder at first: every cf call said `Auth profile "githost" not found`. Waiting on
the sandbox to allow it.

## Findings so far

1. **No teardown on the page.** "What isn't there yet" says removing an instance isn't there. The walk uses
   the program's own projects/selfhost/tools/try/down.ts (any prefix but githost.ai's, as of f99ba34fe).
   sh-cfdeploy will write the section from what this walk hits.
2. **Step 4 needs a provider an agent can register.** GitHub and Google need a browser and an account. The
   walk uses the program's own OIDC provider (projects/selfhost/tools/try/signin), deployed as
   signin.walk.githost.ai, which the page's OIDC path covers.
