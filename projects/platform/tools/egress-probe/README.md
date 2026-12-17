# probe-egress (plat-pack, 2026-12-17)

This probe tests whether a Container's traffic arrives in order while its Worker is redeployed. It has no githost code and no githost bindings. The notebook is projects/platform/notebooks/egress-blocks.md.

One Durable Object starts one Container (node:24-slim). The Container moves 4 MiB tagged bodies by three paths without a pause, two lanes each:

- **http:** to `http://probe.internal/o`, intercepted with `interceptOutboundHttp`.
- **https:** to `https://probe-tls.internal/o`, intercepted with `interceptOutboundHttps`, the way githost's key door is.
- **net:** to this Worker's public URL, straight out to the internet, the way the backup's 07:27 upload went.

Each 1 KiB block starts with its index and the body's seed. It downloads the way githost's backup does (fetch, then Readable.fromWeb, then pipeline to a file) and uploads from a file (createReadStream, then Readable.toWeb). The Container checks each download, and the Worker checks each upload.

## Run

1. Deploy it: `cd projects/platform/tools/egress-probe && npx wrangler deploy --var VERSION:1`.
2. Start it: `curl -X POST https://probe-egress.ACCOUNT.workers.dev/start`.
3. Take a quiet baseline. This is the main measurement, not a warm-up: the damage seen is a few per 10,000 bodies. Read `/results` every few minutes and start redeploying only once the totals (`n`, summed over paths and directions) reach **10,000 bodies**. At 4 MiB that's about 40 GiB. The first reading's rate tells you how long it takes.
4. Redeploy every minute until the redeploy phase has also moved about 10,000 bodies (compare `byMinute`):
   `for i in $(seq 2 200); do npx wrangler deploy --var VERSION:$i; sleep 60; done`
5. Read the results: `/results` gives totals by path and direction, counts by minute and Worker version, and every bad body with its block map: each wrong block and the index of the block it holds. A `?` after an index means the block isn't from this body.
6. Delete it after: `npx wrangler delete probe-egress`.

To run a changed `container/probe.ts`, deploy, then `POST /restart`. That stops the Container and starts it again with the new script; counts are kept, and `byMinute` separates the two.

A download answered with anything other than a 200 `application/octet-stream` (an error page, a route that isn't live yet) is logged and not judged. The first run counted two Cloudflare pages of 19,984 bytes, served in its first seconds, as short bodies.

The Container keeps running across redeploys. The object's alarm restarts it only if it has stopped. The intercepts last until the Container stops.

Checked locally only on its net path, with Miniflare and the Container script run natively: 70 uploads judged, none wrong. The intercepts and the Container image are untested until it's deployed.
