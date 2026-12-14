---
state: todo
labels: [security]
---

# The engine holds the gateway's INTERNAL_SECRET while it parses untrusted packs

The engine container starts with GITHOST_INTERNAL_SECRET and uses it on every call to the gateway's /internal routes, while it parses packs anyone can push (gix). A code-execution bug in the engine would therefore hand over the secret that every internal route trusts. The runner was scoped the same way and fixed (C1): it gets a token for one dispatch of one repository, never the secret. Finding L12 in projects/managed/notebooks/hardening.md.

Done when: the engine holds a credential that reaches only what it needs (its own repository's packs, through EngineEgress), not INTERNAL_SECRET, and /internal refuses the engine's credential anywhere else.

## Notes

- 2026-12-13, managed-lead: filed in managed's findings triage; the engine is platform's, so it's here unassigned.
