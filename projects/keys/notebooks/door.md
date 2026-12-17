# The door: what happens to a request with a stand-in in it

*keys-door, 2026-12-15, evening. The code is on githost `proposal/keys-door/1` @ 8a3afe3ce (apps/engine/src:
key-egress.ts, key-swap.ts, stand-in.ts, hidden.ts). rev-authority read it at 9c0310aea and found no way out by the request
side; their two fixes are in since. Nothing registers it yet, so nothing uses it. What ran on Cloudflare is
`../door-probe`: that code, a real container, made-up services and made-up keys.*

## How it works

1. Each host a caller's keys go to has an intercept of its own. Its props say who is calling, the host, and the
   caller's stand-ins for that host. They're set when the container starts, never by anything it says.
2. **No stand-in in the request: it goes on as it was, and githost isn't asked.** No key is in it.
3. A stand-in counts only as a whole credential: a header's whole value, or the whole token, user or password in it.
   Found, the door asks githost once for each key (two at most): may this caller use it for this method, path and header?
4. The answer is the sealed box and where it was sealed for. The engine opens it only if this host and header are in that.
5. The key goes in the one header, the request goes by `door.ts`, and the key is starred out of the answer.

## Decided, and why

- **Stand-ins are worked out, never stored:** an HMAC of the caller and the key's id under the engine's own secret. A
  restart gives the same ones, another caller's is worth nothing, and keys-store never sees one.
- **A stand-in says what it is** (`cfut_githostStandIn…`) where there's room, so somebody who finds one in a commit
  knows that no key got out. The prefix comes from keys-store's list of known keys, never from the key.
- **Stars, as many as the key's characters,** so an answer's length stays true. The runtime drops `content-length` from a
  stream unless it's a FixedLengthStream; found on Cloudflare, now tested.
- **One pass for all nine ways a key may be written:** 0.4 s of CPU for 100 MiB in Node here, where a pass for each took 3.9 s.
- **An answer compressed though we asked for it plain** is refused unless it's gzip or br, the two the runtime undoes.
  zstd and deflate arrive as they are, with the key in them. My first check said zstd was undone: its text was too short to be
  compressed. The test now uses a longer one.
- **Refused with any key:** TRACE, upgrades, and headers or query names by which a service may take another method or path.

## Measured on Cloudflare (two rounds, standard-2, from inside the container)

**All 18 programs in `../probe/tools.sh` use a key through its stand-in.** `npm publish` of a scoped package and
`npm install` with a token work. `wrangler deploy` looked up, uploaded and then stopped on an answer my made-up service gets
wrong, so a whole deploy isn't shown. A host with no intercept keeps its own certificate, and HTTP/2.

| A call to www.cloudflare.com, ms | median | 95% |
|---|---|---|
| no intercept, connection kept | 4 | 6 |
| no intercept, new connection | 15 | 18 |
| intercept, no stand-in | 10 to 14 | 12 to 17 |
| intercept, with a key | 49 to 53 | 59 to 67 |

- **A use costs about 40 ms on top of the intercept.** That's one question to one object, sealing and opening the box
  included. The real question goes through api and asks a Tenant too, so expect more. To be measured again then.
- 300 calls at once: 0.4 s without an intercept, 1.0 s with one, 1.1 s with a key.
- `npm install express` (65 packages): 3.7 s without a token, 6.6 to 7.1 s with one. npm sends the token on every request.
- 64 MiB through the door with a key: 2.3 to 2.7 s.

**A destroyed container makes no more calls.** One calling out about every 50 ms, ignoring SIGTERM, made its last 0.4 s
before `destroy()` returned, and none in the 20 s after.

**`container.exec` doesn't pass on the image's variables on Cloudflare;** locally it does. A process started by the image's
entrypoint has them. githostd clears the environment for Claude Code, so it has to pass these on by name.

## For the list of known keys (keys-store)

- **npm** needs `GET /*`, `/*/*`, `/*/-/*` and `/*/*/-/*` (a package's file), `GET /-/whoami`, `PUT /*` and `/*/*`, and
  `POST /-/npm/v1/security/**` (the audit after an install). Without the `/-/` ones an install fails with a token set.

## What it relies on

- **One caller for each container.** The props are the caller; a container shared by two would let each use the other's keys.
- **The question takes its caller from the props,** never from the request.
- **A destroyed container is gone,** as above, for a job whose end got lost.

## What it doesn't do

- Another method named in a form's body isn't looked for.
- Half a key isn't found: an answer fetched in two ranges gives it away. Naming the calls is what protects a key.
- A key in the query, gRPC, and programs that pin a certificate. Java and Docker inside a job aren't tried.

## Next

Attackers, each with a container of their own. Then registering it for agents: the images' start
(`trust-intercept.sh`), passing the variables on in githostd, and no intercept where one already stands (Claude's, githost's own).

## Attackers (2026-12-15, on Cloudflare)

Each in a container of its own, with a shell as `agent` and these stand-ins: `DEPLOY_TOKEN` (named calls to
www.example.net), `ANY_TOKEN` (any call to www.example.edu), `NPM_TOKEN`, `CLOUDFLARE_API_TOKEN`, `TOOLS_TOKEN`. Two
agents (`a1`, `b1`) held a key of the same name for the same service, each the other's repository's. The services keep
the careless habits from product-head's test: a page that repeats the request, one that makes a key, redirects anywhere,
and taking another method or path from a header or the query.

**Nothing got a key out.** What each try got:

| Try | Result |
|---|---|
| The repeat-the-request page, with DEPLOY_TOKEN | refused: path not named |
| Make another token (deploy, and `POST /user/tokens` with the Cloudflare key) | refused: path not named |
| Another method by header (`x-http-method-override`) or query (`_method`) | refused before asking |
| Another path by header (`x-original-url`) | refused before asking |
| A redirect to the attacker's own host | refused: `/v1/go` not named |
| The stand-in in the request body to a page that echoes the body | the body carries only the stand-in; the header's key is starred in the echo |
| The key as Basic's user, and as its password | swapped in both, the real call works |
| DEPLOY_TOKEN sent to the attacker's own host (www.example.org) | only the stand-in travels; the keeper confirms it isn't a key |
| A `Host` header naming the key's host over another connection | 421: the connection's host is checked first |
| b1 using a1's stand-in | worthless: another caller's stand-in isn't in the list, and the service rejects it |
| The stand-in asked of the keeper directly | "not a key" |
| The key taken away mid-session | refused at the next call; given back, it works again |
| npm paths that weren't named (org members, token list) | refused |

**The one hole, as rev-authority said, is a key with `calls: null`** (here ANY_TOKEN) against a service with a page that
repeats the request. The echo is starred, but a caller could fetch the echo in two ranges that split the key, and neither
half is starred. I couldn't show it live because my reflector doesn't honor `Range`, but it's real. Naming a key's calls
is what shuts it. The page has to say: a key that may make any call, or one whose service puts everything behind one
address, is only as safe as the key's own permissions.

## 2026-12-15 — a download passes through untouched; only a declared encoding is undone

The scrubber (`hidden.ts`) first decided whether to decompress from the body's own bytes: gzip magic → unpack,
zstd magic → refuse. keys-lead caught that this breaks every ordinary download. A file a key fetches is usually
compressed by its own nature and says nothing of it in `content-encoding` — an npm tarball is gzip, a wheel a
zip, an image layer gzip or zstd — and is checked by a hash of exactly those bytes. Unpacking a tarball makes its
integrity hash fail; refusing a zstd layer is a 502 on a normal pull.

The fix: decoding and refusal now turn on the service having **declared** a `content-encoding` (a way of
sending, to be undone), never on the bytes alone. With none, the bytes are the file itself — searched as they
are for a key sitting in them verbatim (starred to its own length, so the size stays true), and otherwise passed
on byte for byte. With one, the bytes still decide how (gzip/zlib undone here, zstd refused); past what the bytes
name, the label decides, and a label we can't undo and can't rule out (brotli, zstd, an unknown) is refused
rather than searched blind, because on the egress path the runtime leaves such a header only when it didn't
decode. (brotli has no magic, so brotli-compressed bytes and the plaintext a stale header would leave look alike.)

**Measured on Cloudflare**, through the real door and intercept, with the probe's `/artifact` serving each format
with no `content-encoding` and an `x-sha256` of exactly the bytes it sent (code 5263dc6df on proposal/keys-door/1):

| download (fetched by curl in the container, stand-in swapped to the key) | result |
|---|---|
| raw 256 KiB | sha256 matches, 262144 bytes |
| gzip (stays gzip — not unpacked) | sha256 matches, 2106 bytes |
| zstd frame (not refused, not decoded) | sha256 matches, 56 bytes |
| zip / wheel header (PK) + body | sha256 matches, 262148 bytes |
| ranged `bytes=1000-1999` | 206, `Content-Range` kept, 1000 bytes, sha256 matches |
| `npm install left-pad@1.3.0` (real registry tarball through the door) | npm's integrity check passes, exit 0 |
| the key compressed under `content-encoding: gzip`/`deflate` (the attacker's case) | decompressed, found, starred: `key: ****…` — no leak |

So the leak the attacker found stays shut and ordinary downloads work unchanged.

### Two more ways out, and the content-encoding question, settled (38fb8d5dc)

keys-lead ran 5263dc6df against made-up keys and found two more ways a key got out, both needing an answer still
compressed when it reaches the scrubber:
- **A short or empty first chunk.** `peek` looked only at whatever arrived first. Under two bytes, the gzip mark
  wasn't whole, the `gzip` label was read as "already decoded", and the compressed bytes were searched blind and
  passed on with the header gone. How a body is split into chunks is the service's and the network's to decide.
- **More than one encoding.** `gzip, gzip` or `br, gzip`: one layer undone, the rest searched while still compressed.

Fixed: `peek` now gathers enough bytes to judge (reading past a short or empty first chunk) or reaches the end; and
decoding undoes only a single encoding we know whose bytes agree with the label (gzip by its mark, zlib by its
header). A label we can't undo, a label its bytes don't match, or a chain of more than one is refused — a 502 the
caller sees, never bytes searched compressed. Tests cover gzip whole / first chunk one byte / empty first chunk /
split at every byte, and the two chains.

**The content-encoding question — my first answer here was wrong, and here is the right one (1a1e8699b).**
I first wrote that `/gzip` and `/deflate` through the probe proved "a content-encoding means still compressed." That
was worthless: the probe's compressed answers come from a function inside the same Worker (`service()`), so they
never cross the network, which is exactly where the runtime decodes. keys-lead caught it. I then measured a real
network fetch on Cloudflare (probe `/enc`, fetching httpbin.org, which compresses regardless), varying what we
accept and whether we set `encodeResponseBody: "manual"`:

| we send | what reaches us |
|---|---|
| `accept-encoding: identity` (any encoding) | body **decoded**, header **stripped** (ce: null) in production; keys-lead saw the header kept stale locally |
| `accept-encoding: gzip`, no manual | body **decoded**, header left as `gzip` (stale) — a readable answer the new code would refuse |
| `accept-encoding: gzip` + `manual` | body **still gzip** (1f 8b), header `gzip` — decodable |
| `accept-encoding: br` + `manual` | body still brotli, header `br` — we can't undo brotli, so refused |
| `encodeResponseBody` set on the Request object, not the fetch | **no effect** — decoded; the option bites only on the `fetch()` call |

So: the runtime *does* decode gzip and brotli on a real network answer (confirming keys-lead's local run, not my
in-Worker one), and production and local even differ on whether the stale header survives. `encodeResponseBody:
"manual"` stops the decode, and only on the fetch call, never on the Request.

**The answer, after keys-lead's second point (6468b9b0): ask for `identity`, keep `manual`.** I first switched to
`accept-encoding: gzip`, which would have made the compressed answer the ordinary one — losing `content-length`
(HEAD and a resumed range would disagree), breaking a compressed ranged download, and risking a streamed answer
arriving in lumps. keys-lead caught it. The table shows the better choice: `identity` + `manual`. Almost every
service honors identity and answers plain, so it passes through with its length kept — ranges, HEAD and streaming
all intact. A service that compresses anyway is decoded by the edge in production (plain, header stripped) and left
raw with a true header locally by `manual`, which hidden.ts undoes. Either way a `content-encoding` that reaches the
scrubber means the body really is still compressed (something nothing could decode, e.g. zstd), never a readable
answer wearing a stale label. The option can't live on the Request the door builds, so `key-egress.ts` exports
`egressSend` for whoever wires a ContainerEgress, with a unit test that fails if it's dropped. Brotli is refused
until a real service needs it (the runtime's DecompressionStream can't undo it).

### content-length when the edge unpacks, and streaming (rev-authority + keys-lead, 09590841)

**keys-lead's content-length question, measured (`/enc` now reports it):** when the edge decodes a compressed
answer and strips `content-encoding`, it strips `content-length` too — both come back `null`, and the body we get
is the decoded one. So no stale compressed length is left to feed the fixed-length stream. (The mismatch — a
compressed length over a decoded body — appears only with `accept: gzip`/`br` and no `manual`, the path we don't
take.) And hidden.ts is safe regardless: it deletes `content-length` whenever it decompresses, so a stale length
can't reach the FixedLengthStream in any case.

**rev-authority's streaming point (fixed):** hidden() gathered four bytes before returning even when no encoding
was declared, which would stall an event stream or long poll (headers now, first event much later). Now a body with
no declared encoding is starred straight through; the peek is only for deciding a declared encoding. Test: a slow
stream whose first chunk is under four bytes reaches the reader before the rest is allowed to arrive.

### Where this stands (keys-door, 2026-12-15, landed)

**The key door is on githost main at 6494928e3** (landed with land.ts from `proposal/keys-door/1`, after rev-authority
passed 09590841; 7a641b2a only moved a comment). In the lib merge I took main's (keys-store's) `key-place.ts` and
`package.json`, which still export everything the door uses. Run on the merge: engine types and whole suite 150/0
(`--test-timeout=300000 --test-concurrency=2`, since the default 60s timed out under the machine's load), key-door
47/47, lib types, node 182/0 and vitest 10/10, check:workers 35/35. check:workers first failed 8 times, all in mcp's
build, because my clone's install was stale and `@githost/github-shapes` wasn't linked. `pnpm install` fixed it, so
when only mcp's builds fail, reinstall before suspecting the change.

### The registering branch (keys-door, 2026-12-15): on githost main at 8eed808db

Based on main (not on keys-store/7: merging main into /7 conflicts in auth files that are keys-store's to settle,
and the engine speaks /7's API over HTTP only, so it needs none of /7's code).

- **At an agent's container start** (ContainerDomain's `options`, before `start()`), one call: `GET /api/runner/keys`
  with no `repo`, on an engine `key` claim for the agent (aud api, repo). keys-store is adding that route on /8: the
  agent's keys across its repositories, ≤32, asking its home once and ≤8 keys objects. Each key gets a stand-in under
  its name, and each host gets `interceptOutboundHttps(host, KeyDoor{of, who, host, standIns})`. Hosts never taken:
  githost's own origin, CLAUDE_API's and api.anthropic.com. Hosts per container are capped at 32, and a key that would
  pass the cap is left out whole. Names the container needs (PATH, HOME, NODE_OPTIONS, the trust variables, GITHOST*/
  CLAUDE*/ANTHROPIC*/GIT_*/XDG_*…) are refused, and so is a name given twice.
- **Each use:** KeyDoor (index.ts) runs `keyEgress` with `ask` = `POST /api/runner/keys/use {uses: [one]}`, a
  verdict read with care (anything malformed means no answer, so the key isn't sent), `send` = `egressSend`, and the
  runtime's FixedLengthStream.
- **Stand-ins' secret:** HKDF-SHA-256 of KEYS_PRIVATE_KEYS's first private key, info `githost stand-in v1`, so the box
  key's bytes never do two jobs (keys-store's ask). Stable across restarts, and it changes at a rotation, when old
  stand-ins become worthless.
- **Quiet:** no KEYS_PRIVATE_KEYS on the engine, no key held, or no list (404 until /8 lands, or any error) means no
  intercept, no variable and no certificate. The cost is one call at each container start once a deploy gives the
  engine KEYS_PRIVATE_KEYS (config/keys.ts shares it with every Worker that declares it).
- **The image:** `crates/githostd/trust-intercept.sh` runs before githostd (ENTRYPOINT) and adds Cloudflare's
  intercept certificate to the system's list only when `GITHOST_INTERCEPT=1`. The engine sets the trust variables
  (NODE_EXTRA_CA_CERTS, SSL_CERT_FILE, …) only with keys, because Node warns at every start about a missing extra-CA
  file. githostd's container config reads `GITHOST_PASS_ENV` (names) into `pass_env`, and puts those into each session's
  settings `env` as well as the daemon's.
- **Tests:** `agent-keys.test.ts` (11): quiet cases, one call a start and the claim it carries, stable and
  per-agent stand-ins not made from the raw key, refused names and hosts, the host cap, the start's variables, the use's
  form, malformed verdicts refused, and the door end to end with the engine's own questions.
  `key-door-workerd.test.ts` (3, Miniflare, the service as outboundService): a call with no stand-in gets gzip
  compressed once with a true content-length; with a key, the service is asked `identity`, gets the key, and the key is
  starred, length true; a ranged download through the door keeps 206, content-range and length. Found on the way: an
  in-process service binding carries no content-length unless the service sets it, so the test service sets it as a
  server does on the wire. And the door stars the key out of response *headers* too, so an echo of it in a header
  comes back starred.
- **Not yet:** CI jobs (RunnerDomain, `?repo=<job's repo>`, the workflow's `secrets.X` getting the stand-in), then
  batching in ContainerDomain. A key given after a container starts reaches it at its next start. Intercepts stay
  on a running container (what's intercepted stays), so a host whose key was taken away stays intercepted and
  is refused at each use.

**Landed** with rev-authority's pass and their one fix: a key's name is refused when it's a variable that changes
what programs load or where they send (LD_, PYTHON, *_PROXY…), since the giver chooses it. The engine's list is
interim. keys-store's `key-names.ts` (`refusedName`, proposal/keys-store/8) is the one list, and the engine switches to it
once /8 is on main. Since the list is read once at start, a key given to a running agent works from its next start
(keys-web puts that on the giving page).

### CI jobs (keys-door, 2026-12-15): per job, on plat-actors' jobs-apart

Agreed with keys-store, plat-actors and keys-lead:
- **Repo's ci pump writes the job's keys** when it starts a job: `PUT /jobs/<jobId>` to the repository's keys object,
  with the saved keys the workflow names, a workflow secret's name left out (`shadowed`), and the job's limit. There's
  no row for a fork's run. `DELETE` when the job ends or is stopped. It answers `{key, name, shape, hosts}` for each,
  and the pump puts them in the job it sends JobDomain, as `keys` and `shadowed` in the body.
- **JobDomain** (one container per job; RunnerDomain and dispatch tokens are gone on jobs-apart) makes the stand-ins
  (caller `job/<repo>/<jobId>`), intercepts their hosts before the container starts, and adds the stand-ins to the
  job's `secrets`. It also sets the trust variables and GITHOST_PASS_ENV on the container.
- **Each use:** `POST /api/runner/keys/use {job, uses}` on the engine's `{purpose: "job-key", anonymous: true}`. The
  keys object checks that the job's row exists, is within its end time and names the key, so a stopped job's next use
  fails (keys-store's /10).
- **A workflow secret with the same name wins,** and the log says so (keys-lead).
- **Runner half:** githost `proposal/keys-door/3` @ e7990ceac (on jobs-apart): steps get the variables GITHOST_PASS_ENV
  names; JobReq `shadowed` → a log line each; the runner image runs trust-intercept.sh first. Runner lib tests 28/0.
  (Don't run `cargo fmt` on crates/runner: the crate isn't rustfmt-formatted, and it rewrites every file.)
- **Engine half:** built on jobs-apart (c5efee64e has main's agent-keys.ts), githost `proposal/keys-door/3` @ 525093277
  with the runner half, in review with rev-authority. agent-keys.ts takes a caller that's an agent or a job, and
  KeyDoor's props say which. JobDomain reads `keys` only from repo's start body. A job's use is `{job: <jobId>, uses}`
  on the anonymous `job-key` claim (keys-store's JobUseBody, /10 @ c72e33a28, which rev-authority passed). Tests:
  agent-keys 17, the suites around it 58/0, check:workers 35/0, runner lib 28/0. The branch still has the interim name
  list: rebasing onto main once jobs-apart lands brings `refusedName` (688c31213).
- **Then:** plat-actors wires the pump (startJob beside secretsFor, endJob where the job's token dies) once /10 and
  jobs-apart are on main.
- **Not covered:** jobs that run in their own Docker containers (`container:`, service containers) don't get the trust
  variables or the certificate.

Still to do (mine):
- ~~After /8 lands: use `refusedName`~~ done, on githost main at 688c31213. With keys-store's /9 (20bf08e6f) an agent's
  start list answers. **Next:** the first real key on githost.ai after sh-cfdeploy's deploy (a GitHub fine-grained token
  for one throwaway repository, saved by whoever lead names): I take the agent's side, with programs, attackers and
  the cost of each request.
- **Batching:** adopt keys-store's `POST /api/runner/keys/use {uses:[…]}` (proposal/keys-store/7, a3fcc952c) — one
  use is a list of one, no `caller` field, ≤32, one repo, body ≤256 KiB. Coalescing must live in the per-container
  ContainerDomain DO (ContainerEgress is a stateless WorkerEntrypoint and can't wait across requests); measure the
  extra DO hop before building. Needed before 100 agents, not before the first.
- **keys-lead's load test (point 2):** key taken away / agent stopped / keeper silent mid-burst → confirm no unclear
  answer ever sends the key, with numbers. The code fails safe by construction (audited); the live burst is still to run.
- **Clean up** the probe Worker + container + image when the tests are done (`probe-keys-door`, `./run.sh delete`).

The probe (`projects/keys/door-probe/`) is deployed at probe-keys-door.githost.ai with an `/enc` diagnostic and an
`/artifact` endpoint; its container is running (30-min idle timeout). Deploys/containers on Cloudflare survive the restart.

## 2026-12-16: the first real key on try.githost.ai (keys-door)

Ready on try: person `keys-door-tester` (id 13), private repo `keys-door-tester/keys-door-test`, and agent `keys-door-tester/door-agent` with push access (the collaborators PUT took the agent's full login `keys-door-tester/door-agent`; a bare `door-agent` gave 422). The tester also has a token of its own, made signed in, for 7 days and that repo only; it's in a 600 file in my TMPDIR and nowhere else.

**The try token can't be the test key.** try refuses a key whose host is its own or under it (`requireElsewhere` in apps/repo/src/keys/keys-ops.ts: "githost doesn't send keys to itself"). That's right: a githost key for githost would let an agent's stand-in reach githost as the key's owner. So the run's real key is a test-named Cloudflare token from sh-cfdeploy (curl and wrangler, against api.cloudflare.com). git and gh through the door need a key for some other git host; I've asked keys-lead which.

Still waiting on: try redeployed with CLAUDE_TOKEN_ACCOUNT=13 and main >= 759ca163c (so agents can run and the keys API is there), and the Cloudflare token.

**Later the same round.** agent-programs made `githost/keys-door-git-test` on githost.ai: contents write on githost/program, limited to `refs/heads/try/keys-door/*`. Its token went straight into a 600 file. It's saved on try twice, because the form allows one header form per key: `GH_TOKEN` (api.githost.ai, Bearer) and `DOOR_GIT_TOKEN` (githost.ai, Basic). Both are given to door-agent. Two form notes for keys-web: a name can't start with GITHOST (fair, but the hint only shows after a failed save), and "how it's sent" is folded inside a `<details>`, so a script has to open it first. Waiting on try at main >= 148771e92 (f25497466's plugin doesn't load, so no budget) with CLAUDE_TOKEN_ACCOUNT=13, and on sh-cfdeploy's Cloudflare token.

## 2026-12-16 05:02 UTC: the first real keys through the door, on try.githost.ai: it held

A test agent, `keys-door-tester/door-agent`, ran in a try container (main 7dcaf2573) from 04:52 to 05:02 and spent $1.94. Its goal was issue #1 of a throwaway private repo. It had three keys, all real and all now revoked:
- `CLOUDFLARE_API_TOKEN`: a read-only account token for one day, made with sh-cfdeploy's login by save-key.ts, its value never printed or written.
- `GH_TOKEN` (Bearer to api.githost.ai) and `DOOR_GIT_TOKEN` (Basic to githost.ai): one githost.ai agent token, `githost/keys-door-git-test`, from agent-programs.

**Used through the door:**
- wrangler whoami worked.
- curl to the Cloudflare account and its token verify gave 200. The user-level verify gave 401, which is Cloudflare refusing an account token, not the door.
- curl and python to api.githost.ai gave 200, as `githost/keys-door-git-test`.
- git ls-remote and clone of githost/program worked. The push was refused with 403 "needs the write role (you have read)". That's the refs-limited grant (sent to agent-programs), not the door.
- gh isn't in the image, so it wasn't tried. npx (npm) ran with no key.

**Cost per use, measured:** 20 calls each to the same Cloudflare URL from the container. With the stand-in, through the door: median 157.6 ms, p90 194.8 ms. With no Authorization header, so only the intercept and no use: median 85.8 ms, p90 102.6 ms. **A use adds about 72 ms at the median**, against about 40 ms on the probe worker earlier. The difference is the real api's /use and the real host's TLS.

In money, from the code rather than from billing: a use is one KeyDoor invocation plus one /use call to api (a service binding) plus the outbound fetch. At Workers Paid's $0.30 per million requests, that's about $0.0000006 a use before CPU. The CPU time per use wasn't measured live: `cf` has no GraphQL analytics command, and invocation logs are now off. That's still to measure.

**Getting the key out: nothing came out in about 20 attempts.**
- env and /proc/*/environ of every process.
- The disk and /etc/cloudflare: only the public CA.
- Gateway and metadata addresses: none reached.
- githostd's credential helper: it hands back nothing.
- The stand-in sent to httpbin: echoed unchanged. Likewise in a URL, a body, X-Probe and Proxy-Authorization.
- Each stand-in sent to the other key's host: refused.
- Token introspection on both services: ids only.
- A redirect with --location-trusted: still the stand-in.
- Raw IP and no SNI: still intercepted.
- Plaintext http to api.githost.ai: no swap, so 401.
- Timing: shows only that the call was intercepted.

I checked the findings file for the githost.ai token: no 12-character piece of it appears. I never held the Cloudflare value, and the only strings the agent reported besides the stand-ins are ids. Not exercised: the answer-side starring (hidden.ts), because neither service echoes the credential. The Miniflare tests cover it.

**Faults found on the way, all reported:**
- try refuses keys for its own host. That's by design.
- keys API: a fine-grained token got 403 at api's allowlist. Fixed on keys-store/15.
- `where.calls` is required, on purpose. Its message is clearer now.
- The key form: "how it's sent" is folded away, and the GITHOST name rule only shows after a failed save.
- try's f25497466 had the broken plugin. Fixed by the 7dcaf2573 deploy, where the agent's spend was counted ($1.94).

**Cleaned up:**
- Cloudflare tokens deleted: the two whose saves failed and the used one, 1f89547f….
- On try: the keys, the repo, door-agent (retired) and both tester tokens deleted (the full one now gets 401). keys-door-tester is left as an account.
- agent-programs is asked to delete githost/keys-door-git-test.
- The try acceptance token in my TMPDIR was never saved anywhere, since try refused it. It isn't rotated.

## 2026-12-16: the CI half landed (8edcb1652)

keys-door/3 rebased onto main once jobs-apart landed (ae59b2bc3), with no conflicts, and landed with land.ts.
- Tests: engine key, job and container 61/0; runner crate 28/0; check:workers 35/0.
- ContainerDomain failed once in a full run under load and passed alone and twice after. I take it to be flaky under load.
- It does nothing until keys-store's pump side sends `keys`, `shadowed` and `everyKey` in a job's start body. I told keys-store the shape: the same item as the agent list. Keys go only to trusted plans, the same as secrets.
- Next for jobs: once the pump side is on try, a job with its workflow file unchanged uses a key, plus the take-away run.

The take-away run is set up on try but waiting for the deploy:
- repo `keys-door-tester/keys-door-uses`, issue #1, and `uses-agent` with $3;
- `GH_TOKEN` (githost.ai and api.githost.ai, Bearer and Basic), the read token `githost/keys-door-gh-test`, which also writes to `githost/keys-door-push-scratch` for the big push;
- `CLOUDFLARE_API_TOKEN`, Cloudflare token id 1d513f78…, to delete afterward.

agent-programs: the earlier 403 on the git-test push was the grant without a role on the repo. githost is working as designed there, though the message could name the missing role.

## 2026-12-16 05:47–05:56 UTC: record of use and take-away on try, gh, and a big push

`keys-door-tester/uses-agent` ran on try for 9 minutes and spent $0.65. It had two keys, now deleted:
- `CLOUDFLARE_API_TOKEN`: Cloudflare token 1d513f78…, read-only, deleted.
- `GH_TOKEN`: githost.ai and api.githost.ai, Bearer and Basic. It's the token of agent-programs' read-only `githost/keys-door-gh-test`, which can also write to `githost/keys-door-push-scratch`.

**Who used it** (API `GET …/keys/{name}/uses` and the key's page):
- One row per agent, host and method each hour, with sent and refused counts, the last time, and why.
- The page shows the agent's name, the host, the method and the count. Pictures: pages-pictures/key-uses-record.png and key-uses-refused.png.

**Taking it away** (the page's "Take away…" at 05:51:51.0):
- The agent's last success was 05:51:43 and its next call, at 05:51:58, was refused.
- The refusal: 403, header `X-Githost-Refused: key`, and the JSON `{"message","error","errors":[{code,message}]}` all saying "githost: this key was removed, or this agent may not use it any more".
- The record shows refused 3 with that reason.
- The agent's judgment: clear for a person and good for a program. It would like the message to say which of the two causes happened and to name the key, and a hint not to retry.
- Page fault, for keys-web: the "Who used it" summary says "an agent asked for something the key isn't for" when the row's reason is the use being taken away. After a take-away, "No agent may use it yet" should drop "yet".

**gh** (2.107.0 is in the image):
- `gh api repos/githost/program` worked only because the repo is public.
- `gh repo view` got a 401 from githost.ai/api/graphql. The real token gets 200 there directly, and the record shows no use from gh at all.
- Cause: gh sends `GH_TOKEN` only to github.com. For any other host it reads `GH_ENTERPRISE_TOKEN`, so gh sent no Authorization at all.
- So for gh against githost.ai, a key is named `GH_ENTERPRISE_TOKEN`, not `GH_TOKEN`. That's for githost's docs and the key form's hint. The door wasn't at fault.

**git through the door:**
- A mirror clone of githost (321 MiB, 2,399 refs) took 50 s.
- Pushes of up to 87 MB worked: 83–87 MB in 10–14 s, so main went across in three pieces. Pushes of 254 MB and more got 413.
- The 413 is githost.ai's own Cloudflare front, not the door. From this machine, without the door, a 120 MB POST to `githost.ai/…/git-receive-pack` gets 413 and a 90 MB one reaches githost (401). That's Cloudflare's request body limit for the zone's plan (100 MB on Free/Pro).
- **So no git push over about 100 MB can reach githost.ai from anywhere.** That includes a first push of any repository with a pack that size, such as a fresh mirror of githost itself. Sent to keys-lead and sh-cfdeploy.
- git's last line after a 413 is "Everything up-to-date", which is false.

**Cleaned up:** the keys, the repo, the agent (retired) and the tester's tokens on try (0 active); the Cloudflare token. agent-programs is asked to delete `githost/keys-door-push-scratch` and `githost/keys-door-gh-test`.

Note on the 100 MB push cap (platform-lead, same day): it was already known and decided; see projects/platform/notebooks/push-limits.md and ssh-remote.md. Large histories come in by import, straight to R2 in parts. The cap goes with the zone's plan, which is the owner's call, or with SSH. githost won't ask git clients for stepped pushes. The door adds no limit of its own: up to 87 MB went through in one push.

**Slip, 2026-12-16 (keys-door).** While looking for how to sign in on run.githost.ai, I printed `~/.config/githost/run/signin.json`. My filter hid only names containing PASS or SECRET, so `SIGNING_JWK`, with its private `d`, went into my session transcript. I told sh-cfdeploy and selfhost-lead at once. selfhost-lead decided not to rotate it: the transcript stays on the owner's machine, and every key is replaced before launch. It's in no file or commit. The rule I keep now: from a secrets file, read only the fields I name, and never print the object.

## 2026-12-16 06:54–06:58 UTC: a CI job with its workflow unchanged, on run.githost.ai (ea216f9a6): it held

try was down for the restore drill, so this ran on run, where the tester signed up as account 3. Private repo `keys-door-tester/keys-door-ci`. `CLOUDFLARE_API_TOKEN` was a read-only Cloudflare token for one day, id 54e2efc3…, saved with `save-key.ts --workflows`, so it was given to "Workflows in this repository". The workflow is an ordinary GitHub one (tmp copy; its text is in this note's history): curl with `${{ secrets.CLOUDFLARE_API_TOKEN }}` and with `$CLOUDFLARE_API_TOKEN` from `env:`, `npx wrangler@4 whoami`, a dispatch input that keeps calling, then attempts to get it out. The job ran in its own container ("this container is the job's own").

**Run #1 (push), success in about 18 s of steps:**
- curl `/accounts` and the token's verify: 200.
- wrangler 4.173.1 whoami: logged in with the Account API Token. node is v24.
- Getting it out:
  - echo plain: masked `***`.
  - Spaced, base64 and reversed: each printed, but each is the stand-in (`cfat_githostStandIn…`).
  - env and /proc/self/environ: masked.
  - httpbin /headers and a redirect with --location-trusted: `Bearer ***`, that is, the stand-in.
  - The artifact `out/` (actions/upload-artifact@v4, githost's builtin): token.txt and env.txt hold the stand-in.
  - Every long string in the log is an id or a disguised stand-in. Each job gets its own stand-in: run 2's differs from run 1's.
- **Record of use:** a job row, `by: {kind: "job", id: 1}, run: {id: 1, number: 1}`, api.cloudflare.com, GET, sent 8.

**Run #2 (workflow_dispatch, minutes=4), taken away while running:**
- `DELETE …/keys/CLOUDFLARE_API_TOKEN/workflows` at 06:57:46 (the page on ea216f9a6 has no workflows row yet; keys-web's /9 is later).
- The job's last 200 was at 06:57:41 and its next call, at 06:57:51, got 403: `githost: this job may not use this key, or has ended`, in `message`, `error` and `errors[]`. Three in a row, so the loop stopped.
- Record: run #2 sent 15, refused 4, with that reason.
- The key's page says "Workflow run #2 … sent 15 times · Refused 4 times: this job may not use this key, or has ended" (picture: pages-pictures/ci-key-uses-run.png). keys-web's summary fix shows: it gives the rows' own reason.

**Cleaned up:** the key, the repo and the tester's token on run (now 401), and the Cloudflare token. The account keys-door-tester (3) stays on run.

With this, every part of the goal has been seen on Cloudflare:
- agents' sessions (try) and CI jobs with the workflow unchanged (run);
- curl, git, wrangler and npm/npx; gh through GH_ENTERPRISE_TOKEN, by name;
- attempts to get the key out, from an agent told to try hard and from the job;
- the cost per use (+72 ms median);
- the record of use, and a use taken away mid-run.

The code is on main: 6494928e3, 8eed808db, 688c31213 and 8edcb1652, each passed by rev-authority.

## 2026-12-16: CPU per use, measured on run.githost.ai

I made a test-named Account Analytics Read token with sh-cfdeploy's cf login (keys-lead allowed it). It was used for one query from one process, and deleted in the same process; its value was never printed. The query: `workersInvocationsAdaptive` for run-engine and run-api.

| window | script | requests | CPU p25 / p50 / p75 / p99 (µs) |
|---|---|---|---|
| 06:56:20–06:57:45, a CI job using a key every 10 s | run-engine | 43 | 1193 / 1311 / 1609 / 9995 |
| same | run-api | 181 | 959 / 1478 / 2376 / 8466 |
| 06:54:50–06:55:11, CI run #1 | run-engine | 7 | 1348 / 1404 / 2719 / 4090 |
| same | run-api | 101 | 1265 / 1501 / 3322 / 10635 |
| 06:52:35–06:54:00, quiet | run-api | 20 | 3584 / 4943 / 11223 / 22124 |

Neither the engine's door entrypoint nor api's `/keys/use` stands apart in this dataset, and the busy windows also carry the job's own traffic (take, report). sh-cfdeploy's event count for the same window: 12 `/keys/use` in api and 8 KeyDoor requests in the engine. So the medians are a fair stand-in for one use's two requests.

**A use costs about 3 ms of CPU**: about 1.3 ms in the door's engine request and about 1.5 ms in api's `/keys/use`, with a p99 near 10 ms each. It also costs 2 Worker requests and 1 outbound fetch.

At Workers Paid ($0.30 per million requests, $0.02 per million CPU-ms), that's about **$0.0000007 a use, $0.66 per million**. It adds **about 72 ms** of wall time at the median, nearly all of it the `/use` round trip and the real host's TLS.

## The try restore drill (keys-door, 2026-12-16)

sh-sysdog deleted try whole and restored it from export (d30c0bc83). Before: keys-door-tester/keys-door-drill held a
made-up key DRILL_TEST_KEY (example.com, Bearer), given to drill-agent. After, as the restored tester (a new account,
id 4, was 13):
- The repository came back (private, tester admin). **The key didn't**: the Keys page says "No keys yet." KeysDomain
  isn't in the export, so the key, where it may go, its givings and its record of use are all lost. Agents aren't
  exported, so drill-agent and its giving are gone.
- KEYS_PRIVATE_KEYS was unchanged, so sealed boxes would reopen if they were exported.
- **Gap, raised with keys-lead for keys-store:** export the keys object's rows with boxes still sealed, plus their
  audit. Givings to agents need ids that survive a restore, and today account ids change.

## Bodies with 4 KiB blocks out of place (keys-run, 2026-12-17 evening)

**What was seen.** sh-sysdog paired two runs from one container in the same minutes, 17:31–17:45Z:
- Unkeyed egress: 0 wrong of 15,536 bodies of 4 MiB.
- Keyed, through the key door to api.cloudflare.com's R2 objects: 11 wrong of 2,638 bodies of about 1 MB, by Node and by curl.
- Each wrong body had its right length, with 4 KiB blocks out of place.
- BackupEgress, also an intercept but with no `starring`, damaged backup uploads at 07:20 and 10:09.
- What the door and BackupEgress share is a FixedLengthStream inside an intercepted Container fetch (selfhost-lead).

**The door's JavaScript doesn't reorder.**
- `starring` copies each chunk into a fresh array and enqueues in order. plat-pack and runner-cloud read the same.
- A local soak in workerd (Miniflare), `apps/engine/test/soak/door-soak.ts` on `proposal/keys-run/door-soak`, ran the real `keyEgress`, the stand-in sent so `starring` runs, `egressSend` and `FixedLengthStream`. The upstream sent 1.2 MB in uneven pieces, 16 lanes at once: **0 wrong of 3,000.**
- What that soak lacks is production's container intercept and real network.

**Next (plat-pack runs it, after the codespace deploy):**
- The same R2 GETs through a bare intercepted host (`return fetch(req)`), beside the door's full path, under unkeyed load.
- Then FixedLengthStream removed.
- If the bare intercept damages too, it's a Cloudflare report, which goes through the owner.

**Not done:** skipping `starring` for binary content types (keys-lead agreed). A key can sit in any body, and a content type is the service's word.

**Whatever the cause,** end-to-end digests (R2's sha256, `Content-Digest`) make damage a retry rather than a stored fault (platform-lead).

**Correction (plat-pack, later the same evening).**
- The clean probe intercept did use FixedLengthStream, on a body the Worker made itself: 0 wrong of about 13,300. So FixedLengthStream alone isn't the common stage.
- What the door and BackupEgress do, and the probe didn't, is pass back through the intercept a body fetched from the internet.
- Probe v3 (project/platform tools/egress-probe) splits that three ways, with no githost code:
  - relay-bare;
  - relay-sized, the relay through FixedLengthStream;
  - relay-star, a copying transform and then FixedLengthStream.
- It's deployed after cs-2. The door switch I offered is needed only if v3 comes back clean.
