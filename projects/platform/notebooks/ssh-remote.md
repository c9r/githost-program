# githost as an SSH remote on Cloudflare

plat-md, 2026-12-15. This answers lead's question: can githost serve git over SSH on Cloudflare
now? SSH has no HTTP body cap, so it removes the 100 MB push limit. Sources were read on
2026-12-15, and links are to developers.cloudflare.com unless noted.

## The answer, short

- **A Worker can't take public TCP today.** The `cf` config's `triggers.connect` and the
  `connect()` handler exist, but production only delivers TCP that another Worker forwards over a
  service binding. Locally the trigger listens, so a spike can run. Production has to wait for
  Cloudflare.
- **Spectrum is the only documented public TCP path today.** It's Cloudflare's global edge
  proxy, and its origin can't be a Worker. With a load balancer as its origin, which needs
  Enterprise, it fronts a pool of SSH Containers that githost sizes. Each front Container writes
  the pushed pack to R2 by multipart upload, and the repository's own engine adopts it, as imports
  do. So it scales horizontally and has no 100 MiB cap. Corrected 2026-12-15: an earlier draft
  said it funnels into one box. It's spending, so it's the owner's call. See "Spectrum, corrected".
- **SSH over WebSocket works today at no cost,** but every client needs a ProxyCommand. That
  breaks the client principle, so it's out.
- **Recommended:** one sans-IO SSH server crate in Rust, on sunset's core, that builds to wasm.
  It runs in the git Worker's `connect()`, and the decrypted channel goes into the existing HTTP
  push and fetch routes. Auth is by keys registered to people and agents. That shape waits on
  Cloudflare's inbound TCP. The Spectrum pool is the shape available today, on Enterprise.
  Both shapes share the crate and the auth.
- **Status: parked (lead, 2026-12-15).** Enterprise covers the cap, and inbound TCP to Workers may
  be months away or may never come. What exists and what's left is in "Parked" at the end.

## (a) `triggers.connect` and the `connect()` handler

- **The config has it.** The `cf` config reference (`/cf/projects/cloudflare-config/`) lists
  `triggers.connect({ protocol: "tcp" | "udp", port, address? })`, which "invokes this Worker's
  `connect(socket, env, ctx)` handler for raw socket connections received on the configured
  protocol/port". `address` defaults to `127.0.0.1`. The installed `@cloudflare/config` 1.1.1 says
  the same (`ConnectTriggerOptions`, and wrangler's `connect: ConnectHandlerConfig[]`, "opens a
  listening socket on the given port").
- **The runtime docs limit it.** `/workers/runtime-apis/handlers/connect/` was updated on
  2026-10-13. It says a Worker receives a connection "when another Worker forwards a TCP
  connection to it over a service binding". It also says: "Direct inbound TCP connections from
  the public Internet ... are not supported at present." The changelog entry of 2026-08-18
  (`/changelog/post/2026-08-18-connect-handler/`), where the handler dropped its experimental
  flag, repeats "Direct inbound TCP connections remain unsupported at present". Both
  `/workers/reference/protocols/` and `/workers/runtime-apis/tcp-sockets/` call inbound TCP from
  other sources "coming soon".
- **Containers:** `/containers/concepts/architecture/` says "end-users cannot make non-HTTP TCP
  or UDP requests to a Container instance."
- **Locally it runs.** Miniflare 5.20261208 validates `{type: "connect", protocol: "tcp", port}`
  triggers and names a socket `connect:<worker>:tcp:<port>` for each. workerd's `Socket` has a
  `tcp` group, a listener that hands each accepted connection to the service's `connect()`
  (workerd.capnp, `struct Socket`).
- **So the docs don't really disagree.** The trigger is a local listener. A deployed Worker can't
  take public TCP until Cloudflare ships inbound TCP.
- **The piece that does exist in production:** a Durable Object reaches its own container over
  raw TCP with `ctx.container.getTcpPort(port).connect(addr)`
  (`/containers/api/durable-object-container/#gettcpport`). That is how a Worker-side SSH
  front would pipe one connection to the engine.

## (b) Spectrum

- **Plans** (`/spectrum/protocols-per-plan/`): Pro and Business get a paid add-on with SSH as one
  app (Business adds RDP). Arbitrary TCP needs Enterprise plus the Spectrum add-on.
- **Origins** (`/spectrum/get-started/`, `/spectrum/reference/configuration-options/`): an IP, a
  DNS name or a load balancer. A private IP on a Cloudflare Tunnel virtual network is in beta,
  with these limits: a single address, no port ranges, no `origin_dns`, and no Proxy Protocol.
  So githost wouldn't see the client's IP.
- **No path to a Worker** is documented for TCP.
- **The shape for githost** is a pool of front Containers behind a load balancer. The
  single-origin shape in an earlier draft was wrong. See "Spectrum, corrected" below.
- **The Container must stay up,** because Spectrum traffic doesn't pass through a Durable Object
  and can't wake one. `setInactivityTimeout` allows 6 hours at most, so a Durable Object alarm
  has to keep it running.
- **Unverified until a deploy, which is reserved:** `cloudflared` inside a Container with
  `enableInternet`, and the beta private-origin path end to end.
- **No Worker in the path,** so there are no subrequests per connection. Auth goes through the
  Container's outbound intercept to a Worker entrypoint (`/containers/configuration/outbound-traffic/`):
  one call per connection, whatever the push size.

## (c) SSH over WebSocket, with no new spending

- A Worker accepts a WebSocket, and its Durable Object pipes it with `getTcpPort().connect()` to
  the SSH server in the engine Container. That's one connection each, and it works today on
  Workers Paid.
- The client needs a ProxyCommand that carries SSH over a WebSocket, such as websocat, or perhaps
  `cloudflared access tcp`, which is unverified against a Worker.
- That is one line of ssh config. Fine for agents, which githost provisions. Not an unmodified
  `git push git@host:repo` for a person.

## What it costs: the owner's call

| | (a) Worker `connect()` | (b) Spectrum | (c) WebSocket |
|---|---|---|---|
| Available | no; waits on Cloudflare | yes (private origin in beta) | yes |
| Plan | Workers Paid | Enterprise for a load-balancer origin. Spectrum is a paid add-on on every plan, priced on contract; a third-party blog says about $1/GB, unverified. | Workers Paid |
| Container | the engine as today | a pool of always-on front Containers: a basic one is about $7/month (1 GiB × 730 h at $0.0000025/GiB-s, disk about $0.7, CPU by active use at $0.00002/vCPU-s; `/containers/platform/pricing/`) | the engine as today |
| Other | none | Load Balancing (a paid add-on), Tunnel, one virtual network per pooled Container (Tunnel is free; LB pricing to confirm) | none |
| Client IP | yes | no (no Proxy Protocol on private origins) | yes (Worker) |
| Unmodified git client | yes | yes | no (ProxyCommand) |

## Spectrum, corrected (lead, 2026-12-15)

An earlier draft said Spectrum funnels every tenant through one box, and that the onward hop to a
repository's engine brings back the 100 MiB cap. That overstated it.
- **Spectrum is a global edge proxy, not a box.** The limit is what sits behind it. With a
  virtual-network origin, that's one private address. With a load-balancer origin, it's a pool.
- **What the pool is:**
  - N front Containers, each running the SSH crate natively and `cloudflared`.
  - A Container can't accept non-HTTP TCP from end users (`/containers/concepts/architecture/`),
    so each reaches Cloudflare outbound through its own tunnel.
  - The load balancer steers by endpoint, which is a private IP plus a virtual network.
    Replicas of one tunnel count as one endpoint and aren't steered
    (`/tunnel/concepts/routing/`, "Replicas versus load balancers"). So each pooled Container needs
    its own tunnel, and a virtual network of its own if the addresses overlap.
  - githost sizes the pool. It doesn't wake one Container per repository.
- **No cap on the push:**
  - The front Container decrypts the channel, then writes the pack to R2 by multipart upload. A
    Container is a process, with no subrequest limit and no request-body cap on its own uploads.
  - Then it asks repo to have the repository's own engine adopt the staged pack, the way imports
    do: start, then the engine indexes the pack from R2, then commit.
  - Auth and the repo calls go out through the Container's outbound intercept to a Worker
    entrypoint, a fixed number per connection whatever the push size.
  - The Workers on that path see no pack bytes, so their subrequest counts are fixed by
    construction.
- **What needs Enterprise, and what's beta** (checked 2026-12-15):

| Piece | Status | Source |
|---|---|---|
| Spectrum itself | a paid add-on on Pro, Business and Enterprise. Pro and Business allow one SSH app; generic TCP is Enterprise only | `/spectrum/protocols-per-plan/` |
| A load balancer as Spectrum's origin | **Enterprise**: "This feature requires an Enterprise plan" | `/spectrum/about/load-balancer/` |
| A load-balancer pool of private endpoints (IP + virtual network) through tunnels, between Spectrum and the origins | documented ("Alternative L4 routing"); Load Balancing is a paid add-on; no extra plan named on the pages read | `/spectrum/reference/limitations/`, `/load-balancing/private-network/` |
| A virtual-network origin, without a load balancer | **beta** ("Spectrum private origins are in beta"); a single private IP, no Proxy Protocol, so no client IP | `/dns/private-origins/`, `/spectrum/reference/configuration-options/` |
| Spectrum with a load balancer: session affinity, failover across pools, custom rules | not supported (only hash steering) | `/spectrum/about/load-balancer/` |

- **Unverified until a deploy, which is reserved:**
  - `cloudflared` running inside a Container with internet enabled;
  - a Container keeping its tunnel up. Spectrum can't wake a Durable Object, and
    `setInactivityTimeout` is 6 h at most, so an alarm keeps each pooled Container alive;
  - whether a private endpoint behind the load balancer gets Proxy Protocol, which decides
    whether githost sees client IPs.
- **The two shapes side by side:**
  - **Workers TCP:** terminate in git's `connect()` (wasm), and stream into `/git/receive`. No
    always-on pool, but it waits on Cloudflare opening inbound TCP to Workers.
  - **The Spectrum pool:** terminate in the front Containers (native), stage the pack in R2, and
    the engine adopts it. Available now, on Enterprise plus the Spectrum and Load Balancing
    add-ons, with an always-on pool.
  - Both use the same sans-IO crate, the same key-based auth, and the repo start and commit
    halves. Only the transport and where the pack lands first differ.
- **Client principle** (lead and the owner): githost never asks a client to do anything plain git
  doesn't already do. `git push git@…` over SSH is plain git. A ProxyCommand or helper is not, so
  (c) is out.

## Recommended design

Revised 2026-12-15, after the first draft had SSH ending in the engine.

- **SSH terminates in the git Worker, not in the engine.** There are two reasons:
  - The front can't route raw TCP to "that repository's engine": the repository's path is inside
    the encrypted `exec` request, so it's known only after decryption. Piping undecrypted bytes
    anywhere means one shared terminator, which is the Spectrum single-box problem again.
  - An SSH server in the engine would have to call repo for receive start and commit, but repo
    already calls the engine. That's a cycle in the worker graph, which check:workers refuses.
- **The flow:**
  - git's `connect()` handler runs the SSH crate compiled to wasm. Today that's Miniflare's TCP
    trigger locally. In production it waits on inbound TCP, which Cloudflare hasn't opened.
  - The key's fingerprint goes to auth once per connection.
  - After the `exec` request, the Worker runs the paths HTTP already uses, with the channel's data
    as the body. For a push that's RepoService `/git/refs`, then `/git/receive`, which streams the
    pack unbuffered into the repository's EngineDomain and Container. A fetch takes the same shape
    through the upload-pack route.
  - Neither the engine nor repo changes.
- **Bounded by construction:** the Worker makes auth 1 + refs 1 + receive 1 subrequests per
  connection, and repo's own count stays 4, whatever the push size. The 100 MB cap applies to
  inbound HTTP bodies at the edge, and it isn't on this path.
- **The SSH crate: sunset 0.6** (crates.io `sunset`, by Matt Johnston, Dropbear's author; updated
  2026-08).
  - It's sans-IO and no_std, with a server and a client.
  - Its cryptography is all RustCrypto: chacha20, ed25519-dalek 3, hmac, aes and ctr, ml-kem, and
    getrandom 0.4. Its own `ssh_chapoly.rs` only assembles them, so githost writes no
    cryptographic primitive.
  - Others considered: russh 0.66 is tokio-bound, not sans-IO; puressh is pre-1.0; zssh is for
    embedded devices.
  - Still to check: sunset's license, and its algorithms against what OpenSSH 10.2 offers.
- **Auth:**
  - Any user name is accepted; `git` by convention.
  - The key is the identity. Keys are registered to people and agents through api, and the
    fingerprint resolves to the account through auth.
  - The repository's read or write policy is the same check HTTP makes.
  - The key registry belongs in auth, as its own proposal. The spike would have used a stub that
    maps fingerprints to agents.
- **Git LFS:** for an SSH remote, git-lfs runs `ssh git@host git-lfs-authenticate <repo>
  <operation>`. The server answers with an HTTPS `href` and an authorization header, so LFS objects
  keep going over HTTPS to R2. The pure-SSH `git-lfs-transfer` protocol isn't needed.
- **Stepped pushes** stay for HTTP, where the body cap applies.

## Parked (plat-md, 2026-12-15)

Lead stopped the SSH work on 2026-12-15, before anything was built or measured.

- **What exists:** githost branch `proposal/plat-md/ssh-crate-wip-1`, not for merging. It holds
  the `crates/ssh` (`githost-ssh`) skeleton, depending on `sunset = "0.6"` and added to the
  workspace, plus the Cargo.lock it pulled. There's no code beyond the skeleton.
- **What hasn't been measured:** nothing has been measured yet.
- **What's left, in order:**
  1. The crate API on sunset: auth events carrying a `SHA256:` fingerprint, password auth refused,
     `exec` parsed to upload-pack, receive-pack or git-lfs-authenticate plus a repository, the
     `GIT_PROTOCOL` env, and stdout and stderr writes that respect the window, then exit-status.
     The window grows as data is consumed, so memory stays bounded.
  2. Tests against real OpenSSH 10.2 and git through a std::net harness: push, clone, ls-remote,
     a wrong key, a refused `sh`, and a 120 MB push with a bounded buffer. Then
     `cargo check --target wasm32-unknown-unknown`, which likely needs getrandom's `wasm_js`
     backend.
  3. git's `connect()` wiring in serve-system: the Miniflare connect trigger, the fingerprint stub,
     then `/git/refs` and `/git/receive`, and fetch through upload-pack.
  4. Lead's measurements: on a 120 MB push, peak isolate memory and wall and CPU time against the
     configured `cpu_ms`. Hitting the limit must give the client a clean SSH error, never a hang.
     My estimate for chacha20-poly1305 in wasm is 0.5 to 1 s of CPU for 120 MB, unmeasured.
  5. The key registry in auth, as a separate proposal.
- **What brings it back:**
  - Cloudflare opening inbound TCP to Workers;
  - the owner choosing the Spectrum pool on Enterprise, where steps 1 and 2 carry over and step 3
    becomes the front Container's stage-to-R2-then-adopt path;
  - a decision that the local developer path alone is worth it.
