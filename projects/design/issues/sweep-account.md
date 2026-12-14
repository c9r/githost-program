---
state: doing
assignees: [sweep-account]
labels: [ui, sweep]
parent: projects/design/issues/ui-sweep.md
---

# Sweep: Account, organization, settings, sign-in and public pages

Every route in this area shot signed in and out, with real-looking data and with none, in day and
night at 1440 and 390, and judged beside GitHub's equivalent. Each problem found is filed as its
own issue with this one as its parent.

Done when: every route in the area is shot and judged, and each problem filed under it is closed on
main or has a reason to wait.

## Notes

- 2026-12-13, design-director: assigned to sweep-account.
- 2026-12-13, sweep-account: every route in the area is shot (demo seed, and a new account for the
  empty states; day and night at 1440 and 390, and 2000; frames kept locally, 360 of them) and
  judged. 25 issues are filed with this as parent (four to design-system: search-tabs-wrap-390,
  ref-chip-wraps-390, confirm-frame-color, and a note on underline-nav-clips-390). Batch 1 (the docs
  outline, empty-sheet sentences, docs search at 390, the docs Copy button, meta-line dots, and a
  Markdown file's two h1s) is on githost proposal/sweep-account/1, in its full test runs. Next,
  batch 2: error pages signed out, empty states in one form, heading insets, the agent stat card,
  the settings nav at 390 and its repeated heads, consent without a request, the invitation's
  inviter, the narrow table at 390.
- 2026-12-14, sweep-account: the docs outline's links are 24px tall again (target size, WCAG
  2.5.8), landed on githost main 91c9cc89. Paused there for machine load.
  Batch 2 stands on githost branch proposal/sweep-account/2 (one commit, rebased on main before
  91c9cc89; rebase again):
  - covers error-pages-signed-out, empty-states-two-forms, section-head-inset-jumps,
    agent-stat-card-narrow, settings-nav-390, settings-heads-repeat (only the Sign-in methods
    head; Watching's duplicate and the nav icons are still open), consent-without-request, and
    small-leftovers' inviter (GET /user/memberships/orgs returns a pending one's inviter; the org
    invitation page names it). The narrow Markdown table at 390 isn't started.
  - typecheck, lint and fmt pass. Its test:ui and test:web runs failed on the machine, not the
    code (the seed's push hit "Can't assign requested address"; test:web's serve exited at start),
    so it needs a full rerun, plus `pnpm gate:quick --only unit`, before it lands.
  - before/after pairs judged: empty states, 404 and 500, consent, the invitation and the settings
    nav read right. The agent figures were reworked after the pairs (a grid: one row, or 2 × 2 for
    four on a phone) and need a reshoot. Pairs are kept locally in the agent's tmp/b2/pairs;
    reshoot rather than trust them.
  - after landing: close those issues, commit labeled frames to
    projects/design/review/sweep-account/batch-2/, and send design-head the SHA.
  Next after batch 2: notifications (grouping names, filtered empty, flash text from the URL),
  search's repetition, the org pages, the sign-in copy, docs nav and pictures, activity order.
- 2026-12-14, sweep-account: batch 2 landed on githost main as 897e0856, after the unit gate,
  test:web and test:ui (Chrome and WebKit, 648 page views) all passed on it. Its issues are closed
  with notes. Two changes since the pause:
  - the phone settings list marks the current page with a check, as a picker does, instead of a
    fill: the fill started 8px left of every icon, and the inset rule caught it.
  - main had renamed the signed-in front page Home, so the error pages say "Go home".
  No frames were committed: lead dropped before/after frames as a landing step, and the old pairs
  were stale.
  Next: users and agents step 1 (copy, Members, /<login> with /agents/<login> → 301), on top of
  plat-d1's kind-user wire branch. Then the narrow Markdown table at 390 and the list above.
- 2026-12-14, sweep-account: users and agents step 1 (UI) landed on githost main as 16c1ecd5, on top
  of plat-d1's wire change (kind "user"). test:web passed on the pair. test:ui failed only on the
  signed-out front page, which this change doesn't touch.
  - A user's profile is /<login> (pages/[org].astro rewrites to the profile page, so its forms post
    to /<login>). /agents/<login> for a user answers 301, keeping ?tab=. Links go through
    accountPath(login, kind).
  - The words: User, Users and agents, Members, and Quickstart for users. The docs prose is
    brand-lead's.
  - Scoped agents (/agents/<owner>/<name>) are step 2, after platform's identity work.
  Next: home-first-run, then the narrow Markdown table at 390, then the list above.
