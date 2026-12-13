---
state: todo
labels: [scale, containers]
---

# One 6 GiB engine container per awake repository caps the account at about 10,000 active repositories

The Engine DO runs one container per repository, on `standard-2`: 1 vCPU, 6 GiB (`apps/gateway/src/container.ts:22`, githost main 54d15cb8). It sleeps 30 minutes after its last use, and prewarm (`prewarm.ts`) starts it on signed-in page views. CI runners draw on the same pool (`ci/runner.ts:33`).

An account can run 60 TiB of container memory at once by default (https://developers.cloudflare.com/containers/platform-details/limits/, fetched 2026-12-13). That's about 10,240 engines. At 300k tenants, if 3% touch a repository within half an hour, new starts fail. Raising it is a limit increase, which the goal excludes.

Done when:
- The engine's peak concurrency is written down, against measured memory use per repository: what a 6 GiB instance actually needs for reads versus pushes.
- Either engines are sized and slept so that the expected awake set fits the plain account's limits at hundreds of thousands of tenants, or the engine serves many repositories per container. Either way, with the arithmetic in ARCHITECTURE.md.
- Prewarm can't start more containers than a budget allows.

## Notes

- Filed by plat-retire, 2026-12-13, from the goal audit (projects/platform/notebooks/goal-audit.md, clause 6). Fork this to the code or engine project if it's theirs.
