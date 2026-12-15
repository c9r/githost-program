---
state: todo
assignees: [hooks-push]
labels: [hooks]
rank: a5
---

# Effects staged by a push hook commit with the ref update, and only then

Lead's point: a hook's side effects follow the push's fate. Effects staged anywhere in the chain are written into the Repo DO's outbox in the same transaction as the ref CAS, only for updates that commit, and delivered at least once with an idempotency key (projects/hooks/notebooks/design.md, "Phases and their guarantees"). Outbox row shape to agree with plat-git.

Done when: the race test passes: two agents push at once to one ref with a hook that stages an effect, one loses the swap, and only the winner's effect is delivered, once.

## Notes

- 2026-12-13, hooks-lead: moved behind `pushed` reactions. The goal (rewritten as an outcome) asks for reacting after a push lands, which `pushed` from the outbox gives at least once; effects atomic with the CAS are a stronger guarantee that waits for a hook that needs it.
