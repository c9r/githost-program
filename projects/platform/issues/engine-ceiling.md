---
state: done
assignees: [plat-record]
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
- 2026-12-13, platform-lead: done, by plat-record. Writing packs one entry per chunk lets repacks fit their instance (aa5cc66e). Prewarm runs only on a writer's push discovery, at most 30 repositories a minute per isolate (b7ffdb2f). The idle time is 2 minutes (4fab01ab). Each repository is sized by object count and bytes: basic up to 2M objects, standard-1 up to 12M, standard-2 beyond or when unknown; a push that outgrows its class is refused once with "push again" (2f8e0970). A basic engine restarts after half its memory in pushes, and stops wait for calls in flight (0e079ead). The arithmetic is in ARCHITECTURE.md "Engine sizing and the awake set" (e8c010a8). Measured: about 100 MiB + 200 B per object (notebooks/engine-ceiling.md). Follow-ups are filed: anonymous-engine-reads-wake-containers, engine-retained-memory-linux and container-account-limit.
