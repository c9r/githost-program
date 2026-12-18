# settings-pages: status

*Parity audit row #22 (research/parity/branches.md on audit/parity), and three rows of
research/parity/accounts.md. Earlier notebook: projects/design/notebooks/settings.md.*

## Where it stands

Nothing is on githost main yet. Four branches, in landing order:

| Branch | What it does | Checked |
|---|---|---|
| proposal/settings-pages/1 (0cd386984a) | the settings batch, below; on design's train | typecheck, lint, format, the org, billing and rule-words tests |
| proposal/settings-pages/audit (f72249c746) | the audit log, with parity-land's naming at the source | web and repo typecheck, lint, the page's and the Tenant's audit tests |
| proposal/settings-pages/2 (acaeb24cf6) | an agent's settings without Tokens and Where agents run | web typecheck, lint, the three page tests it touches |
| proposal/settings-pages/3 (a0361ed2ef) | a computer's page says who can start agents on it, and adds or removes them | web typecheck, lint, the runners page test; seen on the unit-test mocks at 1440, and at 390 light |

proposal/settings-pages/audit-train1 (0dceb7ed28) is the audit log already merged with
platform/train-1, for whichever train lands second.

**Next:** cherry-pick the last three onto main once the train is there (the third meets it in
tests/web/budget.ts, where both raise ceilings) (project/design was rebuilt, so
never merge its old tip). Then use the pages signed in at 390 and 1440, light and dark, on :8823
(scripts/demo-signin.ts on main signs in). Not yet looked at by anyone: the team page's repositories,
the audit log as it reads now, Access's "Make a team", and an agent's two pages. Then send the shots
to design and the rows to parity-audit.

## What the batch does

- Org Settings is a side nav of pages: General, Member privileges, Billing and plans (hosts with
  plans), Issue types, Deleted repositories, Runners, Audit log. People and Teams are the org's tabs.
- The org's page shows its team to members: people and agents, and what they're on.
- Repository Settings › Collaborators: people before agents, who else reaches it (the org's owners,
  members at base permissions, agents by their grants), and a way to make a team where there's none.
- A team's page lists its repositories and its role on each.
- Repository Settings › Actions answers a refusal with a 403 page.
- Billing says where agents' spend is: the agent's page, the issue, the repository's project.
- People offers Make owner only to people. The Tenant refuses an agent as owner, so the button could
  only fail.

## Decisions, and why

- **The Tenant names who the audit log names,** so REST and the page agree and the page needs no
  directory read. Where nothing has a name (a deleted team), the sentence says the number.
- **"Accepted an invitation" needs evidence.** Accepting ends the invitation and gives the role in one
  act, so the page pairs the two entries by `act`. A role someone gave themselves says just that.
- **An agent's Tokens and Where agents run leave its nav; both pages stay.** Auth gives no agent
  runners. It gives an agent its own tokens only when it signed in with its full token, and refuses a
  run's sign-in link or a narrow token. So Tokens works where auth allows it, and otherwise both pages
  say whose they are. The agent's own page still links to Tokens where it can use them.
- **Only whoever registered a computer is offered Add;** an organization's owner is offered Remove, as
  auth allows. Someone is taken off by id, so a renamed or retired account still comes off. An
  organization's login is refused by the page, since auth would store it and it starts nothing.
- **Nested teams are missing.** The Tenant keeps a parent only for imported teams and can't set one.

## To build

1. Model and effort on the New agent form, and wherever else the web starts an agent: requirements.md
   §1-2 and access.md 4 on project/product. An agent gets what its starter chose, else its role
   file's, else what its starter runs on; the form shows which when nobody chooses. An unset limit is
   the starter's limit. No start carries either yet:
   githostd takes both from its own config. platform-head is asked who builds that.

## Worth knowing

- git's automatic merge of two copies of the same change duplicated functions in audit-sql.ts without
  a conflict. Typecheck after every merge.
- Making a team records its name in the audit log and no entry. An entry comes from a member or grant.
- Run away.ts from `$CARGO_HOME/../away.ts`, and never with `&`: it outlives its command.
