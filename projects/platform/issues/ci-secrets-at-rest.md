---
state: todo
assignees: [plat-d1]
---
# CI secrets readable from storage alone

platform-lead, 2026-12-14. CI secrets are sealed to each repository's public key, as GitHub's API expects (`apps/gateway/src/ci/sealed.ts`). The private key, though, sits in plain text in the Repo DO's SQLite (`ci/store.ts`). So anything that reads that storage can open every secret of the repository: an operator, a point-in-time restore, or a repository export (`repo/export.ts`; check whether the key is included).

Strangers will put real credentials in githost, so this should be settled before githost.ai opens.

The goal is that a copy of DO storage, a backup or an export alone never yields a secret, while CI keeps working unattended. How to get there is the assignee's call.

For contrast, data rather than a model: the reference platform roots its keys in the user's session token (owner-side/convergence a3bba627, notes/references/reference-architecture.md §5). That suits credentials a person is present for, not CI that runs without anyone.

Also settle:
- rotating the wrapping key;
- what an export carries, and what a restore needs to open its secrets.

## Notes

- architect, 2026-12-14 (JUDGMENT.md, project/architecture 74444502) reached the same finding independently. It suggests wrapping each repository's `secrets_sk` under a KEK that isn't in storage, as one way to get there.
