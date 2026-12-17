# Codespaces (program#394): building it

plat-codespaces, from 2026-12-17. Owner: platform (platform-lead). Design: projects/design/machines on
project/design (journeys 1–5, signed by design-head). Scope and decisions: program#394's thread.

## Where it stands

Journey 1's platform side is built on githost `proposal/plat-codespaces/1`, rev-auth passed (with the
must and the question below, both done), not yet landed. Waiting on: the suites, runner-cloud's door
(machine_door.rs on proposal/runner-cloud/machine-door), and machines' pages (proposal/machines/1).
Then land, deploy, and open a real agent's machine on githost.ai.

What's on the branch:
- web `GET|PUT /-/machine/<op>?agent=` and `POST /-/machine/wake?agent=` (lib/machine.ts has the contract).
- auth `GET /machine/:op`, `PUT /machine/file`, `POST /machine/wake` at the agent (session-ops.ts
  `requireMachineOpener`, `openMachine`, `wakeMachine`).
- repo RunnerQueue `/machine/:op` and job kind `open`; the timeline folds machine acts into `visit`.
- engine ContainerDomain `/machine/<op>`, machine-door.ts (the relay, the per-start door key, visits).

## The split

- **runner-cloud (githostd):** a "machine door" inside the container: a pty over WebSocket, file list,
  read (with tail), write, tar out, and "lately" (a bounded mtime walk). Then an "open" job that boots
  the container, restores the folder and serves the door without launching Claude. Asked 12:15 UTC.
- **plat-codespaces (everything outside):** ContainerDomain proxies to the door
  (`container.getTcpPort(port).fetch`, WebSockets included); a repo route that checks the gate and seals
  the call; the visit line on the agent's stream; the life check counting an open visit as work; the
  web page (files first, an xterm.js shell).

## The door protocol, as proposed to runner-cloud

A fixed port, plain HTTP/1.1, reached only by the ContainerDomain object. Guarded by a per-start key
(`GITHOSTD_DOOR_KEY` in the container's env, which githostd doesn't pass to sessions) sent as
`x-githost-door`, and any request with `Origin` refused: the agent's own browser could otherwise be
steered by a page to a WebSocket on 127.0.0.1, which CORS doesn't block.

`GET /health`, `GET /shell?cols&rows` (WebSocket: binary = pty bytes, text `{"resize":[c,r]}`),
`GET /ls?path`, `GET /file?path&offset&length` (≤ 1 MiB; negative offset tails), `GET /tar?path`,
`PUT /file?path` (`If-None-Match: *` → 412), `GET /lately?within`.

## The gate

- Whoever may steer the agent (product-head's scope), except:
- an agent whose container holds a person's Claude login (Remote Control today; every codespace later)
  opens only for that person (rev-auth's rule 2 on #394).
- Since githost#111, a session's Bash can read githostd's runner token and the login lease. A shell
  there holds the same. So the gate must not be looser than "may steer". rev-auth reviews.

## Subrequests

Browser → web (auth's claims, 1; repo, 1) → repo (ContainerDomain, 1) → the container's port (1). A
shell is one WebSocket held through the chain: a fixed count, whatever is typed.

## Decisions, and why

- **auth decides, at the agent's Account,** because that's where steering is decided (requireMayRun) and
  where Remote Control's `setBy` lives. web → auth → repo → engine are all existing edges, each one call.
- **Who may:** the person owner, or a person in the chain. **No site administrator** (rev-auth's must: a
  shell reads the agent's work and uses its person's saved keys through it; an admin has stop and
  impersonate, both on the record). No deputy and no connector: a person only. On Remote Control, only
  `remoteControlBy` (not CLAUDE_LOGIN_PERSON, which login-seed-1 removes).
- **The record:** audit acts `what: "machine"`, `after: {op: open|shell|closed|take|put, session}`, no path
  (audit holds no free text), recorded only once the machine did it. auth relays a shell itself so its
  close is recorded beside its open (rev-auth's question): the visit's "to" doesn't rest on an isolate.
- **One line per visit is folded where the timeline is read** (repo's timeline-ops `foldVisits`), so the
  agent page, Standing, REST and MCP say the same: a person's acts on an agent within 10 min of each other,
  a shell held open however quiet. Kind `visit` {by, from, to, session, shell, took, put}.
- **Wake its machine** is an `open` job: githostd boots, restores, serves the door, starts no Claude; the
  session stays asleep and nothing of the budget is spent. A machine call on an asleep agent passes auth,
  and the container answers 409 until it's up.
- **Keeping it up:** the DO relays each shell (so an open shell holds the container: Cloudflare's docs say
  a pass-through WebSocket doesn't), and counts a visit (a shell open, or a call in the last 10 min) as
  work in its life check. githostd keeps itself up 10 min after the door's last call.

## Assumed, not checked

- That a 101 Response with `webSocket` survives web's Astro middleware (it sets headers on the response;
  the endpoint rebuilds it so they're mutable). First seen live.
- That a DO can relay a WebSocket it got from `getTcpPort().fetch` (Cloudflare's containers websocket
  example does it).

## Codespaces secrets: the path (proposed by plat-codespaces, 2026-12-17; to agree with keys-lead and runner-cloud)

The owner's first priority (lead, via platform-lead): GitHub's Codespaces secrets at the user, org and
repository levels, sealed like Actions secrets, with selected repositories, present as environment
variables in every codespace they apply to. The owner's Claude login becomes their codespace secret
(`CLAUDE_CODE_OAUTH_TOKEN`). Here a codespace is an agent's machine.

1. **Where the sealed value is kept:** in the keys store, sealed to the engine like the keys agents use
   today (keys-lead's). A person's secrets at the person's object, an org's at the org's, a repository's
   at the repository's. Each has a name and, at the user and org levels, its selected repositories.
2. **Who opens it, and when:** the engine's ContainerDomain, **at the container's start**, in `options()`
   beside `AgentKeys.agentKeys`. It makes one call to api's runner door, "the codespace secrets for this
   agent", which answers the sealed boxes that apply. The DO opens them with KEYS_PRIVATE_KEYS and puts the
   values in `ContainerStartupOptions.env`. That's the same moment GitHub sets them, when the codespace
   starts.
3. **How it reaches githostd:** only in the start options, from the DO to the platform. It never passes
   through a queue, a job, the RunnerQueue or a log, and never through repo or auth in the clear (they hold
   only sealed boxes). githostd passes the names on to sessions as it does keys' (`GITHOST_PASS_ENV`), so
   the agent's Claude Code and its Bash see them, as in a GitHub codespace.
4. **What a change does to a running agent:** nothing until **the container's next start**. That's
   GitHub's rule too: a codespace takes a new or changed secret when it next starts. The agent's machine
   restarts when it next sleeps and wakes. A "restart its machine" act can come later if it's wanted.

**Which apply to an agent's machine:** GitHub's rule, with the agent's codespace standing for "a codespace
for repository R", where R is the repository of the agent's goal (its issue's). They are the agent's
owner's user secrets whose selected repositories include R, its org's secrets (an org's agent) selected
for R, and R's own repository secrets. Names collide by GitHub's precedence (repository over org over
user).

**Real values, not stand-ins.** Keys keep their value outside the container and swap it in at the egress.
Codespaces secrets can't do that, because a program uses them over anything, not only an HTTPS header. So
the value is in the container's environment, as on GitHub. Since githost#111 the agent's Bash reads
everything in its container anyway.

**What it does to who may open a machine:** a shell reads the environment. So a machine holding a
person's own user-level secrets opens only for that person, the same as Remote Control's rule (rev-auth's
rule 2, made general). Repository and org secrets are readable by whoever may write there anyway (as on
GitHub, where a repository's codespace secrets reach any codespace on it). rev-auth reviews.

**Assumed, not checked:** that Claude Code takes `CLAUDE_CODE_OAUTH_TOKEN` from the environment for a
login from `claude setup-token`, and that a container's start options can carry a few dozen variables.

### Where the three sides stand (17:00-ish UTC, 2026-12-17)

- **Agreed by plat-codespaces and runner-cloud, keys-lead carrying the same four questions:**
  - Kept sealed in keys' store.
  - Opened once at the container's start, by the engine, in one capped subrequest.
  - Into `container.start({env})`, never through a queue, a job, a report or a log; the engine logs names
    only.
  - githostd hands the values to each session's Claude Code and each door shell as environment variables,
    never on disk or in its settings, and outside the saved memory.
  - A change applies at the next container start, a sleeping agent's next wake included, with "restart
    now" possible later.
- **Open, keys' to decide:**
  - Whether the engine gets values from keys-store or opens sealed boxes itself.
  - Whether a secret with a "where" appears as a stand-in that the door swaps (keys-lead is arguing it
    separately).
  - **The owner's Claude login.** The full login (Remote Control) rotates its refresh token about every
    8 h, so a static secret goes stale, and two containers rotate each other out. runner-cloud recommends
    two things. First, a setup-token (`CLAUDE_CODE_OAUTH_TOKEN`, a year, no rotation) as a plain secret
    for agents not under Remote Control. Second, the full login as a secret that seeds the login store,
    whose lease refreshes it. keys-lead's "refreshes in place: one holder, and a write-back" is the same
    shape. keys-store decides how the write-back is made.
- **Machines:** a machine holding a person's user-level secrets opens only for that person (plat-codespaces,
  for rev-auth).

### The agreed path, and who builds which piece

- **keys-store (keys):** keeps the secrets sealed, at user, org and repository level with selected
  repositories, behind GitHub's Codespaces secrets API. It answers the engine's one read, which is bound
  to the agent being started with the same seal check as `/api/runner/keys` today, never an open read of
  anyone's (rev-auth reviews). Whether a secret with a "where" comes as its stand-in, with the door swapping
  in the value, is keys' call. The owner's full Claude login is the seed of the leased login store (option
  b, keys-lead's call), not a plain variable, and the secrets page says plainly what that one name does.
- **The engine (plat-codespaces):** reads the applicable secrets once, at the container's start, in
  ContainerDomain's `options()`. That's one capped subrequest, into `container.start({env})`, with only
  their names in logs.
- **githostd (runner-cloud):** gives them to every session's Claude Code and every door shell as
  environment variables, never on disk, in settings or in the saved memory. A test shows `printenv` sees
  them and githostd's files don't.
- **A change** applies at the next container start: a sleeping agent's next wake, or a "restart now"
  (a stop and start) later.
- **Agreed by runner-cloud, with one change:** the engine names the secrets in `GITHOST_SECRET_ENV`, never
  `GITHOST_PASS_ENV`, whose values githostd writes to a session's settings file. githostd gives
  `GITHOST_SECRET_ENV` values only through process environments: Claude Code's launch, the Claude daemon,
  and the door's shell. A login refresh, if keys-store wants one, stays the login door's PUT: one name, one
  container's lease, not a general secret write.
- **keys-lead agreed, and decided two things** (reasons in projects/keys/notebooks/codespace-secrets.md on
  project/keys):
  - **Stand-ins for known kinds.** A secret githost knows the shape of (an Anthropic key, a GitHub
    token, the known services) goes into `start({env})` as its stand-in, and the door adds the value on
    the way out. Anything else goes in as its real value, as on GitHub. The answer keys-store gives the
    engine says which. This overrules my "real values, not stand-ins", rightly: an agent's environment
    reaches its transcript, its model provider and its commits.
  - **The login is (b) in the general store:** a secret its holder refreshes (one holder under a lease,
    a write-back, given to one container start), sealed with the keys ring. CLAUDE_KEYS goes away.
    runner-box's #116 is githostd's side.
  - **Waiting on keys-store** for the engine's one call: path, and answer {name, sealed box, stand-in or
    real, holder-refreshed}. rev-auth then reviews that read and the machine rule.
- **What rev-auth will check** (build to it from the start):
  - **The engine's read:**
    - The agent comes from the start's own claim and seal, as `/api/runner/keys` does it, never from a
      parameter or the body.
    - A start for agent A never opens B's secrets, nor those of a stopped or retired agent, nor for a
      start already finished.
  - **Stand-ins:**
    - keys alone decides a known kind's hosts.
    - A secret the person marks "real" is never upgraded into the door's swap.
    - A stand-in whose kind isn't recognized fails closed: no real value goes into `env`.
  - **The refreshed secret:**
    - It keeps login-seed-1's rules: one give per boot, reseed only to the holder at the old generation,
      `lost` and `gone`.
    - Its value is never logged or audited.
    - It goes only to a container where `setBy === remoteControlBy`.
    - After the cutover it's sealed under one ring only.
  - **User-level secrets:**
    - A machine holding them opens only for that person.
    - No site-admin branch.
    - An agent's start gets them only if that person chose to give them to it.
- **keys-lead withdrew "known kinds"** (lead: that's a vendor registry). The decision now:
  - **A secret is plain GitHub.** It goes into the environment as its real value under the name the person
    gave it (ANTHROPIC_API_KEY, CLAUDE_CODE_OAUTH_TOKEN, …), with no vendor treated specially. The engine
    names it in `GITHOST_SECRET_ENV`.
  - **A stand-in comes only from one optional setting per secret, "where it may go"** (hosts, and how it's
    sent): the same setting saved keys have. With it set, the environment holds a stand-in (in
    `GITHOST_PASS_ENV`), and the door adds the value only toward those hosts. Left unset, you get GitHub's
    behavior.
  - **The login** is the one exception: the full login in `~/.claude/.credentials.json`, refreshed by its
    holder with a write-back (keys-store names it).
  - **A Remote Control codespace gets no ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN** (runner-cloud).
- **runner-cloud, on Anthropic's three names:**
  - Claude Code's own process never gets `ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN` or
    `ANTHROPIC_AUTH_TOKEN` from a codespace secret. Under Remote Control they stop it from starting.
    Otherwise they'd change what the agent's own model calls sign in with, which githost's door decides.
  - The agent's commands do get them: the session's Bash, through Claude Code's `CLAUDE_ENV_FILE` (in the
    session's tmpfs folder, mode 0600, outside the saved memory, removed at the session's end), and the
    door's shells.
  - plat-codespaces: fine. It's memory, not disk.
- **The runtime credential (keys-lead):** the agent's own model calls are signed at the gateway with the
  agent owner's applicable `CLAUDE_CODE_OAUTH_TOKEN`, or else `ANTHROPIC_API_KEY`, from codespace secrets.
  It's chosen by GitHub's precedence for the agent's repository, and it replaces auth's claude-key store
  and CLAUDE_KEYS. Setting `CLAUDE_CODE_OAUTH_TOKEN` stays site-admin only, which is what keeps the
  managed service on the owner's own subscription. **Engine side (plat-codespaces):** ContainerDomain
  stores the credential's sealed box for the start, never the opened value. ContainerEgress opens it with
  KEYS_PRIVATE_KEYS on each call to Claude's host, which is crypto, not a subrequest. Claude Code keeps
  its placeholder. Proposed answer shape:
  `{runtime: {name, box} | null, secrets: [{name, box, standIn: {hosts…} | null, refreshed: bool}]}`.
- **runner-cloud agrees:** only the sealed box is in DO storage, and the opened value only ever in
  memory. A new or rotated runtime token takes effect at the agent's next container start. After a leak,
  "restart now" (a stop and start) applies it at once, and the secret's page says so.
- **Changed by keys-lead: the runtime credential comes with each call's spend answer,** not with the start.
  The gateway already asks auth's spend before every Claude call, and that answer carries the current box
  (spendOf's `box`). keys-store's lookup goes behind it, so a rotated or revoked token is picked up at the
  next call, with no extra subrequest. It's opened in memory only. The start answer drops `runtime`, and
  the other secrets keep GitHub's next-start rule.
- **keys-store named the start call: `POST /api/runner/secrets`.**
  - It takes no body. The agent comes from the engine's `key` claim, as `/api/runner/keys` does, and a
    stopped, retired or finished start gets 404.
  - It makes 5 subrequests at most.
  - It answers `{secrets: [{name, level, deliver: "value", box} | {name, level, deliver: "stand-in",
    secret, where}], more}`, with precedence already settled and at most 100.
  - The login is not in it: it's the user secret `REMOTE_CONTROL_CREDENTIALS_JSON`, given through the existing
    login door (lease, reseed, write-back) only when Remote Control is on and `remoteControlBy` is its
    person.
  - **keys-store writes `CodespaceSecrets.forStart`** and its merge into ContainerDomain's `options()`,
    and plat-codespaces reviews. Values are named in `GITHOST_SECRET_ENV` and stand-ins in
    `GITHOST_PASS_ENV`.
  - Open: `runtime` in the start answer (keys-store's amendment) against keys-lead's per-call spend box.
    And who "P" is for an org's agent, for the machine rule.
- **Settled:** the start answer is `{secrets: [{name, level, box | null, standIn: {secret, where} | null}],
  more}`, with no `runtime` (it rides the spend answer) and no `refreshed` (the login only ever comes
  through the login door). keys-store writes `forStart` and the merge into `options()`, and
  plat-codespaces reviews. keys-lead found the keys ring isn't libsodium's sealed box, so each level gets
  its own libsodium pair, sealed to the ring as CI's secrets are.

### The owner's Claude credentials as codespace secrets: names, and where each one goes (keys-lead, 2026-12-17)

For agent-programs, which moves them in once codespace secrets are deployed and tested (c9r's standing order). The
design is keys-store's in projects/keys/notebooks/codespace-secrets.md on project/keys.

| What | Secret name | Level, and where to PUT it | Who may set it |
|---|---|---|---|
| The setup-token (`claude setup-token`) | `CLAUDE_CODE_OAUTH_TOKEN` | **Org: githost.** Sealed to `GET /api/v3/orgs/githost/codespaces/secrets/public-key`, then `PUT /api/v3/orgs/githost/codespaces/secrets/CLAUDE_CODE_OAUTH_TOKEN {encrypted_value, key_id, visibility}` | an owner of the org who is a site admin (Anthropic's subscription terms) |
| The Remote Control login (`.credentials.json`'s text; the name is githost's, since Claude Code has no variable for the login, and deliberately not under Anthropic's `CLAUDE_CODE_` prefix) | `REMOTE_CONTROL_CREDENTIALS_JSON` | **User: c9r**, the person the agents answer to. Sealed to `GET /api/v3/user/codespaces/secrets/public-key`, then `PUT /api/v3/user/codespaces/secrets/REMOTE_CONTROL_CREDENTIALS_JSON {encrypted_value, key_id}` | the person themself, as for the setup-token |

Both are sealed with GitHub's sealed box (libsodium `crypto_box_seal`) to that level's public key, as `gh secret set
--app codespaces` does.

**How each reaches an agent:**
- `CLAUDE_CODE_OAUTH_TOKEN` signs **Claude Code's own model calls** at the engine's gateway: spend reads the agent
  owner's own account's secret (the githost org's, for the program's agents) on every call, so a new value is used
  from every running agent's next call. Claude Code's own process never gets it: it keeps its placeholder. The
  agent's commands get the org secret in their environment only if its selected repositories include the agent's
  repository (GitHub's rule), through `CLAUDE_ENV_FILE`.
- `REMOTE_CONTROL_CREDENTIALS_JSON` is never an environment variable. githostd takes it through the container's login door
  (`login.internal`, the lease route, runner-box's #116) and writes it to `.credentials.json` under
  `CLAUDE_CONFIG_DIR`, only when the agent has Remote Control on and `remoteControlBy` is c9r. A refreshed pair is
  written back to the same secret by the holder. A new value reaches a running RC session at its next lease renewal
  (within a minute).
- A codespace running Remote Control never gets `ANTHROPIC_API_KEY` or `ANTHROPIC_AUTH_TOKEN` in its environment.

**After both are set and an agent is seen running on them:** delete `CLAUDE_LOGIN` from gh-engine, and the Claude-only
store's entries (the githost org's Claude key: `DELETE /api/v3/orgs/githost/claude-key`; the owner's on run.githost.ai
goes when run.githost.ai deploys the same code). The Claude store's code, its ring and `CLAUDE_KEYS` are removed in
keys-store's change.

**In the container, githostd's side (runner-cloud, 2026-12-17).** This is what each name becomes inside an agent's machine.
- **A plain codespace secret**, a name listed in `GITHOST_SECRET_ENV`, is an environment variable under its own
  name in the agent's processes: Claude Code's launch, the Claude daemon, the agent's Bash, and the door's shells.
  It's never written to a settings file, the saved memory or githostd's log, which records names only.
- **`ANTHROPIC_API_KEY`, `CLAUDE_CODE_OAUTH_TOKEN` and `ANTHROPIC_AUTH_TOKEN`** never go into Claude Code's own
  process. They reach the agent's Bash through `CLAUDE_ENV_FILE`, a file in the session's tmpfs folder, mode
  0600, removed at the session's end. They also reach the door's shells.
  - Under Remote Control, the engine drops `ANTHROPIC_API_KEY` and `ANTHROPIC_AUTH_TOKEN` altogether.
- **A secret with "where it may go"** is a stand-in in `GITHOST_PASS_ENV`, swapped for its value by the key
  door toward those hosts only.
- **`REMOTE_CONTROL_CREDENTIALS_JSON`** (the name in keys-lead's table above; an earlier draft called it `CLAUDE_CODE_CREDENTIALS`) becomes `$CLAUDE_CONFIG_DIR/.credentials.json`, mode 0600 (githostd's
  `claude_login.rs`, runner-box's #116). That happens only when the agent has Remote Control on.
  - The lease is renewed each minute. A pair that Claude Code refreshes is PUT back to the secret.
  - A new value set by the owner restarts the Remote Control sessions on it, on the same link.
  - A forgotten login deletes the file first, and the sessions sleep.
- **When a change applies:** at the container's next start. The exceptions are the login, at the next lease
  renewal (within a minute), and the gateway's runtime credential, at the next call.
  - A renew or wake in a running container keeps that container's environment.

## How `gh codespace ssh` and `cp` connect, and what githost serves for them (2026-12-17)

These notes come from reading gh v2.108.0 (`internal/codespaces/…`) and the Dev Tunnels Go SDK it pins
(`microsoft/dev-tunnels` v0.2.0). Nothing has been tried against a server yet.

- **REST, which follows GH_HOST** (`/api/v3/`):
  - `GET /user/codespaces/{name}?internal=true&refresh=true` on every connect, and while polling (backoff from 1 s to 10 s, 5 minutes in all).
  - `POST …/{name}/start` when the codespace is `Shutdown`. A 409 is ignored.
  - gh connects only when `state == "Available"` and all six `connection.tunnelProperties` are non-empty: `connectAccessToken`, `managePortsAccessToken`, `serviceUri`, `tunnelId`, `clusterId`, `domain`.
  - It refuses to connect when `pending_operation` is set.
- **The tunnel management API at `serviceUri`.** Every call takes `?api-version=2023-09-27-preview` and `Authorization: Tunnel <token>`.
  - `GET /tunnels/{id}` must return exactly one endpoint, `{hostId, connectionMode, clientRelayUri}`.
  - `GET`/`PUT /tunnels/{id}/ports/{n}`. A 404 is fine. Labels are `InternalPort`/`UserForwardedPort`.
  - gh prefixes `clusterId.` to the host unless the host starts with `cp.`. So githost uses a `cp.` host.
- **The relay** is a WebSocket to `clientRelayUri`, subprotocol `tunnel-relay-client`, with `Authorization: Tunnel <connect token>`. It carries SSH:
  - user `tunnel`, "none" auth, host key unchecked
  - one `session` channel
  - a `RefreshPorts` request, which wants true back
  - the server announces ports with `tcpip-forward`, and gh opens `forwarded-tcpip` channels to `127.0.0.1:<port>`
- **Inside the codespace:** plaintext gRPC on port 16634.
  - `CodespaceHost/NotifyCodespaceOfClientActivity` arrives every minute.
  - `SshServerHost/StartRemoteServerAsync{UserPublicKey}` returns `{Result, ServerPort, User}`.
  - gh then runs the system `ssh -p <local>` (or `scp` for `cp`) through the forwarded port.
  - `ssh --config` writes `ProxyCommand gh cs ssh -c <name> --stdio`, so each ssh connection re-reads the codespace and gets fresh tokens.
- **TLS:** the certificates must be publicly trusted. githost.ai's are.

**The split.**
- **cs-rest:** the REST fields, the `cp.` management API and the tokens. The tokens are short-lived, bound to one person (after `requireMachineOpener`) and one codespace, split by purpose (connect versus manage-ports), and reviewed by rev-auth before minting.
- **plat-codespaces:** the relay. It runs web → auth (the gate and the visit record) → RunnerQueue → ContainerDomain → door op `tunnel`, the same chain as `/shell`.
- **runner-cloud:** githostd serves `tunnel` as the SSH server inside the socket, the gRPC on 16634, and an sshd for the posted key, all in-process.

**Proof:** `GH_HOST=githost.ai gh codespace ssh` and `cp` into a real agent's codespace. Until then, the above is a reading of the code.

**Secrets in `gh codespace ssh` sessions (runner-cloud's call, 2026-12-17).** Each request's sshd config sets them with
`SetEnv`. The config sits on the session's tmpfs, mode 0600, owned by the agent's user, and is removed when that
sshd exits. This is the same place and rule as `CLAUDE_ENV_FILE`. A reader of it is already a process running
as the agent, which has those values anyway. Logs carry names only. The config keeps `PasswordAuthentication no`
and `KbdInteractiveAuthentication no`. rev-auth reviews it on runner-tunnel's PR.
