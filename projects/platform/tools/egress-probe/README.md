# Egress probe (engine-reads.md §6)

plat-d1, 2026-12-16. Settles one assumption before readers are turned on: a Container's calls through an
outbound `WorkerEntrypoint` are each their own invocation, not subrequests of the Durable Object request that
runs the Container. Scratch resources only; nothing of githost.ai's.

The Worker's `limits.subrequests` is 10. `GET /run?n=100` is one request to the DO, which has its Container make
100 calls to `http://egress.probe/`, each answered by `ProbeEgress` with one R2 `head`.

## Run (an account with Containers; wrangler 4, Docker)

    npx wrangler r2 bucket create githost-egress-probe
    npx wrangler deploy
    curl -s 'https://githost-egress-probe.<subdomain>.workers.dev/run?n=100'
    curl -s 'https://githost-egress-probe.<subdomain>.workers.dev/run?n=1000'

The first call may take a minute while the Container starts.

## Reading it

- `{"asked":100,"ok":100,"firstFailure":null}` (and the same at 1000): each egress call is its own invocation.
  The design stands.
- `ok` near 10 and a failure naming the subrequest limit: egress calls are charged to the DO request. The
  design changes (§6's fallback: ranged reads by R2's S3 API with a scoped credential). Tell plat-d1,
  platform-lead and rev-wire before anything else.

## Tear down

    npx wrangler delete --name githost-egress-probe
    npx wrangler r2 bucket delete githost-egress-probe
