---
state: done
assignees: []
labels: [githost, durable-objects, repo, collab, bug]
---

# Repo: a merge decision asked while its pull closes stays open on the closed pull

Found by plat-actors, 2026-12-14 (suspects). `apps/gateway/src/repo.ts` at githost main 08b58a980.

`decisionAsk` checks that the subject is open (:6450–6465, only for `kind=merge`), awaits `principal()` (:6467, an Account RPC), and then calls `askDecision` (`repo/decisions.ts:755`), which doesn't read the subject again. A close or merge in that window runs `withdrawReview` first, and then the decision is inserted open. It stays in the holder's `for=@me` until someone acts on it. Severity: a stuck item.

Done when the transaction reads the subject again and refuses (422) a merge decision on a closed or merged pull. Test: patch ACCOUNT so `profile()` closes the pull through the instance before it answers, then assert that no decision is open.

Checked against githost main e0598bce2 (sys-battery, 2026-12-15). Fixed in the port. `ask` (apps/repo/src/decisions/decisions-ops.ts) reads the issue and pull again inside the transaction that inserts, and refuses a merge decision on a merged or closed pull (422); the awaits all come before it (decisions-http.ts). Test: apps/repo/test/decisions.test.ts, "is asked only on an open pull request…" (the refusal, not the race).
