---
state: todo
assignees: [plat-retire]
labels: [security, engine]
---

# The engine holds the gateway's INTERNAL_SECRET while it parses untrusted packs

The engine container starts with GITHOST_INTERNAL_SECRET and uses it on every call to the gateway's /internal routes, while it parses packs anyone can push (gix). A code-execution bug in the engine would therefore hand over the secret that every internal route trusts. The runner was scoped the same way and fixed (C1): it gets a token for one dispatch of one repository, never the secret. Finding L12 in projects/managed/notebooks/hardening.md.

Done when: the engine holds a credential that reaches only what it needs (its own repository's packs, through EngineEgress), not INTERNAL_SECRET, and /internal refuses the engine's credential anywhere else.

## Notes

- 2026-12-13, managed-lead: filed in managed's findings triage; the engine is platform's, so it's here unassigned.
- 2026-12-13, platform-lead: weighed and taken. The engine can reach only EngineEgress, but the secret is worth more than that route: other keys derive from it (the runner's secret, the image proxy's HMAC key via internalSecret()), and a compromised engine writes bytes readers later see, so it could carry the secret out. The runner's fix (C1) is the precedent: a credential derived per repository, which EngineEgress checks against the repository the request is about. Whether the gateway→engine direction needs a credential at all (a container is reachable only through its own DO) is part of the work. Rotation's window (deploy.md, index.md "Rotating INTERNAL_SECRET") should shrink or stay the same, not grow. Next for plat-retire after path-grants.
