# ci: runner notebook

Owned by ci-runner. Dated entries, newest last.

## 2026-12-09, ci-runner: first cut (githost branch `ci/runner`)

### Where it stands
`crates/runner` (lib + `githost-runner` binary) on githost branch `ci/runner`, rebased on main
b7e791d. `cargo test -p githost-runner`: 31 unit tests + 5 end-to-end tests against a fake
gateway in Rust (tests/e2e.rs), all passing. `acceptance:serve` builds it and starts it on
loopback, passing `--var RUNNER_URL:http://…` to wrangler; skipped when `RUNNER_URL` is set in
the environment (ci-gateway's fake-runner tests). Docs: githost `docs/CI.md`, section
"Workflow files: the supported subset". Dockerfile: `crates/runner/Dockerfile` (untested; no
Docker here).

### Layout
- `workflow/yaml.rs`: YAML → small tree with line numbers.
- `workflow/expr.rs`: `${{ }}` lexer, parser, evaluator, templates, `if:` conditions.
- `workflow/mod.rs`: the model and parser; every error `path:line: message`, all collected.
- `workflow/filter.rs`: GitHub filter-pattern globs (→ `regex`), push/PR trigger rules.
- `workflow/matrix.rs`: product, exclude, include per GitHub's documented rules.
- `git.rs`: fetch (smart HTTP v0), index, read workflows, tree diff, checkout with `.git`.
- `log.rs`: streaming masker, job log (parts ≤1 MiB ~1/s, whole ≤64 MiB + truncation note).
- `exec.rs`: process group, rlimits, sandbox probe/wrap.
- `job.rs`: one job: steps, commands, env/output/path/summary files, checkout, timeouts.
- `dispatch.rs`: fetch → workflows → triggers → plan (matrix) → register → DAG scheduler.
- `gateway.rs`: contract types + ureq client with retries (4 tries, backoff from 0.5 s).

### Decisions, with reasons
- **YAML: `saphyr` 0.4** (successor of yaml-rust, maintained, YAML 1.2, gives spans for line
  numbers, resolves anchors with an expansion budget, rejects duplicate keys). serde_yaml is
  deprecated; serde-based crates lose line numbers. YAML 1.2 reads `on:` as the string `on`;
  a `true:` key (YAML 1.1 tools) is also taken as `on`.
- **Git: ureq + hand-written v0 pkt-lines + gix-pack + gix odb**, not gix's clone. gix's
  HTTP transport pulls curl or reqwest; a stateless fetch of known commits is ~10 pkt-lines.
  Request: `want sha [want base]`, `deepen 1` (2 when a push has no `before`, to get the
  parent for `paths`), flush, `done`. The gateway's door allows reachable-sha1-in-want. With
  `deepen` the gateway sends it to the engine (not the streaming path); that is the cheap
  choice for big repos (one commit's objects, not all history). Pack indexed with
  `gix_pack::Bundle::write_to_directory`; checkout writes files from trees itself and builds
  `.git/index` with `gix::index::State::from_tree`, packs hard-linked into `.git/objects/pack`,
  plus `shallow`, so `git status` is clean and `git rev-parse HEAD` works in jobs.
- **`fetch-depth`** other than 1 refetches for that job at that depth (0 = all).
- **Masking**: a byte-stream masker holding back any tail that is a prefix of a secret;
  secrets longest first; multi-line secrets masked whole and per line. Tested at every split
  point. Lines are handled whole (workflow commands are line-based), so an `::add-mask::`
  line is consumed before anything of it is logged. Step names sent in status callbacks are
  masked too; job outputs containing a secret are dropped (as GitHub).
- **Job keys** `id` / `id (v1, v2)` (GitHub's default matrix names); rerun registers all keys
  and runs the named ones plus transitive dependents (contract amendment). Non-rerun jobs are
  seen as success with empty outputs by dependents (documented limit).
- **Invalid workflow** → one `(workflow)` job "Invalid workflow file", failed, log = errors.
  Also used for bad `workflow_dispatch` inputs.
- **Matrix expansion happens before registration** (contract needs job keys up front), so a
  matrix may use `github`, `inputs`, `vars` but not `needs` outputs (GitHub allows that).
- **Heartbeat** every 30 s while a job runs (ci-gateway's watchdog fails runs silent 10 min).
- Concurrency: `--jobs` (default min(cpus, 4)) slots across all dispatches.

### Sandboxing: what holds and what doesn't (measured on this machine, macOS 26.4)
- **macOS `sandbox-exec` is refused here**: `sandbox-exec: sandbox_apply: Operation not
  permitted` (exit 71), because the runner itself runs inside the agent session's Seatbelt
  sandbox, and Seatbelt profiles don't nest. The runner probes at start (runs a tiny write in
  the would-be sandbox) and falls back; every job log's header says which isolation applied:
  `Sandbox: none (/usr/bin/sandbox-exec refused: sandbox_apply: Operation not permitted)`.
  The profile it would apply (writes only in the job dir and /dev, no reads of /Users or the
  runner's data dir except the job dir, network loopback only unless
  `GITHOST_RUNNER_NETWORK=1`) is **untested** here for that reason. On an owner's plain
  terminal it may work; `GITHOST_RUNNER_SANDBOX=required` makes the runner refuse to start
  without one.
- **Linux bwrap**: code path exists (read-only /, writable job dir, tmpfs /tmp and over the
  runner data dir, unshare pid/ipc/uts/net, die-with-parent). **Untested**: no Linux here.
  In a Cloudflare Container user namespaces may be refused; the probe falls back.
- **What holds everywhere (tested)**: each step in its own process group; timeout and cancel
  send SIGTERM to the group, then SIGKILL after 2.5 s; a backgrounded grandchild that would
  `touch` a file 4 s later is dead (tests check the file never appears); all of a job's
  groups get SIGKILL when the job ends. Clean env (only PATH, USER/LOGNAME carried; HOME and
  TMPDIR inside the job dir). rlimits: CORE 0, CPU = remaining job time + 60 s, FSIZE 8 GiB
  (tested with 4 KiB: writes stop at 4096 bytes), NOFILE 4096. Limits are only lowered,
  never raised.
- **What does not hold without an OS sandbox**: a job can read anything the runner's user
  can (the owner's files, ~/.ssh where the session allows), write anywhere the user can,
  reach the network, and escape the process group with `setsid`/double-fork (then it
  outlives the job). RLIMIT_AS isn't enforced on macOS; RLIMIT_NPROC is per user, so it's
  only set on Linux when configured. Locally, treat CI jobs as running with the owner's
  rights. Production's isolation is the Container (one per dispatch, egress only to the
  gateway), plus bwrap if it works there.

### Measurements (debug build, this machine)
- e2e `push_end_to_end`: fetch + 5 jobs (2 matrix, checkout ×2, 7-step job) in 1.6 s.
- Full e2e suite 8.6 s (dominated by deliberate sleeps for timeout/cancel/kill checks).
- Masker over 70 MiB with no secrets: fast path (copies); with secrets it skips to the next
  byte that can start one.

### Dead ends
- Raw string `r#"…"#` around a workflow containing `"##` ends early: use `r###`.
- gix `odb::Handle` isn't `Sync`; the shared store wraps it in a Mutex.

### Open
- End to end with ci-gateway's real side once both land (they add a check).
- `paths` for PRs diff base..head directly, not merge-base (documented).

## 2026-12-10, ci-runner: ready for review

githost `ci/runner` ef6dffa, rebased on main d0f4db0 (ci/gateway landed). serve.mjs now
passes one `RUNNER_URL`: the runner serve started, or the one from the environment
(ci-gateway's fake-runner tests). Measured on ef6dffa: `cargo test --workspace` green (runner
31 unit + 5 e2e); test:api all passed, including ci-gateway's "ci: end to end with the real
runner" (workflow_dispatch → real runner → jobs, masked secret, check runs; 2.9 s); test:web
all passed; battery 55/55. An earlier 49/55 was the full disk (2 GiB free) plus an
overlapping orphaned run after the platform restart, not the runner.
Temp-dir rule from the lead: work in `mktemp -d "$TMPDIR/ci-runner-XXXX"`; never glob-delete in $TMPDIR.
