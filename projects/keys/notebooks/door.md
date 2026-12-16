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

**The content-encoding question is answered on Cloudflare, and the earlier "strips it" was the wrong way round.**
The question was whether a `br`/`zstd` label could sit over plaintext the runtime had already decoded, which the new
code would refuse (a 502 that looks like a broken key). It can't, on the egress path, and here is why: the door
forces `accept-encoding: identity` on the outbound request, so the runtime never negotiates compression and never
decodes. Measured through the real door — the probe's `/gzip` and `/deflate` return the key compressed, with the
`content-encoding` header — the body reaches the scrubber **still compressed, header intact** (HTTP 200, the key
starred: the scrubber decompressed it and found it). Had the runtime decoded and stripped the label, the bytes would
be plaintext; had it decoded and left the label, the new code would 502. Neither happened. So **on the egress path,
a `content-encoding` that comes back at all means the body is still compressed** — the scrubber is right to trust it
that far, and right to refuse a label it can't undo. (This is the opposite of what a bare `fetch()` does, where the
runtime adds its own `accept-encoding`, decodes, and strips the header. The forced `identity` is what changes it.)
