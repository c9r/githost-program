---
state: todo
assignees: [plat-d1]
labels: [containers, deploy, owner]
---

# Nothing but the account bounds how many engine containers are awake

Containers under the Durable Object scheduling policy can't set max_instances. Cloudflare's docs say "running instances count toward your account limits", which is 60 TiB of memory by default. Past that, container starts fail. Sizing by repository (basic, 1 GiB) puts the ceiling at about 60,000 awake engines, and the 2-minute idle bounds how long each stays.

Done when: DEPLOY.md states the limit, the arithmetic, what fails past it and what an operator watches. The owner has seen it before the first deploy.

## Notes

- 2026-12-13, platform-lead: found by plat-record. Raising the limit is a Cloudflare account request, which is the owner's call. I'll write the DEPLOY.md lines with the docs-drift pass.
- 2026-12-13, platform-lead: handed to plat-d1. The events and queues part comes last, after plat-git's sharding.
