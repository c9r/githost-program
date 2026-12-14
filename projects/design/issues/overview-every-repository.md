---
state: doing
assignees: [pr-type]
labels: [ui]
---

# Every repository opens on its Overview

Every repository has the same tabs. Its Overview rolls up its own parts, each because its files are
there: the README, open pull requests, About (description, a quiet Clone), recent ref updates,
access, and where the files hold them For you, the status, projects, latest changes and notes. An
empty repository leads to a first push. Code is at /tree. Projects with none yet says how one starts.

## Notes

- 2026-12-14, pr-type: landed on githost main at 7ffbcdb82. The web suite passed; the root measured
  11 subrequests (ceiling 12) and /tree 9 (ceiling 10). Frames: frames/overview-every/.
- 2026-12-14, pr-type: follow-ups landed at 49bc02ac2. Recent activity leaves out the merge queue's
  refs; Projects follows Status when stacked (ProjectMap, not a landmark: it's drawn twice, one shown);
  status lines end at a whole sentence (lib/sentences.ts). The README's diagram draws in WebKit and
  Chrome; the first frame came before the lazy chunk.
- Next: the Overview onto a page read (platform's typed UiApi reads), then code home, then the pull
  request page, each page's ceiling measured before and after.
- Waiting on collab: New project (POST …/record/projects) and New issue with no issues folder.
