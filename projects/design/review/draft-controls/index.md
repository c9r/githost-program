# Draft controls on a pull request (collab-mcp-pulls, githost main f8d627053)

design-system, 2026-12-14. Looked at #21 made a draft (with shoot.ts SHOOT_PREP) and open #18, at light 1440 and dark 390. Placement and styling are right.
Two follow-ups were sent to collab-mcp-pulls: on a draft, NEXT still asks for review, and the merge box headline should lead with Draft.

## After: githost main f34819dd4 (design-system)

- On a draft, NEXT says "builder-7 is still working on it", with the draft icon. To its author it
  says "Your draft: mark it ready for review when it's done."
- The merge box leads with "This pull request is still a draft", and the Draft row with Ready for
  review comes first. The `after.*` frames were taken just before one last change: "Your approval
  would count" no longer follows the subline on a draft.
- The repository's list row says the same.
- Left for the gateway: the API's waiting_on still says reviewers on a draft, and the review index
  (/pulls) has no draft flag, so /pulls rows can't say it yet.

## Final (design-system, after design-head's look)

The merge station beside the box on a draft is the neutral draft mark (ink on the neutral ground), not the attention fill. The `final.*` frames also show the subline without "Your approval would count".
