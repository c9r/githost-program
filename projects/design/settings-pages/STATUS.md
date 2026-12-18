# settings-pages: status

*Parity audit row #22 (research/parity/branches.md on audit/parity). Earlier sessions' notebook:
projects/design/notebooks/settings.md. This folder is the second pass, from 2026-12-17 late.*

## Where it stands

- **Carrying `settings-pages/github-names`** (17 commits, the superset of batch, agent-nav, org-team,
  org-settings, actions-403) onto today's main as one landing. Merged main into it: one textual
  conflict, tests/web/budget.ts, resolved by taking main's ceilings and keeping the branch's +1 on
  the org runner pages (the org settings nav reads the sign-in switches for Billing).
- **Judged against main:** it still holds. Main touched none of its files in the 159 commits since,
  except the budget table. What didn't hold: both Billing pages sent the reader to "its repository's
  Standing", which main retired (it 301s to the Project's order, where spend now lives beside the
  issue page's sidebar). Reworded to the agent's page, the issue, and the repository's project.
- **No decision parts** in the branch (checked, per lead's word that decisions leave main).
- **Looked at whole (first shots, 2026-12-17):** the audit log still failed its reader: accounts
  the Tenant has no name for (agents working by grant) read "account 1099511628805", branch rules
  were raw JSON, an accepted invitation read "pat gave pat Write", and a repository made listed
  "State live / Owner id 5". Fixed: the page names every account through one directory batch
  (`people()`, +1 subrequest, ceiling 9 → 10), rules read in GitHub's words (lib/account/rule-words.ts,
  unit-tested), an acceptance reads "pat accepted an invitation to geo/orbit: Write", nothing shows
  under a thing taken whole, and a repository made says how visible it is in its sentence.
- **Rows added by design-chief** (research/parity/accounts.md): the team page now lists its
  repositories and its role on each (Tenant's team repos, +1, ceiling 10 → 11). Access offers "Make a
  team" where the org has none (the Add team form already showed once teams exist). People already
  invites in place (from github-names). **Nested teams are left out:** the Tenant keeps a parent only
  for imported teams and has no way to set one, so a page can't offer it honestly yet.
- **Suites:** away.ts --all twice; everything green except test:web's subrequest audit, which wanted
  the new org Billing page requested (it's a 404 without plans, as /settings/billing is). Fixed.
- **Lesson:** don't start away.ts with `&` inside a background command; it outlives the command and
  the platform has to kill it.

- **An agent's Tokens and Where agents run:** held out of the batch, then decided with
  design-chief: for an agent both entries lead only to an error page (404, 500 when last seen live),
  and the person's pages do the work (/settings/tokens?for=<agent>, their own Where agents run). Next
  landing after the batch: the entries leave an agent's nav, and each URL tells an agent whose it is,
  linking to the person's page. Re-check both on today's main first.
- **Make owner on an agent (accounts.md row):** no longer offered. Owners are people on GitHub and in
  githost alike (the Tenant already refuses an agent as owner: "Only a person can own an
  organization"), so the button was an offer that could only fail. An agent stays a member.
- **Allowing an agent on someone's computer (accounts.md row):** API only today
  (`PUT …/runners/<id>/allowed/<login>`); to build on the person's Where agents run page, the
  computer's own page. Not started.
- **Nested teams:** wait until the Tenant can set a parent team (it keeps one only for imported teams).

- **The batch's tip is githost proposal/settings-pages/1** (0cd386984a, main e84288eca merged in), on
  design-chief's train: the suites run once for design's branches together, so start no --all for it.
  Full suites last passed on an earlier commit, all but test:web's one failure, since fixed. At the
  tip, only typecheck, lint, format, and the org, billing and rule-words tests have run. The team
  page, the reworded audit log and Access's "Make a team" haven't been looked at yet: do it on
  team-seed's :8823 (scripts/demo-signin.ts on main signs in) once main has them.
- **Queued after it (design-chief):** model and effort on the New agent form (/settings/agents#new, and
  wherever else the web starts an agent). Read requirements.md §1-2 and access.md 4 on project/product
  (cde67e657) first. An agent gets what its starter chose, else its role file's, else what its starter
  runs on; the form shows which when a person doesn't choose. An unset limit is the starter's limit.

## What it lands

- Org Settings as GitHub's side nav of pages: General, Member privileges (base permissions),
  Billing and plans (on hosts with plans), Issue types, Deleted repositories, Runners, Audit log.
  People and Teams are the org's tabs, and a team has its own page.
- The org's page shows its team to members (people and agents, faces and counts, "What they're on").
- Audit log entries read as sentences, with what moved below in words.
- Repository Settings › Access: "Collaborators (and teams)", people before agents, and a line saying
  who else reaches it (the org's owners, members at base permissions, agents by their grants).
- Repository Settings › Actions: the CI service's refusal is a 403 page, not a 500.
- Billing (yours and an org's) says where agents' spend is.
- An agent's own settings drop Tokens and Runners ("Where agents run").

## Assumptions not checked

- That the seed's org (geo) has enough audit entries and members to judge the pages whole; the
  shots will say.
