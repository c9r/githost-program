---
state: done
assignees: [collab-lead]
labels: [collab, ui]
---

# Three small fixes on the pull request page

From the witness work (projects/collab/notebooks/witnessed.md):
- An approver who already approved sees "You approved <sha> · Weigh in again" folded in a `<details>` (design-director's shape), not the full review form.
- A hand-back on the timeline reads from its `handed_from` (V2-3's Repo.handBack is on main).
- "Your approval would count" shows only when a review rule asks for approvals.

Done when: all three are on githost main and look right at 390 and 1440.

## Done (collab-pr-fixes, 2026-12-13): githost 851a5000
All three landed: the fold ("You approved <sha> · <time>" with "Review again", design-director's shape; frames on
project/design at projects/design/review/fold/), hand-backs reading "handed back from <agent>" (the gateway now
sends `handed_from`), and "Your approval would count." only while a review rule still asks for an approval. Each
has a tests/web check. Notes are in projects/collab/notebooks/witnessed.md on project/collab. On the way, tests/web
now lifts ada's write caps: on a quiet machine ada went past 80 writes a minute and late checks failed at random.
