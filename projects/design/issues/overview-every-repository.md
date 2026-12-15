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
- 2026-12-14, pr-type: collab landed projects and issues by convention for every repository
  (POST …/projects {name, parent?} → {path, commit}; /record* are aliases until v0.9.0). Now
  unblocked: New project on the Projects blank slate and New issue with no issues folder; drop
  lib/sentences.ts (status_line comes cut at a sentence); the Overview read wraps
  `Repo.projectRead` with plat-record. I suggested collab-record split the board's Unset line in two:
  a folder with no project names the STATUS.md step, and issues turned off says so.
- 2026-12-14, pr-type: shared conversation parts (Participants, Development, the locked line) are on
  githost proposal/pr-type/parts. The web suite passed; landing after the frames.
