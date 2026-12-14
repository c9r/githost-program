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
- Follow-up (design-head): Recent activity filters out queue and read-only refs, as Home does;
  Projects moves up after Status in the stacked order; a project's summary ends visibly.
- Waiting on collab: New project (POST …/record/projects) and New issue with no issues folder.
