# Seals across a deploy, and rotating their keys

plat-d1, 2026-12-16. For whoever next changes the seal (packages/lib/src/claims.ts) or rotates a key.

## What happened

Two deploys failed calls for about five minutes each: githost.ai at 03:17–03:20:47 UTC and run.githost.ai at
03:42:39–03:47:49. Both times a commit had added a field to the seal (`credential.expiresAt`, in
b527f893f). auth on the new code signed seals with it, and a Worker or Durable Object still on the old
code refused them, because the parser is strict. api answered 500 "auth answered a seal api can't open",
git answered "internal error", and starts got 401 "The seal's payload isn't one". The same commit also
regenerated the frozen claims fixtures, which is what their rule exists to stop.

sh-cfdeploy found every Worker on one version at 100% with matching kids the whole time. runner-reliable
measured why (reliability.md, "What a deploy does"): a Durable Object keeps its old code until it next
goes idle, 4 to 6 minutes for one with a minute alarm. So "100%" doesn't mean every reader has the new
code, and no deploy script can wait it out.

## What landed (githost main f48efc280)

- **Readers first.** The parser stays strict, so a field that narrows a seal is never ignored
  (rev-authority's rule). A change to the seal ships in two releases: one that reads both shapes and still
  writes the old, then one that writes the new.
- **503, never 500.** A seal a Worker can't open yet (another version, a kid missing from a ring it lists,
  a key no shape here takes, under a signature that verifies) is 503 with Retry-After 5. An expired seal
  is still 401 `claims-expired` before any 503, so its holder renews instead of retrying for ever. So
  are known keys in a forbidden shape and an issuer the Worker lists no ring for. git's smart-HTTP keeps
  the 503 (`failedResponse`). git's client doesn't retry a 503, so for git this only makes the message
  true. Readers-first is what removes the window.
- **Frozen fixtures.** `packages/lib/test/fixtures/claims/frozen.json` holds a digest of each released
  fixture's request and of the claims it opens to. The test fails if one is remade or removed, and
  generate.ts only writes new ones. A refusal's status may change by hand.
- **Diagnosis.** api's and mcp's "can't open" 500 names the refusal and the seal's kid.

## Rotation (proposal/plat-d1/rotation-1)

`pnpm selfhost --rotate-key <ring>` takes one step per run (scripts/selfhost/rotate-key.ts), as
design/secrets.md set out:
1. Publish: the new key goes second in the ring, with its public half on every Worker.
2. Switch: at least 15 min later. The new key signs, and the old key stays second until retire.
3. Retire: after the longest seal plus 15 min (24 h 15 min for repo). The old key goes, private and public.

**Containers (platform-lead asked).** Every ring but the engine's is opened and signed only in Workers and
Durable Objects. Containers only carry seals, whose lifetimes the retire wait already counts, so the 15 min
holds for those rings. The engine's ring is different, and `--rotate-key engine` refuses for now:
- its pack container gets GITHOST_ENGINE_SECRET and GITHOST_PROXY_KEY, derived from the ring's first key,
  when it starts, and keeps them for its life. A switch would make EngineDomain send a secret that the
  containers already running don't know.
- its egress tokens (6 h) are HMACs from the ring's private keys, which is why the switch keeps the old
  key second for every ring.
What would unblock it: EngineDomain sends the inbound secret of the kid it started the container with
(kept in its storage), and retire waits out the container's life, or restarts it.

The 15 min is three times the measured Durable Object lag. It's a guess with margin, not a measurement
of the worst case. If a later measurement finds longer, raise PUBLISH_WAIT_MS.

## Open

- A leaked key needs the fast path (drop at once), which `--rotate-key` doesn't do. Today that means
  editing the kept KEYSET by hand.
- scripts/selfhost/*.test.ts isn't run by any suite. Run it by name.
