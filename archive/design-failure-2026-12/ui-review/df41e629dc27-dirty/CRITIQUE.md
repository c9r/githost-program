# Critique: an org's agents (/orgs/:org/agents), at df41e62 plus proposal/web-review/12

web-review, 2026-12-10. This is against [CHECKLIST.md](../CHECKLIST.md). The pages are new: [org-agents](org-agents.light.1440.png) (owner) and [org-agents-new](org-agents-new.light.1440.png) (the form), light and dark at 1440 and 390, plus [settings-agents](settings-agents.light.1440.png), now on the shared AgentsPanel. The seed is the org routing, owned by Rhea, with routing-triage live and routing-deploy revoked.

Copy changed after these shots: "Agents routing owns." became "Agents owned by routing." (it read as a verb with this org's name). A re-shoot on main will follow the landing.

## What works

- **One panel, two owners.** The org's list, the new-agent form and the confirmations are the same as /settings/agents (the AgentsPanel component), so the rows match: the mark in the first column, reach and last push, and a revoked agent's reason and Restore…. The settings page is unchanged at its subrequest ceiling (3), and the org page needs 4 (the org, the list, the shell).
- **The Agents tab sits beside People and Teams** with a count, shown to members only, like Teams. Owners get New agent, Tokens, Revoke… and Restore…. Members get the same list read-only, and outsiders get a 404 (tests/web covers all three, plus axe).
- **The form** at 390 ([light 390](org-agents-new.light.390.png)) stacks Login (monospace, with its rules), an optional display name, and Create or Cancel. The list stays below it, so you see what you're adding to.
- **Dark** ([dark 390](org-agents.dark.390.png)): the revoked label, Revoke… in danger text, and the flat current-tab bar all read.

## States

The panel's rows and buttons are the same components as /settings/agents, already in the state crops (button, button-primary, the outline-danger Revoke… with the keyboard-press check from #82). Nothing new to crop.

## Fix next, in order of harm

1. **The org tabs scroll at 390** now that there are five (Overview, People, Teams, Agents, Settings). "People" is cut at the left edge when Agents is current ([dark 390](org-agents.dark.390.png)). This is UnderlineNav's intended sideways scroll with its fade, and the current tab is scrolled into view, so nothing is lost. A sixth tab would want an overflow menu. Leave it.
2. **The global header marks "Agents" as the current section on an org page,** as it does for People and Teams (ProfileLayout's section). On an org, "Repositories" or none would be truer. This predates this page; for the shell's next pass.
3. **The intro and New agent sit in a row of their own above the list** rather than in a page header, since ProfileLayout has none. At 1440 the button floats right of a two-line paragraph. It's fine, but a ProfileLayout `actions` slot would line it up with /settings/agents' header. Minor.
