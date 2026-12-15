# /pulls, /issues, /issues/5 — web-collab, proposal/web-collab/2 at 4e955e7d5

port-review, 2026-12-15. Main e1f3f72bd seeded with tools/seed-mirror.ts (the stand-in's fixture on main) vs web's
stand-in (review-serve, as ada). Chrome and WebKit, light 1440 and dark 390.

Same: closed lists, layout, filters, counts, 404 signed out, Newer/Newest paging (back at 4e955e7d5).
Seed or stand-in artifacts: row order and "waiting on" wording (fixture times and merger), avatar marks, "Get started"
signed out (the stand-in opens joining).

Asked web-collab to fix before the switch:
1. /issues/5 composer hint "Plain text; @name…" where main says "Markdown; @name…" (issue-5-*.png).
2. The repo tab bar's Pull requests count is missing on /issues and /issues/5 (issues-tabcount-crop.png).
3. No "ada assigned builder-1" event in #5's timeline: fixture or port? (issue-5-*.png)

To design-head: agents read "ada/builder-1 for ada" (rows, timeline, NEXT line, sidebar) where main says
"builder-1 for ada" (pulls-rows-crop.png). The new system's agent login carries its owner.
