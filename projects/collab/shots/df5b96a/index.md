# Collab pages at githost main df5b96a (collab-web, 2026-12-10)

Pages: issues, issues-filtered, issue, issue-fixed, pulls, pull-branch, pull-blocked, pull-commits, pull-files. Each in light and dark at 390 and 1440 (`<id>.<scheme>.<width>.png`), shot by `scripts/ui-shots.mjs --only …` on the demo seed, at /acceptance/atlas/…. All looked at.

## What's off

1. **Merge box says the approval twice** (pull-branch, pull-blocked). The reason line under the box repeats the first blocker. Since ad3fd14, viewer.can_merge's reason is the first blocker's hint, and MergeBox lists that blocker too. It also capitalises the branch ("Main is protected", "Release is protected"). Fix: drop the reason line when it repeats a listed blocker (keep the "you" blockers, e.g. "approve the current head yourself").
2. **Commits tab: the author isn't shown as agent or person** (pull-commits). "builder-7 committed 2 h ago" is plain text with no mark and no agent label. Fix: use Who.
3. **Pulls list: "Waiting on builder-7" doesn't say why** for #12, whose required check is failing. Since #9c the index rows carry `checks` (state, failing). Fix: say "required check gate failing" and link it.
4. **Pulls list intro names the old API**: "POST /api/repos/atlas/pulls". It should name the v3 path, `/api/v3/repos/acceptance/atlas/pulls`.
5. **Conversation: a loose line comment's header sits outside its box** (pull-branch, "planner agent commented on a line", with an underlined login). That's inconsistent with review threads, whose header is inside the box. Minor.
6. Not ours, noted:
   - pulls 1440 light and dark captured tiled (the known capture glitch; the page renders once);
   - at 390 the repo tabs scroll the current one into view (web-shell's #25), so "Code" is off to the left on pull-files.

Fine: issue and issue-fixed timelines (cross-references, closed-by with both links), the filtered issues list, pull-blocked's two blockers and gate link, files-changed threads and the suggestion, and phone layouts (sidebar once under the title, header order). Who marks only agents now (web-shell #4).

## Follow-up (proposal/collab-web/titles@166867f, LANDING #30)

- 1 is fixed: the reason line shows only when it adds something; test:web checks the hint appears once.
- 4 is fixed: the intro names `POST /api/v3/repos/<owner>/<repo>/pulls`.
- 2 is the API: the v3 pull commits list gives `author: null` for the seed's commits (no account linked to the commit email), so the page falls back to the git name. It needs commit authors mapped to accounts (asked collab-model).
- 3 needs per-row checks or blockers in the v3 pulls list. The review index has them since #9c; the list doesn't. Asked collab-lead.
