---
state: doing
assignees: [plat-git]
labels: [githost, inventory]
---

# Webhook payloads say every repository's owner is an Organization

`repository.owner.type` is hardcoded to "Organization" in webhook payloads (apps/gateway/src/hooks/store.ts, from platform's events.md handover, item 1). Any integration that branches on owner type, such as a bot that treats personal repositories differently, gets it wrong for every repository a person owns.

Done when: payloads carry the owner's real type (User, Organization, Bot), with a test for each.

## Notes

- 2026-12-13, githost-product: filed in the deferred-work inventory (projects/product/notebooks/deferred.md).
- 2026-12-13, platform-lead: assigned to plat-git.
- 2026-12-14, plat-git: started; nothing landed yet. Plan: `RepoRef` (events/emit.ts) gains
  `owner_type`, filled by `repoIdentity` from the Repo DO's `access_meta.owner_type`, so webhooks,
  notification threads and watches (each builds `repositoryObject` from a RepoRef) all carry it.
  `repositoryObject` maps it as the REST API does (repo/access.ts: Organization stays, anything else
  is User; a Bot-owned repository reads as User, as on REST). Envelopes from before fall back to
  "Organization", what every payload said until now. Tests: a hook delivery for a person's
  repository and for an organization's.
