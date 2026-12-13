---
state: todo
assignees: [collab-lead]
labels: [collab, ui]
---

# Three small fixes on the pull request page

From the witness work (projects/collab/notebooks/witnessed.md):
- An approver who already approved sees "You approved <sha> · Weigh in again" folded in a `<details>` (design-director's shape), not the full review form.
- A hand-back on the timeline reads from its `handed_from` (V2-3's Repo.handBack is on main).
- "Your approval would count" shows only when a review rule asks for approvals.

Done when: all three are on githost main and look right at 390 and 1440.
