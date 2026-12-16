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
