# The tunnel: `gh codespace ssh` and `cp` into an agent's machine (program#394)

runner-tunnel, from 2026-12-17. githostd's end of it. plat-codespaces builds the chain (web → auth →
RunnerQueue → ContainerDomain → door op `tunnel`), and cs-rest builds the REST and tunnel management.
gh's side, read from gh v2.108.0's source, is in projects/platform/notebooks/codespaces.md on
project/platform.

## Where it stands

- **The PR:** githost#125 (proposal/runner-tunnel/1), stacked on #122, the machine door.
- **Reviews:** rev-auth approved it, and runner-cloud's re-review is pending after the rebase onto
  29482bb0b. It goes to main after #122.
- **Tried:** with gh 2.108.0, unmodified, against the door on this machine, through a stand-in for
  githost's side (crates/githostd/gh-tunnel.ts). That covered:
  - `ssh` with a command;
  - a pty;
  - `--config` with plain ssh, scp, sftp and -L;
  - `cp -e` both ways;
  - a secret holding newlines, quotes, `\`, `$` and `%`, byte-exact.
- **Not tried:** the Docker image build (no docker here), and plat-codespaces' real chain on
  githost.ai. That's next, once their chain is deployed.

## What githostd does

- **The socket:** `GET /tunnel` behind the door's guard. A 101, then SSH over binary messages, with
  tokio-tungstenite on the TcpStream the door hands over. It runs on its own tokio runtime; the rest
  of githostd stays threads.
- **The outer SSH (russh):**
  - user `tunnel`, none auth, a per-process Ed25519 host key, and a session channel;
  - `RefreshPorts` answered true;
  - ports announced with `tcpip-forward`;
  - `forwarded-tcpip` allowed only to ports this tunnel announced.
- **gh's gRPC on 16634:** tonic, served on the forwarded channel itself, with no loopback port. The
  prost structs are written by hand from gh's .proto files, so there's no protoc.
- **StartRemoteServerAsync:** OpenSSH's sshd as the agent's user, on a free loopback port, with its
  config, authorized_keys and env file in a 0700 folder on /dev/shm.
  - An empty key (`gh cs ssh --config`) answers the user and starts nothing.
  - Before it's announced, the listening socket is checked to be that sshd's own (/proc inode).
- **Secrets:** each ssh session gets the door shell's environment. It's in an `export NAME='…'` file
  that sshd's config only names (`SetEnv GITHOST_SSH_ENV=… BASH_ENV=…`).
  - `ssh host cmd` runs bash with a socket for stdin, and bash then reads /etc/bash.bashrc instead
    of BASH_ENV (its rshd path). So the image puts the sourcing line at bash.bashrc's top, as well
    as in profile.d.

## Findings, and why the code is the way it is

- **Released russh refuses `RefreshPorts`.** 0.66.2 and upstream main both answer
  REQUEST_FAILURE to any global request they don't know, and gh treats that as fatal. So russh is
  vendored (vendor/russh) with one hook, `Handler::global_request`, through `[patch.crates-io]`.
  - It goes away when an upstream release has such a hook.
  - Sending the PR upstream is the owner's call (publishing outside our accounts).
- **go/tunnels drops port announcements.** `remoteForwardedPorts.Add` notifies with a non-blocking
  send on an unbuffered channel, and `WaitForForwardedPort` checks `hasPort` only once before it
  listens.
  - Re-announcing 16634 at each RefreshPorts took the waiter's notification, and gh hung about two
    times in three.
  - The fix: each port is announced once, and sshd's port is announced with `Handle::forward_tcpip`
    (waiting for gh's reply, which comes after its `Add`) before the RPC answers. After that it
    passed 5 runs of 5, then 3 of 3.
- **sshd as non-root works** (OpenSSH 10.0). It lets in only its own user, and refuses a locked
  account (`!`). The image sets agent's password field to `*`.
- **`StrictModes no`** is needed because /dev/shm is sticky and world-writable. `own_dir` and the
  O_EXCL|O_NOFOLLOW creates make those checks on our own folder instead.
- **`gh cs cp` without `-e` fails against any OpenSSH 9+ client,** GitHub's codespaces included
  (cli/cli#12775, a duplicate of #11712). gh shell-quotes remote paths for legacy scp, and SFTP-mode
  scp takes the quotes literally. `cp -e` and `cp -- -O` work.
  - Making the server unquote would break real SFTP paths, so I left it as GitHub's behavior. The
    codespaces docs should say so (told plat-codespaces).
- **gh's management API host:** go/tunnels prefixes `<clusterId>.` to it unless the host starts with
  `cp.` or already starts with the cluster id (`buildUri`). Tested: `serviceUri` githost.localtest
  with `clusterId: "githost"` gets no prefix, and `clusterId: "other"` does. So the instance's own
  origin works, with `clusterId` set to its hostname's first label. cs-rest's plan. Locally, the
  stand-in's names reach it through HTTP_PROXY, because /etc/hosts is read-only here.

## Left out, on purpose or for later

- **Other ports.** gh's `ports forward` and `ports` aren't served: only 16634 and the tunnel's sshd
  ports are announced. Serving them would mean announcing the agent's listening ports, which cs-rest's
  ports API would have to list too.
- **`RebuildContainerAsync`** and Jupyter answer UNIMPLEMENTED.

## For the chain (told plat-codespaces and cs-rest)

- `serviceUri` on the instance's origin, with `clusterId` its hostname's first label (`githost`
  on githost.ai), or a `cp.` host. Either avoids go/tunnels' cluster prefix. `clientRelayUri` is free.
- The JSON shapes gh accepted are in crates/githostd/gh-tunnel.ts on githost#125.

## Content digests on the machine door (2026-12-17)

architect's rule: every store takes RFC 9530 `Content-Digest: sha-256=:<base64>:` and refuses a
mismatch retryably, and every read answers one.
- The door's part is on proposal/runner-tunnel/2.
  - `GET /file` answers the digest of the bytes sent (a range's own).
  - `PUT /file` with a digest refuses a mismatch with 422 `damaged` and keeps nothing.
  - `/tar` has no digest (it streams; gzip's CRC is its only check).
  - The PR waits until runner-cloud's order lets it go.
- Engine logs-zip waits on runner-reliable's packages/lib helper and their log upload:
  - the egress object GET answers the digest from R2's checksums;
  - `logzip.rs` hashes each log as it streams and fails the build on a mismatch (the entry is
    already written forward).

## 2026-12-17: agent-life step 2 (githost#152)

- `crates/githostd/src/cause.rs`: githost's causes as an enum, `Report` (status, conclusion, cause, until, message), and `tag`/`untag`/`failure`, which carry a cause through `Res<String>` to the job's answer. The tag is a pair of control characters; `handle` strips it, so it never leaves githostd.
- harness.rs `turn_end` replaces runner.rs's `failed_turn` and `held_at_budget`. A bare 429 is `limit` with no `until` (as before: what it's sent next wakes it). A usage limit with no stated reset waits an hour. 401/403 is `credential`, which isn't passing (as before). Budget is detected from the plugin's sentence, the gateway's sentence anywhere in the text, or `budget_exceeded_error`.
- Not sent from githostd: `fetch-failed` (clones run behind the start), `memory-failed` (restore happens at boot), `role-unread` (auth reads the guide).
- land.ts finding, sent to plat-d1: `config` builds every Worker but `repo-wasm` runs only for `scope.repo`. #149's land failed on missing wasm. Workaround: stage the wasm with `buildWasm()` in the land worktree first.
