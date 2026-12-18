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

## Codespaces REST (cs-rest, 2026-12-17)

GitHub's Codespaces REST API over agents' machines, so `gh codespace list|view|stop` (and `gh api …/start`) work
against githost. Built on githost `proposal/cs-rest/1`, on top of plat-codespaces/1. User docs: githost
`docs/api/codespaces.md`.

**Where it stands:**
- `proposal/cs-rest/1` covers list, repo list, get, start, stop, machines and repo machines. Both reviews have
  passed it: rev-auth on who sees a codespace, plat-codespaces on the race between a stop and a wake, and state.
  It merges plat-codespaces/1 and lands after that branch does.
- `proposal/cs-rest/2` adds `connection` for `gh codespace ssh`/`cp`/`ports`: the tunnel tokens, the Account's
  ports check, and the Dev Tunnels management API at the origin's root. It's waiting on review. The relay that
  checks the `connect` token is plat-codespaces's.
- Not yet run end to end with gh. That waits for a deploy to githost.ai.

### The design, and why

- **A list is one call, whatever the count of agents.** The owner's Account already keeps a SessionListed row per
  agent, told by the agent's own queue (session/listed). The agent now also tells it `machine: {size, loginOf,
  repo} | null`:
  - `size`: its container size, which auth records at each container start (`SessionState.machineSize`); a
    start on a computer clears it, because a computer is no machine of githost's.
  - `loginOf`: Remote Control's setBy.
  - `repo`: its live or latest goal's repository.

  The owner-side route `GET /codespaces?after&limit≤100&repo=` reads those rows (indexed by the owner key), and
  leaves out rows where loginOf ≠ the reader, so a list never shows a codespace its reader couldn't open. api
  adds the directory's names and the goals' repositories, one batch each. Rejected: one call per agent to its
  own Account, which is unbounded.
- **One codespace is the agent's own Account,** `GET /codespace`, behind plat-codespaces's
  `requireMachineOpener`. So who reads a codespace is exactly who may open its machine: the person, or a person
  in the chain, never a site administrator, and only the login's person on Remote Control.
- **State:**
  - running or unheard → `Available`
  - starting → `Starting`
  - stopping → `ShuttingDown`
  - none or ended → `Shutdown`
  - asleep → the container decides. For an asleep agent, `GET /codespace` asks its ContainerDomain
    `GET /machine/state`, which the DO answers itself from `ctx.container.running` without calling the door. A
    machine woken for a visit is `Available`. It's `ShuttingDown` while the container is asked to stop (the
    state op answers `{running, stopping}`), `Starting` for 5 minutes after a wake (a stop clears the wake), and
    otherwise `Shutdown`.

  The list can't ask each container, so it says `Shutdown` for an asleep agent whose machine was woken. That's
  documented.
- **Start** = `POST /codespace/start` = plat-codespaces's `wakeMachine` (an `open` job), then the codespace. With
  no live session it's 409 `no-machine`, because waking needs a session. gh ignores a 409 on start.
- **Stop** (plat-codespaces's call): 409 `agent-working` while the agent is starting, running or stopping,
  because a machine call never ends an agent's work. For an asleep agent, the ContainerDomain's new
  `POST /machine/down` → `ContainerLife.askStop` runs:
  - It first asks githost's view of the runner (`GET /api/runner`, as the idle check does). If a job is open,
    a session isn't asleep, or githost doesn't answer, the result is 409 `agent-working`.
  - Otherwise it signals SIGTERM once and ends the container STOP_CHECKS later if it's still there. The record
    is marked `visitStop`.
  - A session that starts after the check is told as `cut` when the container ends, so repo's cutOff wakes it.
    cutOff wakes only a running session, so an asleep one is untouched.
  - The first pass sent no `cut` after any asked-for stop, so a session started in the window was never woken.
    plat-codespaces's review found it.
- **The name is `<owner>-<name>-<agent id base36>`, lowercased.** It's unique because of the id, and stable
  because an agent's id never changes. It's URL-safe, and resolves by its id to the Account with no lookup.
  start and stop check the words against the directory before acting, and GET checks them after. A mismatch is
  404.
- **repository** is shown only when repo's `/reads/readable` says the caller reads it, and is otherwise null
  (rev-auth: a goal set by someone else must not leak a private repository's id or owner). That's one more call.
- **owner** is the agent, a Bot with agent_owner, because the machine is the agent's. **billable_owner** is the
  agent's owner. **machine** comes from cs-devcontainer's `@githost/lib/codespace-machines` (`machineOf`),
  so standard-1's ½ vCPU shows as `cpus: 1`.
- **Left out rather than made up:** git_status's counts and ref, location, repository `private` (the directory
  has no visibility), and devcontainer_path.

### Missing, as missing

- Organizations' agents whose chain the reader heads aren't in `/user/codespaces`, because that would be one
  call per org. Each still opens by name.
- The list's total counts a revoked or retired agent until it tells its list again. Those rows are filtered
  out of the page itself, so a page can come back short while still having a `next`. Filtering in SQL would mean
  the session aspect's query reading OwnedAgent, the agents aspect's table. gh pages by Link, so it's left as is.
- The repository filter matches the goal's `owner/name` text, so it breaks on a rename. SessionListed keeps no
  repository id.
- An agent appears in the list only after its next container start, because that's when `machineSize` is
  first recorded.
- Create, delete, and PATCH (machine) aren't built.
- Ports aren't stored, so `gh codespace ports` lists none. The `/tunnels` calls aren't rate limited: each makes
  at most 2 calls, and a call without a token makes none.

### Tunnel tokens (agreed: rev-auth and plat-codespaces, 2026-12-17; built on cs-rest/2)

- They're minted at the agent's Account in the answer to `GET /user/codespaces/{name}?internal=true`, only after
  `requireMachineOpener`. Nothing is stored.
- As built (`apps/auth/src/session/tunnel-token.ts`), a token is not a claims seal, so no seal verifier can take
  one for a seal. It's `ght1.<b64url {v, p, a, b, e, k}>.<Ed25519 sig>`, signed with auth's SERVICE_KEYS over a
  context string of its own plus the payload. The fields are `p` (purpose `connect` or `ports`), `a` (agent),
  `b` (person), `e` (exp, 2 minutes: rev-auth asked for short, as a bearer token outlives its person's revoked credentials) and `k` (kid). It's verified against the ring entry its kid names, so a
  rotation doesn't break tokens already out.
- The ports check is `POST /codespace/tunnel` at the agent's Account. It accepts only `service(["api"], "tunnel")`,
  which api signs acting for nobody. The Account verifies the token, then runs `requireMachineOpenerFor(by)`:
  owner, or in the chain and still an org member, plus the login-person check. api's `/tunnels/{id}` takes
  only `Authorization: Tunnel`.
- `serviceUri` is the instance's origin, and `clusterId` is its host's first label: gh's SDK skips the cluster
  prefix when the host already starts with it, which runner-tunnel tested with gh 2.108. So `/tunnels/*` is on
  api's apex, and `tunnels` is a reserved login. `tunnelId` is the codespace name.
- Each purpose is accepted on one route only: connect where the relay socket opens, and ports on
  `/tunnels/{id}/ports`. `aud` and purpose are matched exactly.
- The tunnel id comes from the path and must equal `acting.id`.
- The Account verifies the token, then re-runs `requireMachineOpener` for `by` at every open. So a person
  removed from the chain, Remote Control switched on, or a retired agent is refused within the token's life.
- rev-auth's must: an open socket mustn't outlive the right to open it. Either re-check at an interval, or close
  it when the door hears a stop or retire. That's the relay's (plat-codespaces).
- Opens and closes are recorded as `shell` and `closed` acts, never with the token. No token appears in logs.
- One `verifyTunnelToken` in auth serves both checks.

### Assumed, not checked

- That `gh codespace` reads `GITHUB_API_URL` and `GITHUB_SERVER_URL`, and otherwise the default host's REST prefix
  (gh's `api.New`). That's from reading trunk, not from running it, and the docs tell people to set both.
- That a container start without a size keeps the RunnerQueue's own size. auth assumes the size it recorded
  last. A size changed only at RunnerQueue would make the codespace's machine wrong until the next sized
  start.

## devcontainer.json (cs-devcontainer, 2026-12-17)

A codespace's devcontainer.json configures an agent's machine, as GitHub Codespaces reads it. Built on githost
`proposal/cs-devcontainer/1`, not yet landed. runner's side is runner-kit's (githostd), and the image and
prebuild side is runner-cloud's (projects/runner/notebooks/devcontainer.md on project/runner).

### What's read, and when

- **Where:** the goal repository at its default branch's tip. `.devcontainer/devcontainer.json`, else
  `.devcontainer.json`, else the first `.devcontainer/<name>/devcontainer.json` by name, or a path the caller
  names (as `gh codespace create --devcontainer-path`). Codespaces asks a person to choose among several named
  ones. An agent has nobody to ask, so it takes the first by name.
- **Who reads it:** repo's `GET /record/devcontainer?path=` on the goal repository's RepoDomain, acting for the
  starter (`guideReaderOf`, the same judgment as a role's guide). auth calls it from `session/prepare`, just
  before it queues the job: the directory 1, then the Repo 1. Inside the Repo, the engine's blobs for the two
  fixed paths (1); only when neither is there, the `.devcontainer` tree (1) and the named one's blob (1). **At
  most 3 engine calls, whatever the repository holds.**
- **When:** only for githost's own container, at a `start`, `fresh` (renew) or `resume`, never at a wake.
  Codespaces reads it at creation and applies a change at the next rebuild. Here a session's start is the
  nearest thing to a rebuild, and githostd tells which it is by `hash`: the same one keeps the codespace and
  runs only postStart, while a new one reruns onCreate → updateContent → postCreate.
- **JSONC** is parsed in TypeScript (lib's devcontainer.ts `jsoncToJson`: comments and trailing commas become
  spaces, so JSON.parse's positions match the file's). githostd never parses the file.

### What a start does with it

lib's `devcontainerStart(path, commit, text)` gives `{devcontainer, size?, image?}`:
- `devcontainer` (the job's `spec.devcontainer`, ≤ 32 KB) holds `path`, `commit`, `hash` (SHA-256 of the
  file), `recovery`, `base?`, `containerEnv`, `remoteEnv` (null unsets), `features` (by id, options; a string
  value is the `version` shorthand), `overrideFeatureInstallOrder`, the five lifecycle commands (string, array,
  or named object), `waitFor` (default `updateContentCommand`), and `notes`.
- `size` comes from `hostRequirements`: the smallest standard-1…4 that meets cpus, memory and storage. It goes
  to RunnerQueue as `container.sizeAtLeast`, which **raises the kept size and never lowers it**. A start that
  names `size` gets the larger of the two. An agent sized standard-4 by hand isn't shrunk by a repository
  asking for less. Units follow what the machines list says: memory in GiB, storage in decimal GB, so "16gb"
  of storage is met by "16 GB storage". When nothing meets it, the largest is used, with a note.
- `image` is filled only when the file names a devcontainers base githost has built (see below), and a start's
  own `image` wins over it.
- Strings are passed as written. githostd substitutes `${containerEnv:X}`, `${containerWorkspaceFolder}`,
  `${localWorkspaceFolder}` and the like inside the container (runner-kit).
- `containerEnv` and `remoteEnv` drop githostd's `secrets::reserved` set, with a note: GITHOST*, every CLAUDE*
  (CLAUDE_CODE_OAUTH_TOKEN too), ANTHROPIC_*, PATH/HOME/USER/LOGNAME/SHELL/LANG/LC_ALL/TMPDIR and
  DISABLE_AUTOUPDATER (lib's `isReservedEnv`, kept in step with crates/githostd/src/secrets.rs). This was
  plat-codespaces' must in review. The file is written by anyone who pushes to the repository, and in Claude
  Code's launch env `ANTHROPIC_BASE_URL` would redirect the agent's model calls and `CLAUDE_CONFIG_DIR` its
  config. Lifecycle commands run in the agent's shell, not in that launch env, so they aren't the same
  power. githostd drops the same set again, with pass_env's names, which only it knows (runner-kit). A
  `PATH` addition belongs in a shell profile, from a lifecycle command.

### What's ignored, and why (each says so in the creation log)

githostd writes `notes` to the codespace's creation log, which `gh codespace logs` reads.
- `build` (Dockerfile) and `dockerComposeFile`/`service`/`runServices`: githost can't start an image it hasn't
  named at deploy (runner-cloud's constraint). The rest of the file still applies on githost's image.
- `image`: honored only for `mcr.microsoft.com/devcontainers/{base,typescript-node,python,rust,go}` at any tag,
  once runner-box has built them (lib's `BASE_IMAGES`, all unbuilt today, so each gets a note). `universal` gets
  githost's image with its own note, as GitHub's default image is the universal one. Anything else gets a note.
- `forwardPorts`, `portsAttributes`, `otherPortsAttributes`, `appPort`: no port forwarding yet. It's the first
  thing product-head would add.
- `initializeCommand`: it runs on the creating host, and there is none here.
- `mounts`, `workspaceMount`, `runArgs`, `capAdd`, `securityOpt`, `privileged`, `init`, `overrideCommand`: the
  container is githost's to start.
- `workspaceFolder`, `containerUser`, `updateRemoteUserUID`, `userEnvProbe`, `shutdownAction`, and
  `remoteUser` except `vscode` on a built base: githostd runs as the image's user.
- `hostRequirements.gpu`: no GPUs.
- `customizations` and `name` aren't mentioned: tools ignore each other's customizations by the spec.

**A broken file** (not JSONC, the wrong shape, or over 32 KB) is GitHub's *recovery container*: the start
goes on with `recovery: true`, nothing applied, and a note saying why (runner-cloud's call, made for
compatibility). A goal repository the starter can't read starts without a config, and its clone fails and
says so. A Repo that doesn't answer (5xx) is retried like a guide, up to the prepare's 10 minutes.

### Machines

lib's `codespace-machines.ts`, for cs-rest's `GET …/codespaces/machines` and a codespace's `machine`:
standard-1…4 as GitHub machine objects. `name` is the AgentSize, and `cpus` is an integer, since GitHub's schema
and gh's Go struct take one: standard-1's ½ vCPU says 1, and its `display_name` says "½-core, 4 GB RAM, 8 GB
storage". Memory and vCPU tables now sit in agent-size.ts beside disk. `prebuild_availability` is null until
runner-kit's snapshots exist.

### The seam, agreed with runner-cloud and runner-kit

- auth reads and normalizes, the job carries `devcontainer` exactly when the file exists, and githostd applies
  it from the job, never from the clone. githostd keeps it per agent, so a wake or `open` without the field
  uses what it kept, and a job carrying the field replaces it.
- The workspace is the goal repository's clone: the `repos` entry ending `/<goal.repo>.git`, else the first.
- A REST create's first `open` (cs-rest) gets its `devcontainer` from the same repo route.
- The prebuild (the snapshot after updateContentCommand, keyed by image digest, `hash` and branch) is
  runner-kit's: its engine call and handle store.

### Assumed, not checked

- That reading at start, renew and resume is close enough to GitHub's "at creation, and at a rebuild" that a
  person isn't surprised. If they are, read only at `start` and add a "rebuild" act.
- That features install on our image (trixie) as on Debian/Ubuntu bases, and reach ghcr.io (runner-cloud's).
- That nobody relies on Codespaces' prompt among several named configs. An agent takes the first by name.

**An open shell or tunnel doesn't outlive the right to open it (rev-auth, 2026-12-17).** auth's Account relays every shell
(and, later, every tunnel). Traffic in either direction re-runs `requireMachineOpener` once 5 minutes have passed since
the last check. A refusal (removed from the chain, Remote Control switched on, the agent retired) closes both ends with
4403 and records `closed`. A gate that can't be asked (a failed read) leaves the shell open until the next check. So the
worst case is 5 minutes. This is on proposal/plat-codespaces/1. It isn't yet tested with a real socket.

## Where the branches stand (2026-12-17, afternoon)

- **proposal/plat-codespaces/1, journey 1:** the page's door, the gate, visits, the 5-minute re-check, and wake. It's landing through land.ts. Earlier runs fixed the preflight's casts, the web budget ceiling, and the web suite asking the endpoint at its worst case.
- **/2, the machine-secrets gate:** rev-auth passed it. auth carries `x-githost-by` (only the Account sets it). The engine's `mayOpenHolding` against keys-store's `SECRETS_OF` refuses everyone but the person whose user secrets the start opened. It lands with `--first` after keys-store's cs-1 and cs-1-start. They deploy together.
- **/3, the gh ssh/cp relay:** rev-auth passed it. web `/-/machine/tunnel` takes `Authorization: Tunnel` only. The Account's `GET /codespace/relay` takes web's claim for no one, verifies the `connect` token, then runs `requireMachineOpenerFor(by)`. It carries the call as that person to the door's `tunnel`, which is runner-tunnel's githost#125. It's recorded as a shell, and re-checked every 5 minutes. It stacks on /2 and cs-rest/2.
- **Landing order:** /1, cs-1, cs-1-start, /2, cs-rest/1, cs-rest/2, /3. Then one deploy by sh-cfdeploy for web, auth, api, repo, engine and the agent image.
- **Still to prove on githost.ai:**
  - journey 1 walked as the owner would;
  - `GH_HOST=githost.ai gh codespace ssh` and `cp -e`;
  - a person dropped from the chain mid-session, to see the socket close (rev-auth's ask).

## Two special cases architect flagged (2026-12-17)

- **`x-githost-by` beside the seals.** It should become the claims' actor (`act`, RFC 8693 §4.1) on the service seal, in plat-fetch's reshaping of claims.ts (with `crit`). When that lands, the three call sites (auth's RunnerQueueClient.machine, repo's ports, the engine's `machine()`) read `act` instead, and the header goes. I've asked plat-fetch.
- **`ght1.` tunnel tokens: settled, a token of its own is the convention (architect).** GitHub's own codespace connection hands gh a Dev Tunnels access token (`connectAccessToken` in the tunnel properties), Microsoft's format, not a GitHub token; so a tunnel token of its own follows GitHub, it isn't a special case. The reasoning below was the first pass. As I see it, these are the reasons, unless cs-rest knows better:
  - (a) A fine-grained token is a stored principal. rev-auth's condition is that the tunnel credential is never a principal anything else is done as. It's accepted on one route, for one agent, for one person's gate.
  - (b) gh re-reads the codespace on every connect, so a token is minted per connect. Stored tokens would mean a row per `ssh`, and revocation to manage. A 2-minute stateless token needs neither.
  - (c) gh sends it as `Authorization: Tunnel <token>` to the Dev Tunnels API, not as a GitHub token, so GitHub's outside shape doesn't constrain what it is inside.

  cs-rest (2026-12-17): (a), (b) and (c) hold. Two more, from building it:
  - (d) A fine-grained token can't say what this one says. Its permissions are per repository and per
    resource kind; "this agent's machine, for this person, to open its relay" is neither. And as a principal it
    would pass `requireMachineOpener` as the person on every machine route, not just the tunnel's.
  - (e) Cost: a fine-grained token at api means the caller step (limiter, auth verify: CALLER_CALLS) before
    every management call. A `ght1.` token is verified in the Account that has to be asked anyway (the machine
    rule), so the check costs no extra call.

  One caveat for merging with claims: `ght1.` is signed over its own context string ("githost tunnel token
  v1\n" + payload) precisely so that no seal verifier accepts one and no seal verifies as one. A merged
  format needs to keep that domain separation, as a distinct `typ` or context, or a leaked tunnel token
  becomes a seal candidate.

  If those hold, the general mechanism is "a short-lived, stateless capability signed by auth for one route and one subject". That's what a narrowed service claim already is, except that claims are githost-internal, 60-second and not bearer-safe outside. Merging the two belongs with `act`.

## One start path (architect, 2026-12-17)

The `open` job is the real thing: a **codespace start** (§8), which boots and restores. An agent's start is a codespace start that **carries a run** (§7), and harness, model and effort are properties of that run. No run means a plain codespace start, not `harness: null`. This lands after cs-2 and the switch, through the queue, the next time the job shape changes. runner-cloud has been told, since githostd parses that shape.

`act` on service claims (my change) covers service claims only. plat-mainfix's `credential.via` and `credential.viaApp` on principal seals stay where they are until seals move to `act`. I suggested one shape for both: `act: {sub, name?, app?}`.

runner-cloud agreed. The engine and queue half of the job shape is mine and gets written first. githostd's parser is runner-tunnel's, as part of step 2 (projects/runner/plans/agent-life.md). The idle timeout (#145) and `size` belong to the codespace start, not the run.

## Landed (2026-12-17)

githost main 6cdc83225: journey 1 (`/2` with `/1` in it, the secrets gate), keys-store's cs-1-start and keys-login's cs-2-start. plat-d1 landed them by hand in one batch. Next: sh-cfdeploy deploys, then I walk it on githost.ai. Queued behind it: cs-rest/1 and /2, plat-codespaces/3 and /4, and machines/1 and /2.
