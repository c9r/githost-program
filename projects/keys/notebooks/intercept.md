# What an intercepted container needs, and what the Worker sees

*keys-lead, 2026-12-15. Measured with `../probe`: in Docker with a made-up authority, and under `wrangler dev` with
Cloudflare's own interceptor, amd64. keys-door has since seen all 18 get through on Cloudflare itself.*

## Trust

| The container has | Programs that get through, of 18 |
|---|---|
| nothing added | none (Docker run only) |
| Cloudflare's certificate in the system store | 10: curl, wget, git (3 ways), Python's urllib, aiohttp, pip, gh, bun |
| that, and the variables below | all 18: also Node (2 ways), npm, requests, httpx, uv, deno, wrangler |

The variables, as `../probe/trust.sh` sets them: `NODE_EXTRA_CA_CERTS` names Cloudflare's certificate alone. The rest
(`SSL_CERT_FILE`, `REQUESTS_CA_BUNDLE`, `CURL_CA_BUNDLE`, `GIT_SSL_CAINFO`, `PIP_CERT`) replace a program's list, so each
names the system's whole bundle, or hosts that aren't intercepted would stop working. `DENO_TLS_CA_STORE=system,mozilla`.

The certificate is made when the container starts, so this runs at each start, as root, before anything else. The file is
there only if an HTTPS intercept was registered before the start.

**Not tried:** Java (it keeps a store of its own), Docker inside a job, Ruby, Terraform, programs that pin a certificate,
and a shell that clears its environment (`sudo` does, by default).

**Git asking for a password works.** product-head's test saw the password never arrive. Its service answered 401 without
`WWW-Authenticate`, and git sends a password only when asked. With that header it passes; without it, it fails the same
way here.

## What the Worker is handed

- **`Host` is believed.** TLS to www.example.com with `Host: elsewhere.test` arrives as `https://elsewhere.test/…`. So the
  door compares the URL's host with the one the intercept was registered for.
- **The path arrives tidied:** `/a/../b` and `/%2e%2e/b` are resolved before our code runs, and what was written is gone.
  `//`, `%2F` and `%5C` arrive as written. A request rebuilt from the parsed URL therefore sends what was checked, and
  those three have to be refused wherever a path is named.
- **A header sent twice arrives as one, joined by a comma,** so a stand-in beside something else isn't the whole value.
- **HTTP/1.1 only.** A client that asks for HTTP/2 gets 1.1. gRPC would not work; not tried.

## On Cloudflare (keys-door, reported 2026-12-15)

- All 18 programs get through, and a host with no intercept keeps its own certificate.
- **`container.exec` doesn't pass on the variables set in the image.** Locally it does, so this shows only once deployed.
- An intercept adds about 10 ms, and a use of a key about 40 ms more against a stand-in object. Runs and output: [door.md](door.md).

## Logs (2026-12-16, keys-lead, from sh-cfdeploy)

Workers Logs' invocation events recorded only the incoming request's headers, so a key the door adds on the way out was
never logged. The container's egress token (`x-githost-egress`, a 6-hour HMAC) and its authorization were logged, readable
only in the Cloudflare account githost.ai is deployed to; each was dead within 6 hours, and the events age out in 7 days (no API deletes
them). Invocation logs are off for every Worker from fc4d43732 (config/worker-config.ts), live on try first.
