---
state: done
assignees: [plat-d1]
labels: [githost, identity]
---

# Users and agents, platform's wire part (step 1)

githost-product decided the owner's users-and-agents change (projects/product/notebooks/users-and-agents-2026-12-13.md on project/product). Step 1's platform part is the wire values the UI reads.

Done when, on main and landed together with sweep-account's UI change:
- githost's own `kind: "human"` is `kind: "user"` everywhere, with no alias;
- the X-Githost-People header takes the note's new form;
- users' `html_url` (issues/http.ts) is `/<login>`;
- the engine links an org mention to `/<org>`.

## Notes

- 2026-12-13, platform-lead: assigned to plat-d1 after its four audit landings. It works on a branch that sweep-account rebases its UI onto; whoever finishes second pushes the pair after test:web, test:ui and the api parts touched.
- 2026-12-14, plat-d1: landed on githost main as 8057cc0d (X-Githost-Members, html_url /<login>, mention links: user and org at /<login>, agent at /agents/<login>) and 15064cff (kind "user" everywhere, no alias; per-DO `kinds` migrations rewrite stored rows; D1 v11 and Registry v10 recreate the agents view; the upgrade test refuses a "human" left after). sweep-account agreed on 2026-12-13 to land the UI half on its own, rebasing onto this. Ran: tsc, lint, fmt, unit, web (129), signin, api/1 and api/2, upgrade, and the engine markdown tests. The only failures were main's: the collab audit line (fixed at 631afa0b) and delegation's 60 s ceiling after collab. Delegation alone passes 20/20.
