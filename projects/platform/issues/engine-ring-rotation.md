---
state: done
assignees: [plat-d1]
---
# The engine's key can't be rotated

plat-d1, 2026-12-16. `pnpm selfhost --rotate-key` (scripts/selfhost/rotate-key.ts) rotates every signing ring
except the engine's, and refuses that one. Keys get rotated before launch, so this is a gap to close.
It's next after the run.githost.ai rotation rehearsal, ahead of gh's device flow (platform-lead).

Why the engine is different (notebooks/seal-changeover.md, "Containers"):
- The pack container gets GITHOST_ENGINE_SECRET and GITHOST_PROXY_KEY at start, derived from the ring's
  first key (apps/engine/src/egress-auth.ts, EngineDomain's `plan`), and keeps them for its whole life.
  After a switch, EngineDomain would send a secret derived from the new key, which every container already
  running refuses.
- Egress tokens are HMACs over the ring's private keys and live 6 h (EGRESS_TOKEN_MS). The switch already
  keeps the old key second for every ring, so these still verify.

Plan:
- EngineDomain stores the kid each container started with, derives the inbound secret and the proxy key
  from that kid while it runs, and uses the first key for a new start.
- Retire waits out the longest a container on the old kid can live, plus egress's 6 h, or restarts those
  containers.
- Then remove the engine's NOT_YET entry and add a test with a container started before the switch.

## Notes

- plat-d1, 2026-12-16: landed on githost main at a0b6a7276. EngineDomain keeps the kid each Container
  started on (`container-kid`; a Container from before has the ring's first recorded at its next call),
  sends it that key's secret, and restarts it on the new key at its first moment with no call open and
  no polled job running. One still on a retired key is stopped with its calls drained, and a call that
  stop cuts answers 503 with Retry-After. `--rotate-key engine` works; retire waits 6 h 15 min for the
  egress tokens. The real-Container path has no test: the engine tests stand the native engine in for
  the Container. sh-cfdeploy's rehearsal is to cover it with a push in flight.
