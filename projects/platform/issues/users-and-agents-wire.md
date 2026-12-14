---
state: todo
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
