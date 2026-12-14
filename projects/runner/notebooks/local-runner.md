# The local runner (githostd)

*runner-local, from 2026-12-13. The design as built, why, measurements and dead ends. The protocol
is runner-lead's and runner-server's, and this notebook records what the runner needs from it.*

## Where it stands

- Branch `runner-local/githostd-1` in githost: crate `crates/githostd`, ended-work keeper and its
  tests. Not landed yet.

## Shape, and why

**Rust, crate `crates/githostd`, binary `githostd`**, beside the CI runner (`crates/runner`).
- The riskiest thing it does is read an ended agent's clone, whose `.git/config`, hooks and
  `.gitattributes` the agent wrote (handover E32). In Rust it runs nothing at all. gix reads refs
  and objects as data and runs no hooks, filter drivers or fsmonitor. The runner walks the worktree
  itself and never follows a symlink, writes an undeltified pack with `githost-commit`'s `pack()`
  (the same writer the Repo DO uses) and pushes over smart HTTP with ureq, as the CI runner already
  speaks it. There's no system git in that path, and no `git -c` overrides to get right: a
  `git status` or `git add` would read the clone's config, and you can't turn every key that runs a
  program off from outside.
- It follows the charter's "git operations in Rust", reuses the workspace's locked crates (gix,
  ureq, libc, githost-commit, githost-wire), and builds as one static binary for the person.
- TypeScript would match the plugin, but the plugin is credential-free and unchanged (notify), so
  nothing has to be shared with it.

## Ended work (built)

`ended::keep(workdir, repo, ctx, http)`, for each repository `find_repos` finds in the agent's folder
(the folder itself or up to three deep, not inside a repository, not through symlinks).
- **What lands:** one commit on `refs/heads/ended/<login>/<yyyymmddThhmmssZ>`. Its tree is the
  worktree as it was: tracked files as they are now (deleted ones drop out), plus untracked files
  that aren't ignored. Symlinks are recorded as links, executables as 100755, and gitlinks are kept.
  Its first parent is HEAD, and its other parents are the tips of every other local branch githost
  doesn't have, so one branch holds everything and the successor checks out one thing. When the
  worktree is clean and exactly one tip is unpushed, the branch points at that tip itself. When
  everything is pushed and the worktree is clean, nothing is pushed (`nothing`).
- **What githost has** comes from its own receive-pack advertisement, not from the clone's
  remote-tracking refs, which the agent could have edited. Objects in the trees of the pushed
  commits the new ones sit on are left out of the pack. Anything else may be sent twice, never left
  out.
- **Refusals** (`skipped`, with a note, nothing read or pushed): a `.git` that's a file or symlink;
  `commondir`, `objects/info/alternates` or `http-alternates`; `.git` paths that resolve outside
  the agent's folder. Without these, one agent could push another agent's objects as its own. A
  repository with no remote on the runner's own githost is also skipped, so a planted remote URL
  never receives the token.
- **Caps:** 50 MiB a file, 512 MiB and 200,000 files a worktree. What's left out is named in the
  commit message. Nested repositories are left out of the parent's tree and kept on their own.
- **Ref rules** (platform-lead, via runner-lead, 2026-12-13): an agent may only *create*
  `ended/<own login>/<time>`, in repositories it can write. The push uses the agent's session token,
  which stays valid until the runner acks the stop, fresh or retire job (runner-server agreed).
  Seconds go in the time so two ends within a minute don't collide.

**Tests** (`crates/githostd/tests/ended.rs`, about 4 s). Real git serves the repositories in the
fake (`receive-pack --stateless-rpc` with `receive.fsckObjects`, Basic auth), so git itself checks
every pack, and `fsck --strict` runs on the result.
- unpushed commits, another branch, a modification, an untracked file, ignored files, a deletion,
  a symlink and an executable;
- a clean clone keeps nothing; a clean worktree with one unpushed tip points at it;
- a hostile clone: core.fsmonitor, filter clean/smudge/process with `required`, textconv,
  sshCommand, credential.helper, hooksPath and hooks, receivepack, `.gitattributes` naming them all.
  No marker file appears, and the blob is the raw worktree bytes;
- a foreign remote is skipped; alternates are refused;
- repository discovery doesn't follow symlinks.

## What the runner needs from the protocol (sent to runner-server, 2026-12-13)

Agreed with runner-server, with their changes: take/ack/report/state, session tokens minted on start and
wake and renewed by the runner, a 401 for an expired session token on /mcp, the token valid until
the end job's ack, and create-only ended refs. See "Protocol as coded" once the client lands.

## headersHelper (from Claude Code's docs, 2026-12-13)

It runs on each connection (session start, reconnect), not per request and not on a TTL, and Claude
Code doesn't cache it. On a 401/403 from a tool call, Claude Code re-runs it, reconnects and retries
once. When the helper is the server's only source of Authorization, auth errors are retried anyway.
So an hour's token renewed in the background reaches the session **if /mcp answers 401 for an
expired token**. Helpers from plugin or project configs get env vars named
*TOKEN/SECRET/PASSWORD/KEY/AUTH* stripped, so the session nonce goes in the helper's command line,
in the MCP config the runner writes.

## The owner's first real run: what it needs to check

The fake harness follows the docs. These are the points where the docs are silent or ambiguous,
and only a real `claude` can settle them:
1. **Wake carries the flags.** The docs say not to repeat launch flags on `claude --resume <full-id> --bg`
   after a stop, and that resume may continue under a new ID (printing a `note:` line). The runner
   doesn't repeat them by default (configurable) and checks itself: if no headersHelper call arrives
   for the session's nonce within a minute of a wake, the plugin and MCP didn't come back, and it
   reports that.
2. Whether `--session-id <uuid>` works with `--bg` (the runner falls back to `claude agents --json`
   by cwd and start time).
3. Whether the sandbox lets the session reach the runner's Unix socket (`sandbox.network.allowUnixSockets`).
