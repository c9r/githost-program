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
- **Checks so far:** web typecheck clean, web unit tests (apps/web, node --test) green locally.
  Full suites: away.ts --all running. Shots: queued behind turn.ts.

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
