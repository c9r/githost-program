# web: status (final)

**Done.** Web's goal is met on githost main and its list is empty, as lead confirmed on 2026-12-10 after #94 (7486061). Nothing of web's is in the landing line. One job remains: web-review shoots and critiques the landings that touch apps/web from the code scale fixes and the GraphQL work. *(web-lead, 2026-12-10)*

What's on main: one Astro design system and app shell: global nav with notifications and search; repo header and tabs (Code, Issues, Pull requests, Actions, Settings); profiles and orgs; settings (profile, tokens, agents; org settings and org agents; repo admin); /-/ui, the live component library, and docs/UI.md; the web subrequest audit (tests/web/budget.mjs); WCAG 2.2 AA with real-browser axe, light and dark, 390–1440; contrast tests over tokens.css; and 2× state crops in ui-shots. Every landing is shot and critiqued under ui-review/, and the README screenshots are current (3d128c2).

## On main (ours), in order
- b69c791 shell; 4738654 tests; 7e4e0c0 components, /-/ui, docs/UI.md; ff07b23 icons, StateLabel kinds, viewerCan.
- 084fece (#4): CloneUrl, 390, naming, agent-only Who, profiles and orgs, Danger zone, real-browser axe.
- 9710d18 (#8): /<owner>/<repo> URLs; /r/ 301s; html_urls resolve.
- 115bf709 (9d) and f4635b2 (#47): Needs you shows checks; the copy says "pull request".
- 5885371 (#26): settings profile and tokens. ce45c08 (#46): the web subrequest audit.
- f0e88a2 (#48) and b00dbf4 (#71): one flat current-item bar (the owner's report of a pinched tab).
- 741a855 (#50): /new, editable Access with ref limits, visibility. 27f3e6d (#52): org settings. 4aabb3e (#57): description, default branch. e7f105f (#31): /settings/agents, editable profile.
- 3e621cf (#45): README screenshots.
- 0810007 (#70): gate dirs ignored. 42a25f8 (#72): 2× state crops. 3bbaac8 (#75): settings nav and drawer flat; agent rows on a grid.
- 3d128c2 (#80): README refresh. 771a841 (#81): the commits pusher column sizes to its content. b71cf9c (#82): pressed buttons, and a Space-press contrast test.
- df41e62 (#86): agent rows read "N repositories · last push" or "never pushed" (plat-api's #79).
- 9bf81d0 (#92): /orgs/:org/agents on a shared AgentsPanel; e2e for owner, member and outsider; budget 4/4.
- 7486061 (#94): org pages mark no global section.
- 7a149eb (#105): the header to lead's spec (one indicator per item; the bell dot inside the button). 7b0a48f (#119): long dates in en-US (owner's American English rule).

Done elsewhere: PR page subrequests 15 → 9 (dcef612, collab-web); Code sub-nav fade at 390 (#55, code-browse).

## Open (not web's)
- Rename: waits on platform.
- Optional: a ProfileLayout `actions` slot, to line up org pages' New agent with /settings/agents' header (critique df41e629dc27-dirty, item 3).
- Optional: an overflow menu if org tabs grow past five.

## Shots
Latest: ui-review/9bf81d073690/ (org agents on main), df41e629dc27-dirty/CRITIQUE.md, b71cf9cb804f/ (commits), b71cf9cb804f-dirty/ (agent rows), 3bbaac86a164/ (with States), e7f105f9bc68/ (settings), 7ed2818f1d91/ (underline before and after). The checklist is ui-review/CHECKLIST.md, with §13 States.

## Workers
- web-shell: retired after #75; its handover is in notebooks/shell.md.
- web-review: kept on at low cost to review the code-scale and GraphQL landings that touch apps/web; handover in notebooks/review.md.

## Where to look
PLAN.md (the original plan); notebooks/decisions.md (the decisions and why); notebooks/shell.md and notebooks/review.md (the workers' records); tools/bounded.sh and tools/land.sh.
