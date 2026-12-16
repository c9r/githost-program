# Does everything trust Cloudflare's intercept?

*keys-lead, 2026-12-15. product-head's open question: githost can add a key to a request on its way out only if the
program accepts the certificate Cloudflare makes for the intercepted host.*

`tools.sh` runs 18 programs against a made-up service with a made-up key. `wire.sh` shows exactly what an intercept
hands the Worker. `trust.sh` is what a container would do at its start. The same three run in:

- **Docker,** with a made-up authority: `docker build -t keys-probe:dev . && ./docker.sh`
- **Cloudflare's own interceptor, locally:** `wrangler dev --port 8931 --var RUN_KEY:local`, then
  `curl -N 'http://127.0.0.1:8931/?run=local'`
- **Cloudflare** (below). It also times a call to `www.cloudflare.com/cdn-cgi/trace` with and without an intercept, the
  only outside address that is really called, apart from one request to registry.npmjs.org for its certificate.

## On Cloudflare

One Worker and one container application, both `probe-keys-trust`; no domain, no binding to anything else, no secret.
The address answers only with the run key, and each run destroys its container at the end.

```
KEY=$(openssl rand -hex 16)
wrangler deploy --var RUN_KEY:$KEY          # builds ./Dockerfile for amd64 here, about 480 MB compressed
curl -N "https://probe-keys-trust.<subdomain>.workers.dev/?run=$KEY" | tee run.txt     # 3 to 5 minutes; run it twice
wrangler delete --name probe-keys-trust
wrangler containers list                    # then: wrangler containers delete <id>
wrangler containers images list             # then: wrangler containers images delete <its image>:<tag>
```

Wanted back: both runs' `run.txt`, and the three lists showing it's gone.
