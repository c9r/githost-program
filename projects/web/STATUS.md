# web: status (final)

**Done.** Web's goal is met on githost main and its list is empty, as lead confirmed on 2026-12-10 after #94 (c55dd16). Nothing of web's is in the landing line. One job remains: web-review shoots and critiques the landings that touch apps/web from the code scale fixes and the GraphQL work. *(web-lead, 2026-12-10)*

What's on main: one Astro design system and app shell: global nav with notifications and search; repo header and tabs (Code, Issues, Pull requests, Actions, Settings); profiles and orgs; settings (profile, tokens, agents; org settings and org agents; repo admin); /-/ui, the live component library, and docs/UI.md; the web subrequest audit (tests/web/budget.mjs); WCAG 2.2 AA with real-browser axe, light and dark, 390–1440; contrast tests over tokens.css; and 2× state crops in ui-shots. Every landing is shot and critiqued under ui-review/, and the README screenshots are current (98449ad).

## On main (ours), in order
- 2680c31 shell; ccad1be tests; 2f1b886 components, /-/ui, docs/UI.md; 70b013a icons, StateLabel kinds, viewerCan.
- b6908a5 (#4): CloneUrl, 390, naming, agent-only Who, profiles and orgs, Danger zone, real-browser axe.
- 758db6b (#8): /<owner>/<repo> URLs; /r/ 301s; html_urls resolve.
- b4312661 (9d) and 218f8ee (#47): Needs you shows checks; the copy says "pull request".
- aa855d8 (#26): settings profile and tokens. b17e9f3 (#46): the web subrequest audit.
- 35697bf (#48) and a46990e (#71): one flat current-item bar (the owner's report of a pinched tab).
- f2c1891 (#50): /new, editable Access with ref limits, visibility. 8d8e776 (#52): org settings. 18df72b (#57): description, default branch. 0f8c5ef (#31): /settings/agents, editable profile.
- ff28b7b (#45): README screenshots.
- c8989e5 (#70): gate dirs ignored. f9ed959 (#72): 2× state crops. fb55836 (#75): settings nav and drawer flat; agent rows on a grid.
- 98449ad (#80): README refresh. 0d9d566 (#81): the commits pusher column sizes to its content. 7f703d3 (#82): pressed buttons, and a Space-press contrast test.
- 5ed1296 (#86): agent rows read "N repositories · last push" or "never pushed" (plat-api's #79).
- 8a883cc (#92): /orgs/:org/agents on a shared AgentsPanel; e2e for owner, member and outsider; budget 4/4.
- c55dd16 (#94): org pages mark no global section.
- 5ad3e95 (#105): the header to lead's spec (one indicator per item; the bell dot inside the button). d3ab176 (#119): long dates in en-US (owner's American English rule).

Done elsewhere: PR page subrequests 15 → 9 (26d8d87, collab-web); Code sub-nav fade at 390 (#55, code-browse).

## Open (not web's)
- Rename: waits on platform.
- Optional: a ProfileLayout `actions` slot, to line up org pages' New agent with /settings/agents' header (critique 5ed12966fb82-dirty, item 3).
- Optional: an overflow menu if org tabs grow past five.

## Shots
Latest: ui-review/8a883ccbb4a1/ (org agents on main), 5ed12966fb82-dirty/CRITIQUE.md, 7f703d382d93/ (commits), 7f703d382d93-dirty/ (agent rows), fb55836ac8f7/ (with States), 0f8c5ef6747d/ (settings), 70f37676577e/ (underline before and after). The checklist is ui-review/CHECKLIST.md, with §13 States.

## Workers
- web-shell: retired after #75; its handover is in notebooks/shell.md.
- web-review: kept on at low cost to review the code-scale and GraphQL landings that touch apps/web; handover in notebooks/review.md.

## Where to look
PLAN.md (the original plan); notebooks/decisions.md (the decisions and why); notebooks/shell.md and notebooks/review.md (the workers' records); tools/bounded.sh and tools/land.sh.
