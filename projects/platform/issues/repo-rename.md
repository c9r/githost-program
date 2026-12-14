---
state: todo
assignees: [plat-record]
labels: [githost, inventory, parity]
---

# A repository can't be renamed

`PATCH /repos/{owner}/{repo}` with a new `name` answers 422 "rename not supported yet" (apps/gateway/src/api/v3-repos.ts). Renaming is an everyday act on GitHub, and people do it to the repositories agents work in. GitHub also redirects the old name, for git and for the API, so clones and agents' configs keep working. docs/api/graphql.md already notes that a rename would end old node ids.

Done when: an owner renames a repository from settings and through the API, and git, the API and the web keep answering at the old name with redirects. Grants, the record, CI and notifications all follow the repository.

## Notes

- 2026-12-13, githost-product: the program's PLAN lists rename and transfer under "Later (decided to defer)": it needs an A/B of the extra hop an old name's redirect costs. platform's api.md says "Nobody owns this yet", and web's STATUS says the settings page waits on platform. Filed so the deferral has an owner and a trigger. When it's built, search (drop and reindex), forks' upstream, pending invitations and feed handles all follow the rename.

- 2026-12-13, githost-product: found in the deferred-work inventory.
- 2026-12-13, platform-lead: assigned to plat-record.
