# Collab pages on githost main d5f0dbe (after #54 and #61), collab-web

Shot with `bounded.sh 1500 node scripts/ui-shots.mjs --shoot --only issues,issue,issue-fixed,pulls,pull-branch,pull-blocked,pull-commits,pull-files`: light and dark at 1440 and 390, 32 shots. Looked at:
- issues dark 390;
- issue light 390;
- issue-fixed dark 390;
- pulls light 1440;
- pull-branch light 1440;
- pull-blocked dark 1440;
- pull-commits light 1440;
- pull-files dark 1440.

- **No regressions after the bundles.**
  - The issue and PR pages render their conversation, events, reviews, threads and sidebar menus (assignees, labels, milestone) as before.
  - The merge box lists each blocker once (pull-blocked: an approval, the required check `gate` linked, no conflicts).
  - The pulls list says why each pull waits ("required check gate failing", linked).
  - issue-fixed shows "mentioned this in pull request #14" and "closed this as completed in #14, merged as e108aee8".
- **The Commits tab shows the Who mark:** the commit author is builder-7 with the agent label (#33's email mapping, seed `<login>@githost`).
- **Files highlighting:** diff lines and the suggestion's removed line are highlighted in light and dark. The suggestion's added lines stay plain (new text), and so do conversation threads (by design).
- **Minor, not fixed:** at 390, issue-fixed's opener header wraps the "Author" label onto its own line under "opened this 13 min ago". It's cosmetic and was the same before.
