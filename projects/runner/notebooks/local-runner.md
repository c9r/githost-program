# The local runner (githostd)

*runner-local, from 2026-12-13. The design as built, why, measurements and dead ends. The protocol
is runner-lead's and runner-server's, and this notebook records what the runner needs from it.*

## Where it stands

- **Landed on githost main at 9818159f8** (2026-12-13); 0a97d55d4 stops a transcript upload at
  githost's 409 `{"final": true}` and bounds the loop: `crates/githostd`, binary `githostd`.
  It registers, takes and acks jobs, starts, wakes, renews, stops and retires sessions, keeps
  ended work, sweeps, reclaims, uploads transcripts and reconciles. It speaks the protocol on main
  (docs/api/runners.md, 93b736368). Tests: 3 unit, 6 ended-work, 4 end-to-end (about 45 s in all).
  Checked before landing: `cargo test -p githostd`, clippy clean, `cargo build --workspace`. Nothing
  outside the crate changed except the workspace member list and Cargo.lock.
- **Transcripts** follow product's cadence (951a7594b): sent when the file went quiet since the
  last tick (a turn's end, within about 15 s), every 30 s while it grows in a long turn, at once
  on sleep, and closed at the end. A quiet session sends nothing. The part count isn't the
  client's concern any more: githost merges small parts (runner-server, b5a58de41), and past 512 MiB
  it keeps the newest 512 MiB rather than refusing. A 413 now means only a piece over 4 MiB (the
  runner never sends one) or the part guard, and it stops that session's transcript with a record.
  History: a fixed 30 s cadence ran into the 20,000-part cap after about 7 days, and 64 KiB pieces
  made the live tail lag up to 10 minutes. runner-lead's ruling: the cadence belongs to the live
  tail, and the size belongs to storage.
- **Joining a runner made on the web** (for runner-ui's New runner page): `githostd join --host <url>`
  reads the runner token from stdin (pasted with echo off, or piped), so it never sits in shell
  history or the process list. It checks the token with `GET /api/runner` before writing
  `config.json` (capacity from githost) and `runner-token` (0600). Then `githostd run`. `register`
  remains for a person who'd rather create the runner from the command line.
- **Commit identity** (platform 992f5ab6/d22c1df0): jobs always carry the agent's name and
  `<id>+<login>@noreply.<host>`. The `@agents.invalid` fallback is gone, and ended-work commits are
  authored by the agent's name. A session taken back after a restart learns them from its next job.
- **Session tokens are on githost main** (411a5cb23, reviewed by plat-retire): `gha_…`, an hour
  long, usable for git, the API and /mcp through stopping, 401 once ended. They can't create or
  rotate tokens but can make child agents (by design; docs/api/runners.md). The wire matches
  githostd. Still to come from runner-server, in order: the ended/<login>/<time> create-only rule
  in can.ts; `by` on jobs and `kept` entries with result and notes (my asks); the real-binary e2e;
  transcript retention.
- **Not yet:** device-flow registration (`register` takes a person's token in `$GITHOST_TOKEN`);
  the runner token in the OS keychain (it's in `<home>/runner-token`, mode 0600); `githostd
  install` (launchd/systemd); Claude-cloud sessions.

## After the owner's second run: a session's environment (2026-12-14)

**What it found** (runner-lead, from owner-side): a `claude --bg` session takes its environment
from Claude Code's shared daemon, the process whoever first ran `claude --bg` on the login
started, not from githostd. On the owner's machine that was an agent-programs session, so the
agent saw another agent's TMPDIR (here-documents failed: zsh's temp file went to a folder its
sandbox can't write), `AI_AGENT`, `PROGRAM_BROWSER` and git config. Only the settings `env`
reaches the session whatever the daemon's is, and it can set a variable but not unset one.

**What githostd does** (githost `crates/githostd/src/session_env.rs`; each variable carries its
why in the code): it assumes a dirty daemon and sets through the settings env:

- TMPDIR, CLAUDE_CODE_TMPDIR, XDG_RUNTIME_DIR and TMPPREFIX (zsh's here-documents) under
  `<home>/tmp/<session>`.
- CLAUDE_ENV_FILE at an empty file of the session's own (Claude Code sources it before each
  command, so another's would run in this session).
- GIT_CONFIG_GLOBAL at a per-session file holding `push.default=current`, and
  GIT_CONFIG_NOSYSTEM=1. With `push.default=current` a plain `git push` needs no upstream, so the
  agent needn't `-u` (which writes `.git/config`, refused by the sandbox: the second run's lock
  warning). `credential.helper` is cleared (an empty value resets the list) before githost's own,
  so a keychain or system helper is never asked.
- XDG_CONFIG/CACHE/DATA/STATE_HOME inside the agent's folder.
- The person's own PATH, HOME, USER, LOGNAME, SHELL, LANG, LC_ALL, CARGO_HOME and RUSTUP_HOME, as
  githostd sees them.
- Blanked (set empty): AI_AGENT, PROGRAM_BROWSER, PROGRAM_WEBKIT, PROGRAM_WEBKIT_PLAYWRIGHT,
  GIT_ASKPASS, SSH_ASKPASS, GIT_SSH, GIT_SSH_COMMAND, and whatever `blank_env` in config.json adds.

**Known edges** (written in session_env.rs too):

- A variable githostd doesn't know about passes through from the daemon. The daemon's
  environment is the person's to keep clean; `blank_env` covers what they find.
- Empty isn't unset. A program that tests whether a variable is set rather than non-empty still
  sees it. Capability URLs such as PROGRAM_BROWSER are harmless empty, but nothing can remove them.
- GIT_DIR, GIT_WORK_TREE, GIT_INDEX_FILE and the like aren't blanked: git reads an empty value as
  a path and breaks. If the daemon carries one, every git command in the session is misdirected.
  The cure is at the source: start the daemon from a clean shell (or have Claude Code start
  sessions from a clean environment, which only Claude Code can do).

**Tested:** the fake takes a `daemonEnv` knob, spread over its own environment before the
settings env, as the real daemon does. e2e test 1 runs under one that leaks TMPDIR, TMPPREFIX,
CLAUDE_ENV_FILE, GIT_CONFIG_GLOBAL, XDG_CONFIG_HOME, AI_AGENT and PROGRAM_BROWSER, and the agent's
`env > env-seen.txt` must show none of the leaks, its own TMPDIR, and the blanks. Mutation: with
the session_env insert taken out, test 1 fails (the TMPPREFIX assertion).

**The trust write** raced live sessions, which rewrite `~/.claude.json` whole and often. It is now
a merge: read, add the one key, write a copy, read the file again just before the rename, and
start over from the new contents if it changed (8 tries, then refuse with a message). That
narrows the race to the instant between the last read and the rename. Nothing closes it: Claude
Code documents no lock githostd could share, and no command that sets a folder's trust. A unit test writes the file between the merge and the rename and
checks that the session's write survives, and that a file that never settles is left alone.

**Small items:**

- Retiring an owner's last agent left `agents/owner1/` empty. `disk::remove` now climbs and
  removes empty parent folders up to the agents' root, never the root itself (unit test).
- "stopped reads as done" in `claude agents` doesn't touch reconcile: githostd marks its own
  sessions asleep or ended itself, and a row whose process is gone reads as not alive whatever
  its state says.

**The fake takes deliveries now** (2026-12-14). notify's wake rewrite (3925227b) wakes only an
agent whose deliveries have been taken from: with no take, "no session to wake". githost's plugin
long-polls `take_delivery`, but the fake never did, so the served e2e's mention wake timed out on
40bec4f94. With `--plugin-dir` and the script's `takesDeliveries`, the fake takes and acks once
through githost's MCP at each turn's start and end. The served test names `plugins/githost` as
`plugin_dir`, as a person's config does. All 11 served checks pass on 40bec4f94 with it (landed as
28b4c4ead), and the mention wake took 56 s, against notify's "about 60 s after the last take".

**Teardown stops every process group** (2026-12-14, on githost main at 15361d5f1). The machine ran
out of loopback ports when serves' children outlived the commands that started them. In the
served e2e, `stopGroup` now waits for the whole group, not only its leader (pnpm can exit before
the workerd it started), and kills what's left after 20 s. The fake records every group it starts
(sessions, and what they leave running) in `<CLAUDE_CONFIG_DIR>/fake/groups`, and `claude reap`
kills each. A group kill can't reach an unrelated process unless the pid was reused as a group
leader. The served e2e reaps after stopping githostd, and on SIGINT, SIGTERM or SIGHUP it kills
every group synchronously. The cargo e2e's `Runner` reaps on drop. Checked: reap kills a
stay-alive session and its leftover; a failed served run left all 8 of its groups gone and nothing
on its serve port. SIGKILL of the test itself still leaves its children: nothing can run then.

**A reconcile race on githost's side** (sent to runner-server, 2026-12-14). Leasing a wake job
moves the session to running, and a report githostd snapshotted just before the take moves it
back to asleep (`reconcile`'s first loop checks for no job in flight; its second loop does). The
served check "wake (the act)" failed on it once: it saw "asleep again" before the resumed turn
existed. githostd can't close it alone, since its snapshot can predate the lease.

**What githostd relies on from Workers, checked against Cloudflare's docs** (2026-12-14: the
Workers and Durable Objects limits pages, modified 2026-11-25 and 2026-11-13; the changelog URL
returned a 404). githostd is Rust over HTTP and uses no Workers API, so only three behaviors
matter:

- **The long-poll take** (25 s wait, 90 s client timeout). Workers: "HTTP request | No limit" while
  the client stays connected. A Durable Object has no hard wall-time limit while a request is in
  flight, and waiting costs no CPU. A runtime update gives open requests up to 20 minutes, but
  crashes can cut them sooner. githostd treats a dropped take as an error, backs off and takes
  again, and the job's lease is githost's to re-offer.
- **Transcript uploads** go in pieces of at most 4 MiB, githost's own limit. The platform's body
  limit depends on the domain's plan: 100 MB on Free and Pro, more above.
- **401 timing** for session tokens is githost's own logic (the token's hour and the end of a
  session), not a Workers behavior.

Nothing departs from Cloudflare's guidance here.

## After the owner's first real run (2026-12-14)

The owner's side ran githostd at 35c76b39b with a real `claude` (owner-side/convergence,
notes/runner-first-run.md). It worked end to end, and five things were wrong. What githostd does
about each (branch runner-local/first-run until it lands):
- **git couldn't reach githost from the sandbox.** It failed at connect, with no violation block,
  and the agent fell back to MCP `commit_files`. The session settings now carry
  `sandbox.network.allowedDomains: ["<host>:<port>"]` (plus `127.0.0.1:<port>` for `localhost`),
  and on loopback `allowLocalBinding: true`. That's the documented macOS fix (sandbox-troubleshooting),
  and it opens every localhost port to the session: a known edge of githost on the same machine,
  absent for a remote githost. **Known edge (runner-lead, 2026-12-14):** on the owner's machine,
  every agent session can then reach every loopback service: agent-programs' daemon on 7711, the
  dogfood instance, and other agents' test serves. That's no worse than agents reach today, but it
  isn't what the session needs. What would close it: githost on a non-loopback address (a LAN
  address, or a hostname resolving off loopback), so `allowedDomains` with `host:port` is enough
  and `allowLocalBinding` stays off. Or a per-port localhost rule, if Claude Code adds one: as of
  2026-12-14 its docs document only the all-ports setting (sandbox-troubleshooting).
- **Sleep came an hour late.** Claude Code keeps a finished, unattached background session's
  process for about an hour, and githostd only saw sleep when the process went. Now
  `idle_sleep_secs` (default 300): when the harness row says it isn't working (`state` isn't
  `working` and `status` isn't `busy`) **and** the transcript has been quiet that long, githostd
  runs `claude stop`, sweeps, and marks it asleep. The row comes first, so a 20-minute build
  mid-turn (working, transcript quiet) is never stopped. A test checks exactly that, and a
  mutation check showed the row test is what protects it. Deliveries reach a running session
  anyway, so the 5 minutes lose nothing.
- **Workspace trust failed the first start.** `githostd trust` sets
  `projects[<agents root>].hasTrustDialogAccepted` in the person's `.claude.json` (in
  `$CLAUDE_CONFIG_DIR` when set). It changes only that key, prints what it changed and keeps a copy
  of the file as it was (`.claude.json.githostd-backup`). It refuses when the file is missing (Claude
  Code hasn't run) or isn't JSON. `register` and `join` run it, unless given `--no-trust`. `run`
  warns, to the record and to githost, when the root isn't trusted. Trusting a folder outside a
  repository covers its subfolders (documented, and the owner confirmed it).
- **The person's plugins and sandbox paths reached the session.** Launches now pass
  `--setting-sources project,local` (no `user`: no user plugins, hooks, permissions or sandbox
  paths) and `--strict-mcp-config` (githost's MCP server only). Both are configurable
  (`setting_sources`, `strict_mcp`). The folder's own `.claude/` is a settings source the agent could
  write, so the sandbox has `denyWrite` on it.
- **Smaller ones.** zsh here-documents failed in the sandbox: `TMPPREFIX` now points into a
  per-session temporary folder (`<home>/tmp/<session>`, writable in the sandbox, removed at the end).
  A failed start removes its session files (which held the nonce) and leaves the folder's kept
  state as it was, instead of marking it unkept. The prompt says nobody watches the terminal: ask
  on githost, then end the turn (both turns in the run ended in unanswered questions). The ended
  snapshot stays the folder as it was, with no fetch: running git in the agent's repo would run
  config the agent controls. When githost's copy of the folder's branch has commits the clone
  lacks, the snapshot gets a note saying so. runner-lead agreed.
- **Not githostd's:** the mention-wake recheck (notify), the bare session id in an MCP push's
  provenance, and the transcript's completeness header (runner-server, both fixed on its branch).
  githost's MCP has no tool to open a pull request.

### What the e2e can and can't stand in for

The Rust e2e and the served e2e run a fake `claude` built from Claude Code's docs, in a sandbox that
refuses Unix sockets (so the helpers use loopback TCP), with a 1 s tick. Since the first run, the
fake also does what bit there:
- it refuses an untrusted folder, as `claude --bg` does;
- its "sandbox" refuses git to githost unless the session settings allow githost's host:port (and
  `allowLocalBinding` on loopback); a mutation check showed the push test fails without it;
- `stayAlive` keeps a finished session's process alive, `done` and idle, until stopped;
- `busyMs` holds a turn `working` with a quiet transcript.

What it can't stand in for: Claude Code's real sandbox (whether these settings really let git
through, and what else they let through), whether `--setting-sources` and `--strict-mcp-config`
really keep the person's things out, the Unix socket from inside the sandbox, real row states and
lifetimes, real trust semantics, and the classifier under `auto`. Those are the owner's runs' to
check. The second run's list (first-run.md) is built around them.

## Resuming a stopped agent (V8a; githostd side on main at c1c66d726, 2026-12-14)

Starting a stopped agent again continues its conversation when its runner still holds it. Agreed
with runner-server and runner-lead: a new job kind `resume` {session (new), resumes (old),
native_id (old), agent, goal, message, by, repos}, not a wake on an ended session. Waking an
ended session would break "ended is final" and the one-live-session rule that tokens depend on,
and wouldn't record the new start. githostd runs `claude --resume <native_id> --bg "<prompt>"` in
the agent's folder. The ack adds `resumed: true`, or `resumed: false` and `why` when it started
fresh in the same folder ("no native id on the job", "its folder was reclaimed", "no conversation
<id> in its folder", "claude couldn't resume it: …").
- **Credentials:** a resume after a stop reuses the old launch's `--settings`/`--mcp-config`
  paths, so githostd writes the new session's settings and nonce at the old session's path
  (`files_of`). A mutation test showed the MCP gets no token without this.
- **Transcript:** the new session's transcript starts at the resume. `transcript_base` is the
  file's length then, so the stopped session's lines aren't sent twice.
- **How long memory lasts:** until githostd reclaims the folder, which happens only under low disk
  (below `min_free_bytes`, oldest first, never within a day of the stop), or at retire.
- **Known edge:** a resumed session adopted after githostd lost `state.json` doesn't know its
  `transcript_base`, and would re-send the earlier lines.
- The first run's item 8b checks it with a real `claude`.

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

## How it works (as landed)

- **Files** under `<home>` (`~/.githostd`): `config.json` (host, capacity, claude, plugin_dir,
  permission_mode, resume_repeats_flags, pass_env, min_free_bytes, reclaim_grace_secs, transcripts,
  helper, tick/report/wake-check seconds), `runner-token`, `state.json` (the sessions it started:
  githost id, native ids, nonce, folder, running/asleep, transcript offset), `records.jsonl`
  (every job, sweep, reclaim and warning), `sessions/<id>/{settings,mcp}.json`, and
  `agents/<login>/`, the agent's folder kept across its sessions.
- **Loop.** One thread long-polls `jobs/take` (25 s) and does each job, then acks it. A ticker
  (15 s) lists `claude agents --json --all` and posts `state` on every running↔asleep change
  (sweeping on sleep). It also uploads transcripts, renews tokens with under 10 minutes left,
  runs the wake check, reclaims under disk pressure, and reports every 5 minutes. Jobs and ticks
  take turns. SIGTERM/SIGINT stop the runner, and the sessions keep running under Claude Code's
  supervisor.
- **Start:** refuse past capacity (only running sessions count; asleep ones cost disk only) or
  below `min_free_bytes` (after trying a reclaim). Make the folder, mint the token, clone the
  job's repos, write the session's settings and MCP config, and run `claude --bg <prompt>
  --session-id <uuid> --name <login> --no-chrome [--permission-mode] --settings --mcp-config
  [--plugin-dir]` in the folder, with an environment built from PATH, HOME, USER, LOGNAME, SHELL,
  LANG, LC_ALL, TMPDIR and CLAUDE_CONFIG_DIR, plus `pass_env`. Never CLAUDECODE, CLAUDE_CODE_* or
  AI_AGENT. The prompt is "Begin. You are <login> on githost (<host>)", the goal, and the starter's
  words labeled as theirs.
- **Settings the runner writes** (handover §1): `autoMemoryEnabled: false`, `worktree.bgIsolation:
  "none"`, `sandbox.enabled` with `filesystem.allowWrite: [folder]` and
  `network.allowUnixSockets: [socket]`, and `env` holding GITHOST_URL, GITHOST_AGENT,
  GITHOST_SESSION (the nonce), the agent as git author and committer, and the credential helper as
  `GIT_CONFIG_KEY_0=credential.<host>.helper`. No token anywhere in a file (the e2e test asserts it).
- **Wake:** `claude --resume <full id> --bg`, without repeating flags unless
  `resume_repeats_flags`. It follows a `note:` line naming a copy's new id.
- **Stop, fresh, retire:** `claude stop`, sweep, keep work, close the transcript, then ack. Retire
  removes the folder only if every repository's work was kept (pushed, or nothing to push).
  Otherwise it acks `ok: false`, names the folder and leaves it.
- **Restart without a record** (with runner-lead and runner-server, 2026-12-13): githost is the
  record of what's asleep. At start githostd reads `GET /api/runner`, takes back every running or
  asleep session whose folder and conversation (a `claude agents` row, or the transcript file) are
  here, and reports as `ended`, with the why, any it can't resume. A wake for a session it doesn't
  hold is reported ended once, rather than failing every wake. githost ends a session only when
  told (93b736368).

## Known edges

- **The nonce is readable by the same user** (runner-lead, 2026-12-13). It travels on the
  helpers' command lines (in the MCP config's `headersHelper` and git's credential helper) and in
  the session's environment. Any process of the same uid that can list process arguments, such
  as another agent's session whose sandbox lets it run `ps`, could read it and ask the runner for
  that session's token. The Unix socket's uid check doesn't separate them, since every agent runs
  as the person. Mitigated today because agents' sandboxes hide other processes (measured here:
  `ps` is "operation not permitted", and a sandboxed command sees only its own children). What
  would close it: give each session a helper secret in a file only its own sandbox can read
  (inside its folder, or `sessions/<id>/` with the sandbox's `allowRead` naming only its own).
  The helper would read the file rather than take the nonce as an argument, and the sandbox
  would deny reading other agents' folders (`sandbox.filesystem.denyRead` on the runner's root,
  except the agent's own folder).
- A leftover process that leaves the folder and names nothing in it escapes the sweep on macOS
  (see below).

## Dead ends and surprises (2026-12-13)

- **The process environment is hidden on macOS 26.** `KERN_PROCARGS2` returns another process's
  argv but not its environment (measured: 29 bytes, argv only, for a child of the same user).
  The nonce in the environment can't mark a leftover there, so the sweep matches by working
  directory inside the folder, or an absolute argument inside it, and by the nonce where the OS
  shows it (Linux `/proc/<pid>/environ`). A process with a controlling terminal is matched only by
  the nonce, so a person's shell `cd`'d into an agent's folder is never killed. A leftover that
  `cd`s out of the folder and names nothing in it escapes the sweep. The fix for that is a process
  group or a per-session launchd job, and it's worth doing if the first runs show it happening.
- **Agents' sandboxes here refuse to bind Unix sockets** (EPERM in `/tmp/claude` and `$TMPDIR`).
  githostd's tests therefore use the helper's fallback, `helper: "tcp:127.0.0.1:0"` (the port is
  chosen once and reused across restarts, so sessions started before a restart still reach it).
  Over TCP the nonce alone identifies the session, while the Unix socket also checks the peer's uid.
  The owner's machine uses the Unix socket.
- `waitpid` in the sweep reaps leftovers that are the runner's own children, so a test that
  `try_wait`s afterwards gets ECHILD. That was the test's fault, not the sweep's.

## Tests (crates/githostd/tests)

- `fake-claude.ts`: `claude --bg`, `--resume <id> --bg` (flags carried; exits 1 on config flags
  to a running session; the `resumeCopy` knob continues as a copy with a `note:` line), `stop`,
  `agents --json [--all]`. Each session process writes its transcript where Claude Code does,
  runs the MCP config's headersHelper as a connection would, follows `.fake-claude.json` (write
  files, run git, leave a process running) and exits when idle. It refuses to run without
  `CLAUDE_CONFIG_DIR`, so it never touches a real `~/.claude`.
- `support/mod.rs`: a fake githost. The runner API is a scripted job queue that tracks sessions
  as the runner queue does and serves `GET /api/runner`. Git is real (`receive-pack
  --stateless-rpc`, `receive.fsckObjects`), behind Basic auth that accepts the minted session tokens.
- `e2e.rs` runs the real binary. (1) Start with goal and message: the session's git push
  authenticates through the credential helper, the commit is authored as the agent, the settings
  are checked, it sleeps and the leftover `sleep 300` is swept and dead, the transcript (showing
  the MCP got its token) reaches githost. Then wake (the MCP reconnects), stop (the uncommitted
  file is on `ended/alice/<time>`, the message says who stopped it, the transcript is closed),
  retire (the folder is gone, bytes reclaimed). (2) A wake that continues as a copy is followed
  to its new id. A woken session that never asks for its token is reported, with the
  `resume_repeats_flags` hint. (3) A full disk and an unsafe login are refused. (4) A restart with
  `state.json` deleted takes back the asleep session from githost, wakes it as a resume (the same
  conversation, run 2) and reports ended one whose folder isn't here.

## The served e2e (tests/runner/githostd.ts; 2026-12-14)

githostd against a real githost: `node tests/runner/githostd.ts --serve` serves its own host in one
serve slot (or `PORT=… ACCEPTANCE_TOKEN=…` against one already serving), builds githostd, and does
everything as the person would, through the public API, with the fake claude as the harness:

1. The admin makes a person (`POST /api/users`). The person makes a repository (`POST
   /api/v3/user/repos`) and an agent (`POST /api/v3/user/agents`) with a grant of that repository
   and `refs/heads/topic` only, adds it as a collaborator with push, and mints it a token for the
   test's own checks (the session never sees it).
2. `githostd register` with the person's token, then `githostd run` (helpers on loopback TCP, since
   the sandbox refuses Unix sockets; tick 1 s).
3. The start act with `repos` and a message: running; githostd cloned the repository; the session
   pushed `topic` with its session token through githostd's credential helper; the push's
   provenance names `<host>/agents/<agent>/sessions/<id>`; its MCP took the token (an initialize
   probe answered 200); the prompt says "From <person>, who started you".
4. Idle: asleep, the `sleep 600` it left swept with a record, the transcript on githost.
5. The wake act, then a mention by the person in an issue: githost wakes it on its own.
6. The stop act: ended by the person; the uncommitted file is on `ended/<agent>/<time>`, authored by
   the agent and committed by githostd. Create-only, at the push level (plat-retire's ask): the
   agent's force push to the same ref and its delete are refused and the ref hasn't moved; a push
   outside its grant is refused. The transcript is complete.
7. The retire act: the folder is gone, with a `retired` reclaim record.

**Green on githost main at 35c76b39b** (landed with it; all 10 checks, twice in a row, about 30 s once serving). Run it when a change touches githostd or the runner protocol.

History: the first runs waited for a slot (6/6 held machine-wide) and were restarted to pick up
runner-server's mains. One failed because serve on 9e973a741 didn't build the MCP views when the
install had skipped its prebuild (`--ignore-scripts`). Main builds them in serve now.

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

The exact steps are in `projects/runner/first-run.md` (2026-12-14). This section is the reasoning behind them.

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
   If it doesn't, set `"helper": "tcp:127.0.0.1:0"` in config.json and check that the sandbox
   lets the session reach loopback.
4. That `claude agents --json --all` still lists a session whose process exited for idleness (the
   runner reads a missing row as asleep, never as gone, but the short id for `claude stop` comes
   from the row).
5. Whether user-level plugins load in a background session beside `--plugin-dir` (E27 wants only
   the allowlisted one). The runner passes only githost's, and doesn't yet turn others off.
6. Whether `--name <login>` with a `/` in it (scoped agents) is accepted.

7. (done: b5a58de41 and 951a7594b) **Before the run, on main:** runner-server's transcript change
   (merging small parts, or a bytes-only cap), and githostd back on product's live cadence
   (runner-lead, 2026-12-14). The
   rule: send when the transcript file stopped growing since the last tick (a turn's end, within
   about 15 s), every 30 s while it grows, and at once on sleep and at the end. Until then main
   sends at 64 KiB or after 10 quiet minutes, so the run page can lag a quiet session by 10 minutes.

**What the run needs, in order:** githost serving with the runner protocol and session tokens
(on main since 411a5cb23) and the ended-ref rule (next from runner-server: without it, a scoped
agent's ended-work push may be refused by its ref grant, and the ack says so);
the owner signed in to `claude` on the machine. Then:
- New runner on githost's Settings → Runners (capacity 1), then `githostd join --host <githost>`
  and paste the token (or `GITHOST_TOKEN=<owner's token> githostd register --host <githost> --name
  <machine> --capacity 1`)
- in `~/.githostd/config.json`, `plugin_dir` set to githost's `plugins/githost` and, if the
  program's agents run that way, `permission_mode`
- `githostd run` in a terminal
- one start job, enqueued for a throwaway agent with a repository
Then watch `records.jsonl`, `githostd status` and the session in `claude agents`. Check items 1–6
above, then stop the agent and look for its `ended/<agent>/<time>` branch.
