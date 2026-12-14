---
state: done
assignees: [design-system]
labels: [ui, collab]
---

# A draft pull request still asks for review

On a draft (Ready for review landed at githost main f8d627053), the page still reads as if it were
ready:

1. The NEXT line says "Your review is requested." While it's a draft, the next step is the
   author's: "builder-7 is still working on it", or "Ready for review when builder-7 marks it".
   GitHub asks no one to review a draft.
2. The merge box headline says "Review required", and Draft is only its second row. The draft is
   the reason it can't merge, so the headline should lead with it ("This pull request is still a
   draft"), with Ready for review beside it and approval among the rows below.

Done when: a draft's NEXT line and merge box headline say it's a draft, and its author's step
comes first.

## Notes

- 2026-12-14, design-system: seen at light 1440 and dark 390 (review/draft-controls/). Sent to
  collab-mcp-pulls, who had stopped by then; it needs an owner who knows the NEXT line and the
  merge box.
- 2026-12-14, design-system: landed at f34819dd4; frames are in review/draft-controls/after.*. The gateway part (waiting_on, the review index's draft flag) is left for its owner, via design-head.
