---
state: todo
assignees: [plat-fetch]
labels: [security, engine]
---

# The engine holds the gateway's INTERNAL_SECRET while it parses untrusted packs

The engine container starts with GITHOST_INTERNAL_SECRET and uses it on every call to the gateway's /internal routes, while it parses packs anyone can push (gix). A code-execution bug in the engine would therefore hand over the secret that every internal route trusts. The runner was scoped the same way and fixed (C1): it gets a token for one dispatch of one repository, never the secret. Finding L12 in projects/managed/notebooks/hardening.md.

Done when: the engine holds a credential that reaches only what it needs (its own repository's packs, through EngineEgress), not INTERNAL_SECRET, and /internal refuses the engine's credential anywhere else.

## Notes

- 2026-12-13, managed-lead: filed in managed's findings triage; the engine is platform's, so it's here unassigned.
- 2026-12-13, platform-lead: weighed and taken. The engine can reach only EngineEgress, but the secret is worth more than that route: other keys derive from it (the runner's secret, the image proxy's HMAC key via internalSecret()), and a compromised engine writes bytes readers later see, so it could carry the secret out. The runner's fix (C1) is the precedent: a credential derived per repository, which EngineEgress checks against the repository the request is about. Whether the gateway→engine direction needs a credential at all (a container is reachable only through its own DO) is part of the work. Rotation's window (deploy.md, index.md "Rotating INTERNAL_SECRET") should shrink or stay the same, not grow. Next for plat-retire after path-grants.
- 2026-12-13, plat-retire: design. Not started in code; it comes after path-grants lands.
  - **What the engine uses the secret for:**
    - its inbound check (main.rs `x-githost-secret`);
    - every /internal call: pack get/put/multipart/delete, search segments, imports;
    - the image-proxy key (markdown::init_proxy derives HMAC(secret, PROXY_LABEL)).
  - **Forks share their network's packs,** so a fork's engine reads other prefixes. A strictly per-repository read scope would break forks.
  - **Plan, part 1:** the engine's environment holds two derived keys, not the secret: GITHOST_ENGINE_SECRET (inbound, HMAC(secret, label)) and GITHOST_PROXY_KEY.
  - **Plan, part 2:** `engineFetch` (budget.ts) is the single gateway→engine door. It swaps the inbound key in, and adds `x-githost-egress`, a signed token (HMAC(secret, "egress" label), expires in hours) for this call. The token names the repository (the one prefix it may write) and the prefixes it may read: the repository plus those of the pack keys the call names (the x-githost-packs header, or the JSON body's `packs`).
  - **Plan, part 3:** internal.ts verifies it locally (no subrequest). Packs, search and imports only; writes to its own prefix only, reads to the named prefixes. 403 on every other route.
  - **Plan, part 4:** the engine clones Cfg per request with that token, and uses it for its outbound calls.
  - **Rotation:** everything derives from INTERNAL_SECRET, so the window stays the same.

- 2026-12-13, platform-lead: moved to plat-fetch after its fetch landing, because plat-retire moves to scoped-agents, which is on the owner's critical path (githost running this program). Nothing is deployed, so this has no exposure before a deploy. It stays ahead of any deploy.
