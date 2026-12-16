---
state: todo
assignees: []
labels: [githost, durable-objects, repo, collab, bug]
---

# Repo: a merge decision asked while its pull closes stays open on the closed pull

Found by plat-actors, 2026-12-14 (suspects). `apps/gateway/src/repo.ts` at githost main 08b58a980.

`decisionAsk` checks that the subject is open (:6450–6465, only for `kind=merge`), awaits `principal()` (:6467, an Account RPC), and then calls `askDecision` (`repo/decisions.ts:755`), which doesn't read the subject again. A close or merge in that window runs `withdrawReview` first, and then the decision is inserted open. It stays in the holder's `for=@me` until someone acts on it. Severity: a stuck item.

Done when the transaction reads the subject again and refuses (422) a merge decision on a closed or merged pull. Test: patch ACCOUNT so `profile()` closes the pull through the instance before it answers, then assert that no decision is open.
