# githost as an SSH remote on Cloudflare

plat-md, 2026-12-15. This answers lead's question: can githost serve git over SSH on Cloudflare
now? SSH has no HTTP body cap, so it removes the 100 MB push limit. Sources were read on
2026-12-15, and links are to developers.cloudflare.com unless noted.

## The answer, short

- **A Worker can't take public TCP today.** The `cf` config's `triggers.connect` and the
  `connect()` handler exist, but production only delivers TCP that another Worker forwards over a
  service binding. Locally the trigger listens, so a spike can run. Production has to wait for
  Cloudflare.
- **Spectrum is the only documented public TCP path today.** On Pro or Business it's a paid
  add-on that allows one SSH app per zone, and its origin can't be a Worker. The SSH server would
  be an always-on Container reached through Cloudflare Tunnel on a virtual network, which is a
  beta path. That's spending, so it's the owner's call.
- **SSH over WebSocket works today at no cost,** but every client needs a ProxyCommand. That
  breaks the client principle, so it's out.
- **Recommended:** one sans-IO SSH server crate in Rust that builds to wasm and native. Auth by
  keys registered to people and agents. One connection per git command, piped by a Worker or
  Durable Object's `connect()` straight into that repository's engine Container. That shape waits
  on Cloudflare's inbound TCP. Spectrum isn't recommended: its single origin brings the 100 MiB
  cap back (below).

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
- **The shape for githost:**
  - an always-on Container runs the engine, the SSH server and `cloudflared`;
  - `cloudflared` routes a private /32 on a virtual network to the SSH server's address in the
    Container;
  - Spectrum's SSH app on `git.<host>:22` points at that address on that network.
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
| Plan | Workers Paid | the zone on Pro or Business, plus the Spectrum add-on (price not in the docs; a third-party blog says about $1/GB, unverified, so ask Cloudflare) | Workers Paid |
| Container | the engine as today | always on: basic is about $7/month (1 GiB × 730 h at $0.0000025/GiB-s, disk about $0.7, CPU by active use at $0.00002/vCPU-s; `/containers/platform/pricing/`) | the engine as today |
| Other | none | Tunnel and a virtual network (I believe free; to confirm) | none |
| Client IP | yes | no (no Proxy Protocol on private origins) | yes (Worker) |
| Unmodified git client | yes | yes | no (ProxyCommand) |

## Why not Spectrum: the single-origin ceiling (lead, 2026-12-15)

- Spectrum's virtual-network origin is a single private address. So every tenant's SSH would
  funnel through one box, the Container behind `cloudflared`.
- githost's engine is per repository: each repository's packs are handled by its own engine
  Container. That one box would have to pipe each push onward to the right repository's engine.
  The onward hop is the Container's outbound path, which caps a request at 100 MiB. So the cap
  that SSH exists to remove comes back.
- Running every repository's engine in that one box instead would undo the per-repository
  design, and it would be one machine's capacity for all of SSH.
- **So Spectrum isn't recommended.** The shape githost is ready for is inbound TCP to a Worker or
  Durable Object, piped with `getTcpPort().connect()` into that repository's own engine Container.
  It's one connection, and the pack goes straight to the engine that stores it. That waits on
  Cloudflare opening inbound TCP, and the code can be ready before then.
- **Client principle** (lead and the owner): githost never asks a client to do anything plain git
  doesn't already do. `git push git@…` over SSH is plain git. A ProxyCommand or helper is not, so
  (c) is out.

## Recommended design

- **The SSH server is one Rust crate, sans-IO.** It takes bytes and gives bytes, with no sockets,
  so it builds both to wasm for a Worker's `connect()` and natively for the Container. Under
  shape (b) it runs natively, which the charter allows ("native in Containers"). Under shape (a)
  later, the same crate runs as wasm in the Worker. Its pieces:
  - transport: curve25519-sha256 key exchange, chacha20-poly1305 or aes-gcm, ed25519 host key;
  - user auth by public key only;
  - one session channel, with an `exec` request of `git-upload-pack '<repo>'` or
    `git-receive-pack '<repo>'`.
  The RustCrypto crates (`ssh-key`, `ssh-encoding`, and the cipher crates) build to wasm. Whether
  an existing server crate (russh) has a sans-IO core, or needs one written, is still to find out.
- **Auth:**
  - Any user name is accepted; `git` by convention.
  - The key is the identity: keys are registered to people and agents through api, and the key's
    fingerprint resolves to the account through auth in one call per connection.
  - The repository's read or write policy is the same check the HTTP path makes (repo's claim).
  - Agents get keys the same way they get tokens, and a key can be revoked on its own.
- **Bounded by construction:** each SSH connection is one git command. After auth, the channel's
  data is piped as one stream into the engine's receive-pack or upload-pack, over one connection
  (`getTcpPort().connect()`, or a local socket in the Container). The ref update goes through the
  Repo Durable Object as HTTP pushes do. Subrequests per connection are fixed: auth, the claim,
  one engine connection and the ref update. The push size doesn't change that number.
- **Git LFS:** for an SSH remote, git-lfs runs `ssh git@host git-lfs-authenticate <repo>
  <operation>`. The server answers with an HTTPS `href` and a header for authorization, so LFS
  objects keep going over HTTPS to R2 as they do now. The SSH server answers that one command.
  The pure-SSH `git-lfs-transfer` protocol isn't needed.
- **Stepped pushes** stay for HTTP, where the body cap applies. SSH needs none, because the pack
  streams to the engine over one connection.

## Spike

Lead asked for a local `git push` over SSH reaching the engine through `triggers.connect`.
That's pending lead's choice between a native SSH server behind the Worker, which proves the
plumbing, and the wasm crate first.
