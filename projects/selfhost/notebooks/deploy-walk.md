# Walking docs/selfhost/deploy.md from a fresh clone

githost/sd-deploywalk, 2026-12-16, for projects/selfhost/issues/deploy-walk.md. Started by
githost/sh-sysdog. Written as I go; each step is what I ran, what happened, and what the doc said or
didn't.

## The machine

Linux 6.18 (Cloudflare microVM), Debian 13, x86_64, **1 vCPU**, 4.2 GiB RAM, no swap, 7.5 GB disk
with 5.3 GB free at the start. Node 24.24.0, npm 11.21.3, corepack 0.37.0, git 2.47.3.
**Missing:** pnpm, Rust (cargo, rustc, rustup), Docker or podman, wrangler.

## 1. Fresh clone, signed out

```
git -c credential.helper= clone https://githost.ai/githost/githost.git   # in ~/walk, empty
```

27 s, 3,169 files, 263 MB on disk. `main` at `b471b2cd5 Merge main`.

## 2. Reading docs/selfhost/deploy.md

The page opens with a banner: it "describes githost before it was split into new Workers", names,
sizes and costs "can be wrong", "`pnpm selfhost` no longer does what it says", and "Installing your
own githost isn't ready yet" (links index.md). The next paragraph, unchanged under the banner, still
says "`pnpm selfhost` does every step this page describes, and `pnpm selfhost --dry-run` checks them
all without an account."

docs/selfhost/index.md (Installing) says: don't install yet; from a fresh clone `pnpm selfhost`
"stops before it deploys, because it looks for container images that only githost's own CI has
pushed, in githost's own Cloudflare account." It points to README's "Try it" for local use.

Findings so far:

- **deploy.md is a reference, not a procedure.** It has no numbered steps. The only commands it
  gives for deploying are `pnpm selfhost` and `pnpm selfhost --dry-run` (line 13), plus
  `pnpm deploy:dry-run` (line 89, for Worker sizes). A stranger "following it exactly" has those
  three commands and nothing about prerequisites.
- **It contradicts itself:** the banner says `pnpm selfhost` no longer does what it says; line 13
  says it does every step and `--dry-run` checks them all.
- **Prerequisites are nowhere on the deploy pages.** Only README's "Try it" says: Node 24.15+,
  pnpm 12.29.0, stable Rust. deploy.md and index.md never say what to install. Docker (for the engine
  and runner images, `crates/engine/Dockerfile`, `crates/runner/Dockerfile`) isn't named as a
  requirement anywhere I've read.
- package.json: `"selfhost": "node scripts/selfhost-system.ts"`, `"deploy:dry-run": "node
  scripts/selfhost-system.ts --plan --host git.example.com --prefix githost"`. So the doc's
  `--dry-run` flag and the script's `--plan` flag may not be the same thing (checked below).

## 3. pnpm

No pnpm on the machine. Neither deploy.md nor index.md says how to get it; README says "pnpm
12.29.0". What worked: `corepack enable --install-directory ~/bin pnpm` (the default install dir,
/usr/local/bin, isn't writable as a normal user; corepack also fails with ENOENT if the directory
doesn't exist yet, so `mkdir -p ~/bin` first). corepack read `packageManager` and fetched 12.29.0
from the npm registry in 5 s.

## 4. `pnpm install --frozen-lockfile` (README's first command)

50 s. 581 packages downloaded and linked (workerd 52 MB, mermaid 28 MB), disk 5.1 → 4.7 GB free.
Then **fails** in the root `postinstall`, `cargo fetch --locked && node scripts/build.ts --prebuild`:
`/bin/sh: 1: cargo: not found`, exit 1. node_modules is there, but the prebuild didn't run.

Finding: a stranger without Rust learns they need it from a shell error. README says "stable Rust";
the postinstall also needs it to be on PATH at install time, which nothing says.

Side effect worth knowing: with the failed install, **every `pnpm <script>` re-runs the install
first** (pnpm 12's `verifyDepsBeforeRun`), prints the same cargo failure and a WARN, and then runs
the script anyway. So the later errors below come after a screen of an unrelated install failure.

## 5. `pnpm selfhost --dry-run` (deploy.md line 13, verbatim)

**Fails immediately:** `TypeError [ERR_PARSE_ARGS_UNKNOWN_OPTION]: Unknown option '--dry-run'`, a
Node stack trace. scripts/selfhost-system.ts (what `pnpm selfhost` runs now) takes `--plan`, not
`--dry-run`. The doc's one dry-run command doesn't exist.

`pnpm selfhost` with no flags: `✗ --host <hostname> names the instance.` deploy.md never mentions
`--host` or `--prefix`; the only place they appear is the script's header comment and the
`deploy:dry-run` script in package.json.

## 6. `pnpm deploy:dry-run` (deploy.md line 89)

= `node scripts/selfhost-system.ts --plan --host git.example.com --prefix githost`. 3 s, then:

```
▸ Cloudflare account
✗ cf zones list --name example.com failed:
│ Auth profile "githost" not found. Run 'cf auth create githost' to authenticate it.
→ To continue without logging in, rerun this command with `--temporary-account`. cf will use a
  temporary account and print a claim URL.
```

**This is where a Cloudflare account is needed, and it is the first step of the dry run.** deploy.md
line 13 says `--dry-run` "checks them all without an account"; it doesn't: `--plan`'s first step is
reading the zone through cf's `githost` auth profile. The doc never says to run `cf auth create
githost`, or that the profile must be named `githost`. `--temporary-account` would make a real
(temporary) Cloudflare account, so per my instructions I stopped here and didn't use it.

## 7. Installing Rust, as a stranger would after step 4

Nothing in the repo says how, and there's no rust-toolchain.toml to pin a version or targets. I used
rustup's standard installer: `curl https://sh.rustup.rs | sh -s -- -y --profile minimal`. 26 s,
cargo 1.100.1; 620 MB (~/.rustup 600 MB, ~/.cargo 21 MB). No wasm32 target added (nothing asked for
it; see step 9 for whether the build needs it).

`pnpm install --frozen-lockfile` again: **passes**, 18 s. `cargo fetch --locked` downloads the gix
crates; the prebuild says `no engine in the bin cache for these sources; pnpm build or the first
serve compiles it`. Disk now 4.3 GB free.

## 8. What `--plan` does after the account (read from scripts/selfhost-system.ts; not run)

Since the dry run stops at its first step, I read the rest to say what a stranger would meet next.
In order: account (zone via cf's `githost` profile) → D1 → R2 → KV → Queues → **container images**
→ secrets → instance file → `cf build --mode production` in each of the eight Worker dirs (engine,
hooks, repo, auth, git, mcp, api, web) → "Plan complete". Without `--plan`: D1 migrations, deploy.

The images step looks for `registry.cloudflare.com/<account>/githost-<container>:src-<hash>` in
**the operator's own account**. Under `--plan` a missing image only prints "not in the registry yet
(a deploy waits for CI's push)"; without `--plan` it fails: "isn't in the account's registry: CI's
images workflow pushes each commit's on main. Wait for it, then rerun." A stranger's account will
never get CI's push (that's githost's own .github/workflows/images.yml, into githost's account), and
nothing builds and pushes the images locally. So **even with an account, a stranger's real deploy
stops here**, which is what index.md says, and deploy.md doesn't. Docker isn't needed for
`--plan`, and nothing in the path would use a local Docker even if it were installed.

## 9. The account-free equivalent of `--plan`'s last step: `cf build --mode production` per Worker

deploy.md line 58: "Without an instance, a production build uses placeholders (`git.example.com`,
`githost-*`)." So I ran what `--plan` would run, `node_modules/.bin/cf build --mode production` in
each Worker's dir, with no instance file, in the script's order:

| Worker | Result | Time | Why |
| ------ | ------ | ---- | --- |
| engine | fail | 7 s | wrangler: "The Docker CLI is needed to build the configured images … could not be launched." |
| hooks  | ok   | 9 s  | |
| repo   | fail | 12 s | esbuild: `ENOENT … apps/repo/build/commit.wasm` |
| auth   | fail | 5 s  | "auth: AnonLimiter has no namespace id; an instance's config sets it (selfhost), since ids are per account" |
| git    | fail | 5 s  | same, git |
| mcp    | fail | 5 s  | same, mcp |
| api    | fail | 6 s  | same, api |
| web    | ok   | 39 s | three vite builds |

What each means:

- **Placeholders don't make a production build without an instance.** The rate limiters' namespace
  ids and the container images come only from an instance file. Line 58 is wrong for four of the
  eight Workers.
- **engine without an instance falls back to building its Dockerfile, so it needs Docker**
  (config/worker-config.ts: `c.image` set → `{ reference }`, else `{ dockerfile, buildContext }`).
  With an instance (a digest-pinned image), `--plan` wouldn't need Docker. So the only account-free
  way to check the engine build needs a Docker this machine doesn't have.
- **repo needs `pnpm build` first, and `selfhost-system.ts` never runs it.** commit.wasm is made by
  scripts/build.ts (`cargo build --target wasm32-unknown-unknown`). On a fresh clone that has only
  run `pnpm install`, I expect `--plan` *with* an account to fail at "Build every Worker" on repo.
  (Unchecked with an account; it rests on `--plan` building with the same command I ran, which is
  what lines 687–694 of the script do.) No doc tells you to run `pnpm build` before deploying, or
  that the wasm32 target is needed.
- **deploy.md names files and figures from before the split:** "Gateway (`apps/gateway`)",
  `apps/gateway/resources.ts` with `AnonLimiter` `namespace_id` 1001. apps/gateway still exists, but
  it isn't one of the eight Workers `pnpm selfhost` deploys (config/workers.ts: web, api, mcp, git,
  auth, repo, hooks, engine), and the limiter's id is now per instance (`--namespace`, default 3001).

## 10. `pnpm build`, to make commit.wasm (no doc says to; step 9 showed it's needed)

First run: **exit 1 after 867 s (14½ min).** It compiled the native engine and runner in release
(engine 756 s, runner 867 s, on 1 vCPU; target/ 533 MB), then reported the wasm build's failure:
`error[E0463]: can't find crate for core … the wasm32-unknown-unknown target may not be installed`.
The wasm step had failed at the start (log line 27), but the build only reported it once the native
build was done, so a stranger without the target waits ~15 minutes to learn it. Also, a deploy
doesn't use the native engine or runner binaries (they ship as images), but `pnpm build` builds them
anyway, and that is most of its time on a small machine.

Then `rustup target add wasm32-unknown-unknown` and `pnpm build` again (result below).

Second run, with the target (`rustup target add`, 5 s): **passes, 141 s.** Engine and runner came
from the bin cache; wasm 130.5 s (wire and commit); web 41.7 s; plus `gateway built in 9.0s`
(apps/gateway, which isn't one of the eight Workers `pnpm selfhost` deploys). One warning:
`unused field rust-version in workspace.package` (Cargo.toml says 1.85). target/ is now 686 MB.

## 11. repo again

`cf build --mode production` in apps/repo: **passes, 7 s.** So repo needed only `pnpm build`. That
leaves engine (Docker, or an instance's pinned image) and auth, git, mcp, api (a limiter namespace id
from an instance file), and an instance file only comes after the account step. **This is as far as
a stranger gets without a Cloudflare account.** I didn't hand-write an instance file: nothing
documents its shape for a person, and a stranger wouldn't.

## Summary

From a fresh clone, following deploy.md, nothing deploy.md says to run works as written:

1. **`pnpm selfhost --dry-run` doesn't exist** (Unknown option, Node stack trace). The flag is `--plan`,
   and `--host`/`--prefix` are required. Neither is in the doc.
2. **The dry run needs an account at its first step** (cf's `githost` auth profile, `cf auth create
   githost`), against "checks them all without an account".
3. **Even with an account, a stranger's deploy can't finish:** it needs container images that only
   githost's CI pushes, into githost's own account (index.md says so; deploy.md doesn't).
4. **`--plan` doesn't run `pnpm build`**, so on a clone that has only run `pnpm install`, the repo
   Worker's build fails on the missing `apps/repo/build/commit.wasm` (expected, from step 9; not run
   with an account).
5. **Prerequisites are only in README, and incomplete:** cargo must be on PATH for `pnpm install`'s
   postinstall, and the **wasm32-unknown-unknown target** is needed, which no doc says. The wasm
   failure is reported only after ~15 minutes of native release builds a deploy doesn't use. How to
   get pnpm (corepack) isn't said.
6. **deploy.md's reference is from before the split:** "Gateway (`apps/gateway`)", `githost-gateway`,
   `apps/gateway/resources.ts` and `namespace_id` 1001, `pnpm selfhost --rotate` and
   `--acceptance`'s behavior, and the "Without an instance, placeholders" claim (false for 5 of 8
   Workers: 4 need limiter ids, engine needs Docker). The banner at the top says it may be wrong, but
   line 13 under it still says `pnpm selfhost` does every step.

Suggested for whoever rewrites the doc: put prerequisites (Node, pnpm via corepack, Rust with
wasm32, and whether Docker is needed) on the Installing page; make `--plan` run (or check for)
`pnpm build`; make the wasm build fail first; either accept `--dry-run` or fix the doc; and say in
deploy.md, not only index.md, where the images come from.

## What this machine lacked

- **Tools:** pnpm (got via corepack), Rust (got via rustup, 620 MB), the wasm32 target (5 s via
  rustup), **Docker/podman (absent; couldn't be installed without root)**, wrangler (comes with
  pnpm install, so fine). No `/usr/bin/time`, so memory peaks are not measured.
- **CPU and time:** 1 vCPU. The native release build of engine and runner took 14½ min; wasm 2 min;
  web 40 s. The whole walk, with waits, was about 40 minutes.
- **Disk:** 7.5 GB, 5.3 GB free at the start, 3.9 GB at the end. Used: clone 263 MB, node_modules
  ~400 MB, Rust toolchain 620 MB, target/ 686 MB. Fits, but a Docker build of the engine and runner
  images on top would be tight.
- **Memory:** 4.2 GiB, no swap; nothing ran out (the cargo build ran one job on 1 CPU).
- **A Cloudflare account:** by design. Stopped at `cf auth create githost` and didn't use
  `--temporary-account`.
