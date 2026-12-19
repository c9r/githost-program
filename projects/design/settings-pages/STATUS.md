# settings-pages: status

*Parity audit row #22 (research/parity/branches.md on audit/parity), and three rows of
research/parity/accounts.md. Earlier notebook: projects/design/notebooks/settings.md.*

## Where it stands

On githost main at adf7ac2750: the settings batch (below), the audit log with everyone and every team
by name, an agent's settings without Tokens and Where agents run, and a computer's page that says who
can start agents on it. Checked before merging: types, lint, format, the rule-words, audit and ui.test
web unit tests, and the Tenant's audit tests. The web suite hasn't been run on this commit by me.

At 88cd1988dc: People, Teams and a team's page got room between sections, forms on one line, and a
repository's name that no longer breaks every few letters; the test stand-in answers an audit log, so
that page has a page test. Seen on the unit-test stand-ins, not yet on a running githost: the computer's
page, an agent's Tokens and Runners pages, org General, Member privileges, People, Teams, a team, the audit log, the org's page, Access.

At fec11e76ff: a settings form that comes without a field it sets says so and changes nothing, in seven
forms. A checkbox still has the gap, since an unticked one isn't sent.

In flight, in the order they merge:

- fix/old-tab-access: a change to someone's access carries what its form showed (`permission_was`,
  `patterns_was`, `paths_was`), and the Tenant settles it inside the write. Not yet tested whole.
- fix/245-removing-a-computer: the confirmation says who has a session there and what work would be left.
  Not yet tested.
- choose-model-form (githost/githost#234): the model and effort on Start, Renew and New agent. It merges
  after runner/model-choice-1 (#232); offered-models needn't come first, since the form has its own copy. Checked: web and auth typecheck, lint, the form's unit
tests, auth's model tests. Seen on the unit-test stand-ins, closed and open, at both widths.

proposal/settings-pages/audit-train1 (0dceb7ed28) has the audit log resolved against platform/train-1
as it stood at 8c2e34fd40. Delete it once that train is on main.

**Nothing here has been used signed in on a running githost yet.** The walk that does it is
settings-pages.ts in the shared cache's walks/, for team-seed's shared run.

**Next:** use each page signed in on a running githost, at 390 and 1440, light and dark, doing what it's
for; fix on main; then the shots to design and the rows to parity-audit.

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
- **The model form says what applies in one line, and Change opens it.** A field left alone posts
  nothing, so the agent goes on following its role or creator. "No choice" takes a choice back; a start
  carries it as null, so it costs no extra call. The list is a suggestion, so a model can be typed.
- **"As its creator's" is all the form says for an agent another agent made that has never run.** The
  value would take a call to its creator's Account.
- **An old tab's change to access is settled part by part, in the Tenant.** A part the person left alone
  stays as stored. One both sides changed, or access taken away since, is refused (409
  `access-changed`), because a page that reads first and writes after leaves a gap between the two. An
  agent here only through its maker has no stored access to start from, so its form sends none.
- **Adding someone who has access already is refused.** It used to replace their access, limits and all.
- **A repository's General sends only what was changed,** so an old tab can't put back a default branch.
- **The computer's page says work "may" be left, never that all is saved.** githostd reports unpushed
  work only when a session ends, and older jobs drop off the list.
- **Nested teams are missing.** The Tenant keeps a parent only for imported teams and can't set one.

## To build

1. The model form imports its list from @githost/lib/agent-model once offered-models merges, and drops
   its own copy in apps/web/src/lib/runs-on.ts.
2. What a person reads when the model they typed doesn't exist: model-choice is finding out what Claude
   Code does with one.

3. Checkboxes: one missing from a form reads as switched off. Each needs a field that says it was there.

## Worth knowing

- Two away.ts or look.ts runs started together in one clone can collide on the fetch; start the second
  a few seconds later.
- look.ts --mine needs scripts/look.ts in the commit. Main has it from 2bf9d1f787.

- git's automatic merge of two copies of the same change duplicated functions in audit-sql.ts without
  a conflict. Typecheck after every merge.
- Making a team records its name in the audit log and no entry. An entry comes from a member or grant.
- Run away.ts from `$CARGO_HOME/../away.ts`, and never with `&`: it outlives its command.
- A screencast of a still page may send no frame, or one drawn mid-resize. Take the last frame once they
  stop, and check its own pixel size before keeping it.
- Chrome's window is never narrower than 500 px, so a 390 screencast has blank room beside the page: take
  the frame whole and crop it. maxWidth shrinks the picture instead.
- The unit tests assert on HTML and pass on a page nobody could read. Look at a list with a row in it.
