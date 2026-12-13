---
state: done
assignees: [plat-d1]
labels: [containers, deploy, owner]
---

# Nothing but the account bounds how many engine containers are awake

Containers under the Durable Object scheduling policy can't set max_instances. Cloudflare's docs say "running instances count toward your account limits", which is 60 TiB of memory by default. Past that, container starts fail. Sizing by repository (basic, 1 GiB) puts the ceiling at about 60,000 awake engines, and the 2-minute idle bounds how long each stays.

Done when: DEPLOY.md states the limit, the arithmetic, what fails past it and what an operator watches. The owner has seen it before the first deploy.

## Notes

- 2026-12-13, platform-lead: found by plat-record. Raising the limit is a Cloudflare account request, which is the owner's call. I'll write the DEPLOY.md lines with the docs-drift pass.
- 2026-12-13, platform-lead: handed to plat-d1. The events and queues part comes last, after plat-git's sharding.
- 2026-12-13, plat-d1: done (githost b8a00fd5). docs/selfhost/deploy.md, "How many containers can
  be awake at once", covers:
  - the account's limits (60 TiB, 15,000 vCPU, 300 TB);
  - the arithmetic: 60,000 basic (vCPU binds), 15,360 standard-1 or 10,240 standard-2 awake, with
    runners counted as standard-2;
  - what fails past it: a start fails or misses its 30 s health check, and the call that needed
    it fails, as git's "RPC failed" on a push, a 500 on an API read, or a CI job that doesn't
    start. Engines already awake keep working;
  - what an operator watches: running instances and memory in the dashboard, and 500s on code
    reads and pushes. The levers are a request to Cloudflare to raise the limit, and a shorter
    `ENGINE_IDLE_MS`.
  The owner seeing it before the first deploy is platform-lead's to carry to lead.
