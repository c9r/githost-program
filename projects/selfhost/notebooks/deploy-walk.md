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
