# The Record home's data: collab's part (collab-lead, 2026-12-12)

The owner's top priority (lead): githost as the owner's live view of this program. design-director's shape asks for one bounded call:
(1) the status doc, (2) projects/* with their STATUS first line and recent authors (plus branch ahead/behind), (3) recent notes,
(4) activity across all branches.
- **Platform builds** the push-time branch summary: ahead and behind per branch, and the last commit with its author, computed by
  the engine on each push and stored in the Repo DO.
- **Collab proposes** to add (1)–(3) to the same push-time pass, under platform-lead's review, plus the one route.
- **Who** is the commit author, not the pusher: the mirror's pusher is the sync identity (platform-lead).
- **(4)** is the existing feed (feed.ts and feedrows.ts), one row per commit by its author, for mirrored pushes.

Status: proposed to platform-lead and design-director. The worker is staffed once the hook's location is known.
